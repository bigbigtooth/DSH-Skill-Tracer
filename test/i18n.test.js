import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { test } from 'node:test';
import vm from 'node:vm';

const here = new URL('../client.src/', import.meta.url);
const localesDir = new URL('locales/', here);

async function loadDict(locale) {
  return JSON.parse(await readFile(new URL(locale + '.json', localesDir), 'utf8'));
}

function placeholders(text) {
  return [...String(text).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
}

const en = await loadDict('en');
const zh = await loadDict('zh');

/** 在虚拟上下文里跑 05-i18n.js，拿到运行时函数（不依赖宿主） */
async function loadRuntime() {
  const source = await readFile(new URL('05-i18n.js', here), 'utf8');
  const body = 'const ST_STRINGS = ' + JSON.stringify({ en, zh }) + ';\n' + source +
    '\nreturn { tr, stRegisterLocale, stSyncLocale, stActiveLocale, stLocaleRevision, stMonthShort };';
  const factory = vm.runInNewContext('(function () {\n' + body + '\n})');
  return factory();
}

/** 按 README 的契约模拟 locale 服务：register / bind / getSnapshot */
function fakeLocale() {
  const dicts = {};
  const state = { active: 'en', revision: 0 };
  return {
    dicts,
    state,
    service: {
      register(ns, entries) {
        dicts[ns] = entries;
        state.revision += 1;
      },
      bind(ns) {
        return (key, params) => {
          const entries = dicts[ns] || {};
          const table = entries[state.active] || {};
          const fallback = entries.en || {};
          const text = Object.prototype.hasOwnProperty.call(table, key) ? table[key] : fallback[key];
          const chosen = text === undefined ? key : text;
          if (!params) return chosen;
          return String(chosen).replace(/\{(\w+)\}/g, (match, name) =>
            Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match,
          );
        };
      },
      getSnapshot() {
        return { active: state.active, revision: state.revision };
      },
    },
  };
}

test('运行时把字典注册进 locale 服务，并跟随语言切换', async () => {
  const runtime = await loadRuntime();
  const { dicts, state, service } = fakeLocale();
  const translate = runtime.stRegisterLocale({
    locale: service,
    effect(callback) {
      return callback();
    },
  });
  assert.ok(typeof translate === 'function', 'stRegisterLocale 应该返回翻译函数');
  assert.ok(dicts['skill-tracer'], '应该注册 skill-tracer 命名空间');
  assert.equal(dicts['skill-tracer'].en['tab.label'], 'Skill Tracer');
  assert.equal(dicts['skill-tracer'].zh['tab.label'], 'Skill 追踪');
  assert.equal(runtime.stLocaleRevision(), 1, '注册字典应该推进 revision');

  runtime.stSyncLocale(translate);
  assert.equal(runtime.stActiveLocale(), 'en');
  assert.equal(runtime.tr('tab.label'), 'Skill Tracer');

  state.active = 'zh';
  runtime.stSyncLocale(translate);
  assert.equal(runtime.stActiveLocale(), 'zh');
  assert.equal(runtime.tr('tab.label'), 'Skill 追踪');
  assert.equal(runtime.stMonthShort(0), '1月');
  assert.equal(runtime.stLocaleRevision(), 1, '切语言不应让 revision 倒退');

  state.active = 'en';
  runtime.stSyncLocale(translate);
  assert.equal(runtime.stMonthShort(0), 'Jan');
});

test('英文单复数走 .one 变体，中文用同一句', async () => {
  const runtime = await loadRuntime();
  const { state, service } = fakeLocale();
  const translate = runtime.stRegisterLocale({ locale: service, effect: (fn) => fn() });
  runtime.stSyncLocale(translate);
  assert.equal(runtime.tr('run.calls', { n: 1 }), '1 call');
  assert.equal(runtime.tr('run.calls', { n: 3 }), '3 calls');
  assert.equal(runtime.tr('run.calls', { n: 0 }), '0 calls');

  state.active = 'zh';
  runtime.stSyncLocale(translate);
  assert.equal(runtime.tr('run.calls', { n: 3 }), '3 次调用');
});

test('没有 locale 服务时回落英文（预览页 / 旧宿主）', async () => {
  const runtime = await loadRuntime();
  assert.equal(runtime.stRegisterLocale({}), null);
  assert.equal(runtime.stActiveLocale(), 'en');
  assert.equal(runtime.tr('tab.label'), 'Skill Tracer');
  assert.equal(runtime.tr('run.calls', { n: 2 }), '2 calls');
  assert.equal(runtime.tr('does.not.exist'), 'does.not.exist');
});

test('en / zh 两份字典的键必须一致', () => {
  const enKeys = Object.keys(en).sort();
  const zhKeys = Object.keys(zh).sort();
  const missing = enKeys.filter((k) => !(k in zh));
  const extra = zhKeys.filter((k) => !(k in en));
  assert.deepEqual(missing, [], 'zh 缺少这些键：' + missing.join(', '));
  assert.deepEqual(extra, [], 'zh 多出这些键：' + extra.join(', '));
});

test('每条文案都非空，且占位符与英文一致', () => {
  for (const key of Object.keys(en)) {
    assert.equal(typeof en[key], 'string', key + ' 必须是字符串');
    assert.equal(typeof zh[key], 'string', key + ' 必须是字符串');
    assert.ok(en[key].trim().length > 0, key + ' 的英文文案为空');
    assert.ok(zh[key].trim().length > 0, key + ' 的中文文案为空');
    assert.deepEqual(placeholders(zh[key]), placeholders(en[key]), key + ' 的占位符不一致');
  }
});

test('源码里 tr() 用到的字面量键都必须在字典里', async () => {
  const files = (await readdir(here)).filter((name) => name.endsWith('.js'));
  const used = new Map();
  for (const name of files) {
    const source = await readFile(new URL(name, here), 'utf8');
    for (const match of source.matchAll(/tr\('([^']+)'/g)) {
      used.set(match[1], name);
    }
  }
  assert.ok(used.size > 0, '没有扫描到任何 tr() 调用');
  const missing = [...used].filter(([key]) => !(key in en)).map(([key, file]) => key + ' (' + file + ')');
  assert.deepEqual(missing, [], '字典缺少这些键：' + missing.join(', '));
});

test('动态键前缀在字典里都有对应条目', () => {
  const prefixes = ['run.', 'stage.', 'call.kind.', 'legend.', 'inspector.tab.'];
  for (const prefix of prefixes) {
    const hits = Object.keys(en).filter((key) => key.startsWith(prefix));
    assert.ok(hits.length > 0, prefix + ' 在字典里没有任何条目');
  }
});

test('构建产物内置了同一份字典', async () => {
  const bundle = await readFile(new URL('../client.js', import.meta.url), 'utf8');
  assert.ok(bundle.includes('const ST_STRINGS ='), 'client.js 缺少内置字典');
  assert.ok(bundle.includes(JSON.stringify(en).slice(0, 40)), 'client.js 的字典与源文件不同步，请重新构建');
});
