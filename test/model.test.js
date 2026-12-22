import assert from 'node:assert/strict';
import { test } from 'node:test';

import { applyEvent, buildView, createState, LIMITS } from '../src/model.js';
import { skillTracerProjection } from '../src/projection.js';

let seq = 0;
function ev(type, data = {}) {
  seq += 1;
  return { type, seq, time: 1_000_000 + seq * 1000, data };
}

const SKILL_RESULT = [
  '<skill_content name="demo-skill">',
  '<skill_resources>',
  'Base directory for this skill: /tmp/demo-skill',
  '</skill_resources>',
  '# Demo Skill',
  '',
  '## 1. 下载视频',
  '用 yt-dlp 下载素材。',
  '',
  '## 2. 渲染视频',
  '用 ffmpeg 渲染成品。',
  '',
  '## 3. 校对',
  '逐帧校对。',
  '</skill_content>',
].join('\n');

function toolResult(callId, text, isError = false, step = 1) {
  return ev('tool/result', {
    turn: 1,
    step,
    message: {
      role: 'tool',
      source: { kind: 'tool', callId },
      toolCallId: callId,
      content: [{ type: 'text', text }],
      isError,
    },
  });
}

function toolCall(callId, name, step = 1, args = '{}') {
  return ev('tool/call', { turn: 1, step, callId, name, arguments: args });
}

function fold(events) {
  let state = createState();
  for (const event of events) state = applyEvent(state, event);
  return state;
}

test('无关事件返回同一引用（变更门控）', () => {
  const state = createState();
  assert.equal(applyEvent(state, ev('user/message', { text: 'hi' })), state);
  assert.equal(applyEvent(state, { type: 'unknown' }), state);
});

test('只载入技能、没有后续调用 → loaded', () => {
  const state = fold([
    toolCall('call_a', 'skill', 1, '{"name":"demo-skill"}'),
    toolResult('call_a', SKILL_RESULT),
    ev('step/end', { turn: 1, step: 1 }),
    ev('turn/end', { turn: 1, reason: { kind: 'completed' } }),
  ]);
  assert.equal(state.runs.length, 1);
  assert.equal(state.runs[0].status, 'loaded');
  assert.equal(state.runs[0].doc.mode, 'flow');

  const view = buildView(state);
  assert.equal(view.counters.loaded, 1);
  assert.equal(view.runs[0].steps.length, 1);
  assert.equal(view.runs[0].steps[0].kind, 'skill');
  assert.doesNotThrow(() => JSON.stringify(view));
});

test('skill 之后的工具调用并入同一 run，直到本轮结束', () => {
  const state = fold([
    toolCall('call_a', 'skill', 1, '{"name":"demo-skill"}'),
    toolResult('call_a', SKILL_RESULT),
    ev('step/end', { turn: 1, step: 1 }),
    // 后续 model step 里的执行动作
    ev('step/start', { turn: 1, step: 2 }),
    toolCall('call_b', 'bash', 2, '{"command":"yt-dlp url"}'),
    toolResult('call_b', 'downloaded', false, 2),
    ev('step/end', { turn: 1, step: 2 }),
    ev('step/start', { turn: 1, step: 3 }),
    toolCall('call_c', 'bash', 3, '{"command":"ffmpeg render"}'),
    toolResult('call_c', 'rendered', false, 3),
    ev('step/end', { turn: 1, step: 3 }),
    ev('turn/end', { turn: 1, reason: { kind: 'completed' } }),
  ]);

  assert.equal(state.runs.length, 1);
  const run = state.runs[0];
  assert.equal(run.status, 'success');
  assert.equal(run.calls.length, 3);
  assert.ok(run.durationMs > 0);
  assert.ok(run.tokens.total >= 0);

  const view = buildView(state);
  assert.equal(view.runs[0].steps.length, 3);
  assert.deepEqual(
    view.runs[0].steps.map((step) => step.name),
    ['skill', 'bash', 'bash'],
  );
  // 阶段映射拿到了执行调用的证据
  const done = view.runs[0].stages.filter((stage) => stage.status === 'done');
  assert.ok(done.length >= 1);
  assert.ok(done[0].callIds.length >= 1);
  assert.ok(done[0].durationMs > 0);
});

