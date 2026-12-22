import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  cleanHeading,
  clip,
  mapStages,
  parseSkillDoc,
  scoreStage,
  stripSkillWrapper,
} from '../src/skilldoc.js';

const WRAP = (body) =>
  `<skill_content name="demo">\n<skill_resources>\nBase directory for this skill: /tmp/demo\n</skill_resources>\n${body}\n</skill_content>`;

test('stripSkillWrapper 剥掉 skill_content / skill_resources 包装', () => {
  const body = '# Demo\n\n## 1. 下载视频\n内容';
  const out = stripSkillWrapper(WRAP(body));
  assert.ok(out.startsWith('# Demo'), out.slice(0, 40));
  assert.ok(!out.includes('<skill_resources>'));
  assert.ok(!out.includes('</skill_content>'));
});

test('code fence 内的 ## 不当作阶段', () => {
  const text = WRAP(
    [
      '# Demo',
      '',
      '## 1. 下载视频',
      '下载步骤。',
      '',
      '```md',
      '## 这不是标题',
      '```',
      '',
      '## 2. 渲染视频',
      '渲染步骤。',
    ].join('\n'),
  );
  const doc = parseSkillDoc(text);
  assert.equal(doc.mode, 'flow');
  assert.deepEqual(
    doc.stages.map((s) => s.title),
    ['下载视频', '渲染视频'],
  );
  assert.deepEqual(
    doc.stages.map((s) => s.numbered),
    [true, true],
  );
});

test('中文序号标题识别为流程型', () => {
  const doc = parseSkillDoc(
    WRAP(
      ['## 一、读脚本', '读取时间线。', '', '## 二、跑切点', '做场景检测。', '', '## 三、出报告', '汇总。'].join('\n'),
    ),
  );
  assert.equal(doc.mode, 'flow');
  assert.deepEqual(
    doc.stages.map((s) => s.title),
    ['读脚本', '跑切点', '出报告'],
  );
  assert.equal(doc.stages[0].numbered, true);
});

test('Part 式规则文档回退为 outline', () => {
  const doc = parseSkillDoc(
    WRAP(
      [
        '# 使用规则',
        '',
        '## Part 1 — 权限',
        '规则文本。',
        '',
        '## Part 2 — 输入',
        '规则文本。',
        '',
        '## Part 3 — 失败处理',
        '规则文本。',
      ].join('\n'),
    ),
  );
  assert.equal(doc.mode, 'outline');
  assert.equal(doc.stages.length, 3);
});

test('无 H2 时 mode=none，reference 章节标 role', () => {
  assert.equal(parseSkillDoc(WRAP('# 只有一级标题\n正文')).mode, 'none');
  const doc = parseSkillDoc(
    WRAP(['## 1. 下载', '正文', '', '## 2. 渲染', '正文', '', '## References', '链接'].join('\n')),
  );
  assert.equal(doc.stages[2].role, 'reference');
});

test('cleanHeading 去编号', () => {
  assert.deepEqual(cleanHeading('1. 下载视频'), { title: '下载视频', numbered: true });
  assert.deepEqual(cleanHeading('第三步：渲染'), { title: '渲染', numbered: true });
  assert.deepEqual(cleanHeading('Step 2: Verify'), { title: 'Verify', numbered: true });
  assert.deepEqual(cleanHeading('概览'), { title: '概览', numbered: false });
});

test('scoreStage 命中标题给高分', () => {
  const stage = { title: '下载视频', excerpt: '用 yt-dlp 下载', keywords: ['下载视频', 'yt-dlp'] };
  assert.ok(scoreStage('bash {"cmd":"yt-dlp url"}', stage) >= 2);
  assert.equal(scoreStage('无关文本', stage), 0);
});

test('mapStages 顺序贪心 + 未命中标记 skipped', () => {
  const doc = parseSkillDoc(
    WRAP(['## 1. 下载视频', '用 yt-dlp 下载', '', '## 2. 渲染视频', 'ffmpeg 渲染', '', '## 3. 校对画面', '校验'].join('\n')),
  );
  const calls = [
    { callId: 'c1', text: 'bash {"cmd":"yt-dlp https://x"}' },
    { callId: 'c2', text: 'bash {"cmd":"ffmpeg -i in.mp4 out.mp4"}' },
  ];
  const stages = mapStages(calls, doc, { finished: true });
  assert.deepEqual(
    stages.map((s) => s.status),
    ['done', 'done', 'skipped'],
  );
  assert.deepEqual(stages[0].evidence, ['c1']);
  assert.equal(stages[2].confidence, 'low');
});

test('mapStages 运行中标记 in_progress', () => {
  const doc = parseSkillDoc(
    WRAP(['## 1. 下载视频', '用 yt-dlp 下载', '', '## 2. 渲染视频', 'ffmpeg 渲染'].join('\n')),
  );
  const stages = mapStages([{ callId: 'c1', text: 'bash yt-dlp 下载视频' }], doc, { finished: false });
  assert.deepEqual(
    stages.map((s) => s.status),
    ['done', 'in_progress'],
  );
});

test('clip 截断并加省略号', () => {
  const out = clip('abcdefghij', 5);
  assert.equal(out.length, 5);
  assert.ok(out.endsWith('…'));
});

