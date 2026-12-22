#!/usr/bin/env node
/**
 * 把 demo 的 <style> 重新生成成插件可用的 src/ui/ui.css。
 *
 * 为什么要有这一步：
 * 1) demo 是把整页当全局样式写的（`html/body/.app` 直接生效），插件里必须把所有规则
 *    锁进 `.st-app` 作用域，否则会和 DSH 自身 UI 打架；
 * 2) demo 的 `:root` 令牌在插件里要换成 `.st-app` 本身（`&`）；
 * 3) demo 里 dialog / toast / 产物预览 / 搜索框这套用不到，剔掉能少一半体积。
 *
 * 用法：node scripts/build-ui-css.mjs
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DEMO = join(ROOT, 'demo/skill-tracer-demo.html');
const OUT = join(ROOT, 'src/ui/ui.css');

/** 这些选择器一律不收：属于 demo 的对话框/预览/搜索/骨架屏，插件里用不到。 */
const DROP_SELECTORS = [
  'skip-link', 'preview-', '.toast', '.search-', '.artifact', '.scrim',
  '.sr-', '.ab-fail', 'dialog', '[hidden]',
];
/** 这些顶层块整体跳过。 */
const DROP_BLOCKS = ['@layer', '@font-face', '@import', '@charset'];

/** 从 HTML 里取第一个 <style> 的内容。 */
function extractStyle(html) {
  const start = html.indexOf('<style>');
  const end = html.indexOf('</style>', start);
  if (start < 0 || end < 0) throw new Error('demo 里找不到 <style> 块');
  return html.slice(start + '<style>'.length, end);
}

/**
 * 把 CSS 文本切成顶层块：[{ selector, body }]，`@layer x { ... }` 会被拆成内部规则。
 * 只做顶层扫描，够用且不会误伤嵌套内容。
 */
function splitTopLevel(css) {
  const out = [];
  let i = 0;
  const n = css.length;
  while (i < n) {
    // 跳过空白与注释
    if (css[i] === '/' && css[i + 1] === '*') {
      const close = css.indexOf('*/', i + 2);
      i = close < 0 ? n : close + 2;
      continue;
    }
    if (/\s/.test(css[i])) { i++; continue; }

    const brace = css.indexOf('{', i);
    if (brace < 0) break; // 尾巴上的孤立声明，丢弃
    const selector = css.slice(i, brace).trim();

    // 找到配对的右花括号
    let depth = 0;
    let j = brace;
    for (; j < n; j++) {
      if (css[j] === '{') depth++;
      else if (css[j] === '}') {
        depth--;
        if (depth === 0) { j++; break; }
      }
    }
    const body = css.slice(brace + 1, j - 1);
    out.push({ selector, body });
    i = j;
  }
  return out;
}

/** 递归展开 @layer / @media 里的规则。 */
function flatten(blocks, out = []) {
  for (const b of blocks) {
    const sel = b.selector;
    if (/^@layer\b/.test(sel)) {
      flatten(splitTopLevel(b.body), out); // 层直接拍平，丢掉层名
      continue;
    }
    if (/^@media\b|^@supports\b/.test(sel)) {
      const inner = [];
      flatten(splitTopLevel(b.body), inner);
      if (inner.length) out.push({ selector: sel, body: inner, wrapper: true });
      continue;
    }
    out.push(b);
  }
  return out;
}

function dropRule(block) {
  const sel = block.selector;
  if (DROP_BLOCKS.some((d) => sel.includes(d))) return true;
  if (DROP_SELECTORS.some((d) => sel.includes(d))) return true;
  // 全局元素选择器（html/body 等）在插件里没有意义；:root 要保留（令牌就写在它上面）
  if (/^(html|body)\b/.test(sel)) return true;
  return false;
}

/** `:root` → `&`，`&` 在 `.st-app{}` 里表示宿主元素自身。 */
function scopeSelector(sel) {
  return sel
    .replace(/:root\[data-theme="light"\]/g, '&[data-theme="light"]')
    .replace(/:root\b/g, '&');
}

function emit(blocks, indent = '  ') {
  const lines = [];
  for (const b of blocks) {
    const sel = scopeSelector(b.selector);
    if (b.wrapper) {
      lines.push(`${indent}${sel} {`);
      lines.push(emit(b.body, `${indent}  `));
      lines.push(`${indent}}`);
      continue;
    }
    const body = b.body
      .split('\n')
      .map((l) => l.trimEnd())
      .join('\n')
      .trim();
    if (!body) continue;
    const bodyLines = body.split('\n');
    if (bodyLines.length === 1) {
      lines.push(`${indent}${sel} { ${bodyLines[0].trim()} }`);
    } else {
      lines.push(`${indent}${sel} {`);
      for (const l of bodyLines) lines.push(l ? `${indent}  ${l.trim()}` : '');
      lines.push(`${indent}}`);
    }
  }
  return lines.join('\n');
}

const css = extractStyle(readFileSync(DEMO, 'utf8'));
const all = flatten(splitTopLevel(css)).filter((b) => !dropRule(b));

/**
 * @keyframes 不能留在 .st-app {} 里：CSS 嵌套允许的是条件组规则（@media/@supports），
 * 嵌套的 @keyframes 会被浏览器整块丢弃 —— 症状就是「连线没有流动动效、进行中的节点不呼吸、
 * 时间轴的活动条不闪」。这里把 keyframes 原样提到文件顶层（keyframes 不参与选择器匹配，
 * 放外面不会有作用域问题）。
 */
const keyframes = all.filter((b) => /^@keyframes\b/.test(b.selector));
const rules = all.filter((b) => !/^@keyframes\b/.test(b.selector));

function emitKeyframes(blocks) {
  return blocks
    .map((b) => {
      const body = b.body.split('\n').map((l) => l.trimEnd()).filter((l) => l.trim()).map((l) => '  ' + l.trim()).join('\n');
      return `${b.selector} {\n${body}\n}`;
    })
    .join('\n');
}

const banner = `/* 由 scripts/build-ui-css.mjs 从 demo/skill-tracer-demo.html 生成，请勿手改。
 * 全部规则锁在 .st-app 作用域内；令牌用 .st-app 自身承载（& = .st-app）。
 * 重新生成：node scripts/build-ui-css.mjs
 */
`;

const header = `/* ---- 插件外壳：占满会话视图的可用空间 ---- */
.st-app {
  position: relative;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  background: var(--bg);
  color: var(--text);
  font-family: var(--font-sans);
  -webkit-font-smoothing: antialiased;
}
.st-app *, .st-app *::before, .st-app *::after { box-sizing: border-box; }
/* 会话视图是自带滚动容器的宿主，这里只让本组件滚自己的区域 */
.st-app .od-scroll { scrollbar-width: thin; }

`;

const body = emit(rules);
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, `${banner}\n${header}${emitKeyframes(keyframes)}\n\n.st-app {\n${body}\n}\n`, 'utf8');
const bytes = readFileSync(OUT, 'utf8').length;
console.log(`已写出 ${OUT}：${rules.length} 条规则、${keyframes.length} 组 keyframes，${(bytes / 1024).toFixed(1)} KB`);