test('窗口内的调用失败 → run failed', () => {
  const state = fold([
    toolCall('call_a', 'skill', 1, '{"name":"demo-skill"}'),
    toolResult('call_a', SKILL_RESULT),
    ev('step/end', { turn: 1, step: 1 }),
    ev('step/start', { turn: 1, step: 2 }),
    toolCall('call_b', 'bash', 2, '{"command":"yt-dlp url"}'),
    toolResult('call_b', 'boom', true, 2),
    ev('step/end', { turn: 1, step: 2 }),
    ev('turn/end', { turn: 1, reason: { kind: 'completed' } }),
  ]);
  assert.equal(state.runs[0].status, 'failed');
  const view = buildView(state);
  assert.equal(view.counters.failed, 1);
  assert.equal(view.counters.attention, 1);
});

test('新的 skill 调用关闭上一个 run', () => {
  const state = fold([
    toolCall('call_a', 'skill', 1, '{"name":"demo-skill"}'),
    toolResult('call_a', SKILL_RESULT),
    ev('step/end', { turn: 1, step: 1 }),
    ev('step/start', { turn: 1, step: 2 }),
    toolCall('call_b', 'bash', 2, '{}'),
    toolResult('call_b', 'ok', false, 2),
    ev('step/end', { turn: 1, step: 2 }),
    toolCall('call_c', 'skill', 3, '{"name":"other-skill"}'),
    toolResult('call_c', SKILL_RESULT),
    ev('turn/end', { turn: 1, reason: { kind: 'completed' } }),
  ]);
  assert.equal(state.runs.length, 2);
  assert.equal(state.runs[0].status, 'success');
  assert.equal(state.runs[0].endSeq > 0, true);
  assert.equal(state.runs[1].status, 'loaded');
});

test('skill 调用失败 → failed 且无阶段', () => {
  const state = fold([
    toolCall('call_a', 'skill', 1, '{"name":"nope"}'),
    toolResult('call_a', 'skill not found', true),
    ev('step/end', { turn: 1, step: 1 }),
    ev('turn/end', { turn: 1, reason: { kind: 'completed' } }),
  ]);
  assert.equal(state.runs[0].status, 'failed');
  assert.equal(state.runs[0].doc, null);
});

test('turn 结束、skill 结果未返回 → interrupted', () => {
  const state = fold([
    toolCall('call_a', 'skill', 1, '{"name":"demo"}'),
    ev('turn/end', { turn: 1, reason: { kind: 'interrupted' } }),
  ]);
  assert.equal(state.runs[0].status, 'interrupted');
  assert.equal(buildView(state).counters.interrupted, 1);
});

test('PTC 子调用被记录，skill 子调用生成 ptc run', () => {
  const state = fold([
    ev('tool/call', { turn: 1, step: 1, callId: 'root_1', name: 'run_code', arguments: '{}' }),
    ev('tool/ptc-dispatch-start', {
      rootCallId: 'root_1',
      parentCallId: 'root_1',
      subCallId: 'root_1:ptc:1',
      name: 'skill',
      arguments: { name: 'demo-skill' },
    }),
    ev('tool/ptc-dispatch', {
      rootCallId: 'root_1',
      parentCallId: 'root_1',
      subCallId: 'root_1:ptc:1',
      name: 'skill',
      arguments: { name: 'demo-skill' },
      isError: false,
      content: [{ type: 'text', text: SKILL_RESULT }],
    }),
    ev('tool/ptc-dispatch-start', {
      rootCallId: 'root_1',
      parentCallId: 'root_1',
      subCallId: 'root_1:ptc:2',
      name: 'bash',
      arguments: { command: 'yt-dlp url' },
    }),
    ev('tool/ptc-dispatch', {
      rootCallId: 'root_1',
      parentCallId: 'root_1',
      subCallId: 'root_1:ptc:2',
      name: 'bash',
      arguments: { command: 'yt-dlp url' },
      isError: false,
      content: [{ type: 'text', text: 'ok' }],
    }),
    ev('turn/end', { turn: 1, reason: { kind: 'completed' } }),
  ]);
  assert.equal(state.runs.length, 1);
  assert.equal(state.runs[0].source, 'ptc');
  assert.equal(state.runs[0].status, 'success');
  assert.equal(state.runs[0].calls.length, 2);
  assert.equal(state.runs[0].calls[1].kind, 'sub');
  assert.equal(state.runs[0].calls[1].status, 'done');
});