test('mapStages 段内推断：夹在两个锚点之间、无关键词命中的阶段标 inferred', () => {
  const doc = parseSkillDoc(
    WRAP(
      [
        '## 1. 下载视频',
        '用 yt-dlp 下载',
        '',
        '## 2. 准备素材',
        '整理素材清单',
        '',
        '## 3. 渲染视频',
        'ffmpeg 渲染成品',
      ].join('\n'),
    ),
  );
  const calls = [
    { callId: 'c1', text: 'bash {"cmd":"yt-dlp https://x"}' },
    { callId: 'c2', text: 'write {"path":"assets/list.md"}' },
    { callId: 'c3', text: 'bash {"cmd":"ffmpeg -i in.mp4 out.mp4"}' },
  ];
  const stages = mapStages(calls, doc, { finished: true });
  assert.equal(stages[1].status, 'done');
  assert.equal(stages[1].confidence, 'inferred');
  assert.deepEqual(stages[1].evidence, ['c2']);
  assert.equal(stages[0].confidence, 'high');
  assert.equal(stages[2].confidence, 'high');
});
test('步骤式 H3 才是真步骤：H2 说明性章节降为 reference', () => {
  const doc = parseSkillDoc(
    WRAP(
      [
        '# Demo',
        '',
        '## 〇、运行契约',
        '先读这段。',
        '',
        '## 三、工作流（固定 3 步）',
        '',
        '### Step 0 — 定输入与范围',
        '确认输入。',
        '',
        '### Step 1 — `auto`：一次做完侦察',
        'node {baseDir}/scripts/pipeline.mjs auto "<video>"',
        '',
        '### Step 2 — `ship`：出文本',
        'node {baseDir}/scripts/pipeline.mjs ship shots.json',
        '',
        '## 四、命令参考',
        '参考说明。',
      ].join('\n'),
    ),
  );
  assert.equal(doc.mode, 'flow');
  const steps = doc.stages.filter((s) => s.role === 'step');
  assert.deepEqual(
    steps.map((s) => s.title),
    ['定输入与范围', 'auto：一次做完侦察', 'ship：出文本'],
  );
  // 其余章节仍在，但只是参考，不进流程图
  assert.ok(doc.stages.some((s) => s.role === 'reference' && s.title.includes('运行契约')));
  assert.ok(doc.stages.some((s) => s.role === 'reference' && s.title.includes('命令参考')));
});

test('cleanHeading 认破折号编号并去掉行内告警尾巴', () => {
  assert.deepEqual(cleanHeading('Step 0 — 定输入与范围'), {
    title: '定输入与范围',
    numbered: true,
  });
  assert.deepEqual(cleanHeading('Step 1 — `auto`：一次做完侦察 ⛔ 切点在这一步定死'), {
    title: 'auto：一次做完侦察',
    numbered: true,
  });
});

test('scoreStage 命令对锚点压过泛词', () => {
  const stage = {
    title: 'ship：出文本',
    keywords: ['ship', 'video', 'shots'],
    anchors: [{ token: 'pipeline.mjs ship', weight: 20, src: 'pair' }],
  };
  const hit = scoreStage('bash {"cmd":"node scripts/pipeline.mjs ship shots.json --video a.mp4"}', stage);
  assert.ok(hit >= 20, `命令对锚点应给高分，实际 ${hit}`);
  assert.equal(scoreStage('bash {"cmd":"ls -la"}', stage), 0);
});

test('mapStages 调用侧去噪：满屏都是的词不参与打分', () => {
  const doc = parseSkillDoc(
    WRAP(
      [
        '## 1. 侦察',
        '跑侦察。',
        '',
        '## 2. 渲染',
        '跑渲染。',
      ].join('\n'),
    ),
  );
  const calls = ['a', 'b', 'c', 'd'].map((id) => ({
    callId: id,
    text: 'run_code {"code":"shot"}',
  }));
  const stages = mapStages(calls, doc, { finished: true });
  // 没有任何调用真正命中阶段 → 全部未命中，而不是被噪声词带偏
  assert.deepEqual(
    stages.map((s) => s.status),
    ['skipped', 'skipped'],
  );
});

test('mapStages 空档均分：多个未命中阶段按顺序分摊调用', () => {
  const doc = parseSkillDoc(
    WRAP(
      [
        '## 1. 下载视频',
        '用 yt-dlp 下载',
        '',
        '## 2. 整理素材',
        '整理清单',
        '',
        '## 3. 准备音轨',
        '准备音轨',
        '',
        '## 4. 渲染视频',
        'ffmpeg 渲染成品',
      ].join('\n'),
    ),
  );
  const calls = [
    { callId: 'c1', text: 'bash {"cmd":"yt-dlp https://x"}' },
    { callId: 'c2', text: 'write {"path":"a.md"}' },
    { callId: 'c3', text: 'write {"path":"b.md"}' },
    { callId: 'c4', text: 'bash {"cmd":"ffmpeg -i in.mp4 out.mp4"}' },
  ];
  const stages = mapStages(calls, doc, { finished: true });
  assert.deepEqual(
    stages.map((s) => s.status),
    ['done', 'done', 'done', 'done'],
  );
  assert.equal(stages[1].confidence, 'inferred');
  assert.equal(stages[2].confidence, 'inferred');
  // 不再整段重复判给每个阶段：c2 / c3 各归一个
  assert.deepEqual(stages[1].evidence, ['c2']);
  assert.deepEqual(stages[2].evidence, ['c3']);
});

test('mapStages 收尾回复：最后一次工具返回之后还回了话 → 末阶段 done/reply', () => {
  const doc = parseSkillDoc(
    WRAP(['## 1. 下载视频', '用 yt-dlp 下载', '', '## 2. 交付最终回复', '把结果讲给用户'].join('\n')),
  );
  const calls = [{ callId: 'c1', text: 'bash {"cmd":"yt-dlp https://x"}' }];
  const stages = mapStages(calls, doc, { finished: true, replied: true });
  assert.deepEqual(
    stages.map((s) => s.status),
    ['done', 'done'],
  );
  assert.equal(stages[1].confidence, 'reply');
  const none = mapStages(calls, doc, { finished: true });
  assert.equal(none[1].status, 'skipped');
});