test('无关调用不生成 run，也不会被记录', () => {
  const state = fold([
    toolCall('call_x', 'bash', 1, '{}'),
    toolResult('call_x', 'ok', false, 1),
    ev('turn/end', { turn: 1, reason: { kind: 'completed' } }),
  ]);
  assert.equal(state.runs.length, 0);
  assert.equal(buildView(state).counters.runs, 0);
});

test('超长结果完整保留，不截断（D017）', () => {
  const huge = `<skill_content name="big">\n<skill_resources>\n</skill_resources>\n## 1. 步骤\n${'x'.repeat(50_000)}\n</skill_content>`;
  const state = fold([
    toolCall('c', 'skill', 1, '{"name":"big"}'),
    toolResult('c', huge),
    ev('step/end', { turn: 1, step: 1 }),
  ]);
  assert.equal(state.runs[0].result.chars, huge.length);
  // 数据层不再按字符砍结果：正文原样留在投影里，收纳交给界面的 10 行限高
  assert.equal(state.runs[0].result.excerpt.length, huge.length);
  assert.ok(buildView(state).runs[0].result.excerpt.includes('x'.repeat(50_000)));
});

test('容量上限：run 与调用都被裁剪', () => {
  let state = createState();
  for (let i = 0; i < LIMITS.runs + 5; i += 1) {
    state = applyEvent(state, toolCall('c' + i, 'skill', 1, '{"name":"s' + i + '"}'));
    state = applyEvent(state, toolResult('c' + i, SKILL_RESULT));
  }
  assert.equal(state.runs.length, LIMITS.runs);
  assert.equal(buildView(state).runs.length, LIMITS.viewRuns);
});

test('投影定义：init/apply/view 串起来可用，view 带 counters', () => {
  const def = skillTracerProjection;
  assert.equal(def.key, 'skillTracer');
  let state = def.init();
  for (const event of [
    toolCall('call_a', 'skill', 1, '{"name":"demo-skill"}'),
    toolResult('call_a', SKILL_RESULT),
    ev('step/end', { turn: 1, step: 1 }),
    ev('turn/end', { turn: 1, reason: { kind: 'completed' } }),
  ]) {
    state = def.apply(state, event);
  }
  const view = def.wire.view(state);
  assert.equal(view.counters.runs, 1);
  assert.equal(typeof view.counters.calls, 'number');
});

test('裁剪保留第 1 步 skill 调用，并累计 callTotal', () => {
  const calls = [toolCall('call_s', 'skill', 1, '{"name":"demo-skill"}'), toolResult('call_s', SKILL_RESULT)];
  for (let i = 0; i < LIMITS.callsPerRun + 6; i += 1) {
    calls.push(toolCall('call_' + i, 'bash', 1, '{"cmd":"echo ' + i + '"}'));
    calls.push(toolResult('call_' + i, 'ok ' + i));
  }
  calls.push(ev('turn/end', { turn: 1, reason: { kind: 'completed' } }));
  const state = fold(calls);
  const run = state.runs[0];
  assert.equal(run.calls.length, LIMITS.callsPerRun);
  assert.equal(run.calls[0].kind, 'skill');
  assert.equal(run.callTotal, LIMITS.callsPerRun + 6);
  assert.equal(run.status, 'success');
  const view = buildView(state);
  assert.equal(view.runs[0].callTotal, LIMITS.callsPerRun + 6);
  assert.equal(view.runs[0].steps[0].kind, 'skill');
});

test('skill 结果已返回、窗口内调用很多，仍判 success 而非 interrupted', () => {
  const events = [
    toolCall('call_s', 'skill', 1, '{"name":"demo-skill"}'),
    toolResult('call_s', SKILL_RESULT),
  ];
  for (let i = 0; i < 10; i += 1) {
    events.push(toolCall('call_' + i, 'bash', 1, '{"cmd":"ls"}'));
    events.push(toolResult('call_' + i, 'ok'));
  }
  events.push(ev('turn/end', { turn: 1, reason: { kind: 'completed' } }));
  const run = fold(events).runs[0];
  assert.equal(run.status, 'success');
  assert.equal(run.skillStatus, 'done');
});

test('PTC 子调用回填父调用的模型步号', () => {
  const state = fold([
    toolCall('call_s', 'skill', 1, '{"name":"demo-skill"}'),
    toolResult('call_s', SKILL_RESULT),
    toolCall('call_root', 'cua_run_code', 3, '{"code":"x"}'),
    ev('tool/ptc-dispatch-start', {
      rootCallId: 'call_root',
      parentCallId: 'call_root',
      subCallId: 'call_root:ptc:1',
      name: 'cua',
      arguments: { method: 'getCapabilities' },
    }),
    ev('tool/ptc-dispatch', { subCallId: 'call_root:ptc:1', content: [{ type: 'text', text: 'ok' }] }),
  ]);
  const calls = state.runs[0].calls;
  // v3：子调用挂在根调用 run_code 的 children 上，继承父调用的模型步号
  assert.equal(calls.length, 2);
  assert.equal(calls[1].children.length, 1);
  assert.equal(calls[1].children[0].name, 'cua');
  assert.equal(calls[1].children[0].modelStep, '1:3');
  assert.equal(calls[1].children[0].status, 'done');
});

/* ---------------- v3：直接调用 + PTC 子调用 ---------------- */

const SKILL_BODY = [
  '# Demo Skill',
  '',
  '## 1. 下载视频',
  '用 yt-dlp 下载素材。',
  '',
  '## 2. 渲染视频',
  '用 ffmpeg 渲染成品。',
  '',
  '## 3. 校对',
  '逐帧校对。',
].join('\n');

/** 真实的直接调用形态：user/message 里注入 <skill_content>（/skill 斜杠命令） */
function directSkillMessage(name = 'demo-skill', body = SKILL_BODY) {
  return ev('user/message', {
    role: 'user',
    content: [
      {
        type: 'text',
        text: [
          `<skill_content name="${name}">`,
          '<skill_resources>',
          'Base directory for this skill: /tmp/demo-skill',
          '</skill_resources>',
          '<skill_instructions>',
          body,
          '</skill_instructions>',
          '</skill_content>',
        ].join('\n'),
      },
    ],
  });
}

function ptcStart(rootId, subId, name, args = {}, step = 2) {
  return ev('tool/ptc-dispatch-start', {
    rootCallId: rootId,
    parentCallId: rootId,
    subCallId: subId,
    name,
    arguments: args,
  });
}

function ptcResult(rootId, subId, name, text, isError = false) {
  return ev('tool/ptc-dispatch', {
    rootCallId: rootId,
    parentCallId: rootId,
    subCallId: subId,
    name,
    arguments: {},
    isError,
    content: [{ type: 'text', text }],
    meta: {},
  });
}

test('直接调用（user/message 里注入 skill_content）也能识别为一次运行', () => {
  const state = fold([
    ev('user/message', { role: 'user', content: [{ type: 'text', text: '/demo-skill 素材.mp4' }] }),
    directSkillMessage(),
    ev('step/start', { turn: 1, step: 1 }),
    toolCall('call_b', 'bash', 1, '{"command":"yt-dlp 素材.mp4"}'),
    toolResult('call_b', 'downloaded', false, 1),
    ev('step/end', { turn: 1, step: 1 }),
    ev('turn/end', { turn: 1, reason: { kind: 'completed' } }),
  ]);

  assert.equal(state.runs.length, 1);
  const run = state.runs[0];
  assert.equal(run.name, 'demo-skill');
  assert.equal(run.trigger, 'direct');
  assert.equal(run.status, 'success');
  assert.equal(run.doc.mode, 'flow');
  assert.equal(run.argsText, '/demo-skill 素材.mp4');

  const view = buildView(state);
  assert.equal(view.v, 7);
  assert.equal(view.runs[0].trigger, 'direct');
  // 直接调用没有「载入」工具步骤，执行调用就是第 1 步
  assert.deepEqual(view.runs[0].steps.map((step) => step.name), ['bash']);
});

test('PTC 子调用挂在 run_code 根调用上，不重复算步骤', () => {
  const state = fold([
    toolCall('call_skill', 'skill', 1, '{"name":"demo-skill"}'),
    toolResult('call_skill', SKILL_RESULT, false, 1),
    ev('step/start', { turn: 1, step: 2 }),
    toolCall('call_root', 'run_code', 2, '{"code":"..."}'),
    ptcStart('call_root', 'call_root:ptc:1', 'bash', { command: 'yt-dlp url' }),
    ptcResult('call_root', 'call_root:ptc:1', 'bash', 'downloaded'),
    ptcStart('call_root', 'call_root:ptc:2', 'bash', { command: 'ffmpeg render' }),
    ptcResult('call_root', 'call_root:ptc:2', 'bash', 'rendered'),
    toolResult('call_root', 'program done', false, 2),
    ev('step/end', { turn: 1, step: 2 }),
    ev('turn/end', { turn: 1, reason: { kind: 'completed' } }),
  ]);

  const run = state.runs[0];
  assert.equal(run.calls.length, 2);
  assert.equal(run.calls[1].children.length, 2);
  assert.equal(run.status, 'success');

  const view = buildView(state);
  const steps = view.runs[0].steps;
  assert.equal(steps.length, 2);
  assert.equal(steps[1].name, 'run_code');
  assert.equal(steps[1].childCount, 2);
  assert.deepEqual(steps[1].children.map((child) => child.name), ['bash', 'bash']);
  assert.equal(steps[1].children[1].status, 'done');
});

test('PTC 子调用失败会让 run 变成 failed', () => {
  const state = fold([
    toolCall('call_skill', 'skill', 1, '{"name":"demo-skill"}'),
    toolResult('call_skill', SKILL_RESULT, false, 1),
    toolCall('call_root', 'run_code', 2, '{"code":"..."}'),
    ptcStart('call_root', 'call_root:ptc:1', 'bash', { command: 'bomb' }),
    ptcResult('call_root', 'call_root:ptc:1', 'bash', 'ENOENT', true),
    toolResult('call_root', 'program threw', true, 2),
    ev('turn/end', { turn: 1, reason: { kind: 'completed' } }),
  ]);
  assert.equal(state.runs[0].status, 'failed');
});

test('中途报错、最后一步成功 → degraded（不再一刀切判失败）', () => {
  const state = fold([
    toolCall('call_a', 'skill', 1, '{"name":"demo-skill"}'),
    toolResult('call_a', SKILL_RESULT),
    toolCall('call_b', 'bash', 2, '{"command":"read missing.jpg"}'),
    toolResult('call_b', 'cannot read missing.jpg: not found', true, 2),
    toolCall('call_c', 'bash', 3, '{"command":"yt-dlp url"}'),
    toolResult('call_c', 'downloaded', false, 3),
    ev('turn/end', { turn: 1, reason: { kind: 'completed' } }),
  ]);
  assert.equal(state.runs[0].status, 'degraded');
  const view = buildView(state);
  assert.equal(view.counters.degraded, 1);
  assert.equal(view.counters.failed, 0);
  assert.equal(view.counters.attention, 1);
  assert.equal(view.runs[0].errorCount, 1);
});

test('PTC 子调用中途报错、父调用最终成功 → degraded', () => {
  const state = fold([
    toolCall('call_skill', 'skill', 1, '{"name":"demo-skill"}'),
    toolResult('call_skill', SKILL_RESULT, false, 1),
    toolCall('call_root', 'run_code', 2, '{"code":"..."}'),
    ptcStart('call_root', 'call_root:ptc:1', 'bash', { command: 'read missing.jpg' }),
    ptcResult('call_root', 'call_root:ptc:1', 'bash', 'not found', true),
    ptcStart('call_root', 'call_root:ptc:2', 'bash', { command: 'yt-dlp url' }),
    ptcResult('call_root', 'call_root:ptc:2', 'bash', 'downloaded', false),
    toolResult('call_root', 'program done', false, 2),
    ev('turn/end', { turn: 1, reason: { kind: 'completed' } }),
  ]);
  assert.equal(state.runs[0].status, 'degraded');
  assert.equal(buildView(state).runs[0].errorCount, 1);
});
