/**
 * 会话事件 → Skill Tracer 状态的折叠逻辑（v2）。
 *
 * 纯函数：`createState()` 造空状态，`applyEvent(state, event)` 返回新状态
 * （无关事件返回**同一引用**，供投影框架的 Object.is 变更门控使用），
 * `buildView(state)` 输出给前端的裁剪视图。
 *
 * 数据来源全部是会话日志事件（contract/records 中的 SessionLogEvent）：
 *   step/start, step/end, tool/call, tool/result,
 *   tool/ptc-dispatch-start, tool/ptc-dispatch, assistant/message,
 *   user/message, turn/end
 *
 * 数据模型口径（见 docs/DECISIONS.md D003 起）：
 * - 一次 skill 调用 = 一个 run。调用有两种入口：
 *   a) 工具调用（`skill` 工具，或 PTC 子调用同名工具）→ trigger = 'tool'；
 *   b) 直接调用：用户消息里注入 `<skill_content name="...">`（`/skill` 斜杠命令、
 *      或用户明确点名触发）→ trigger = 'direct'，没有工具调用事件。
 * - run 的时间窗 = 调用开始 → 下一次 skill 调用 / 本轮结束（turn/end）。
 *   窗口内的每一次工具调用都是这个 run 的一个「步骤」；工具型 run 的第 1 步是
 *   skill 调用本身（「载入」），直接调用型 run 没有载入步骤（技能文本在 user/message 里）。
 * - PTC（code 模式）下真正干活的是 `tool/ptc-dispatch-*` 子调用，它们的
 *   parentCallId/rootCallId 指向 `run_code` 根调用。子调用挂在根调用的 `children`
 *   上，不单独算步骤，避免「24 个 run_code + 几十个子调用」重复计数。
 * - run 状态：running / success（执行过工具且无失败）/ loaded（仅载入技能）/
 *   failed（有工具失败）/ interrupted（skill 结果未返回本轮就结束）。
 * - v4 口径（D014）：run 状态新增 degraded ——「跑完了，但途中有工具报错」。
 *   判定只看**最后一次执行调用**（含其 PTC 子调用）：它报错才是 failed（这次运行
 *   确实没成）；中途报错但后续重试成功吸收掉的算 degraded，不再一刀切判失败。
 * - 阶段映射只在流程型文档上做，用窗口内非 skill 调用的文本做关键词匹配。
 * - 文本有容量上限（LIMITS.textChars），只防病态超长，保证投影缓存体积可控。
 * - 调用参数 / 输出**原样保留**（D017）：详情面板要看到完整内容，界面用 10 行限高 +
 *   框内滚动来收纳，数据层不再截断。
 */

import { clip, mapStages, parseSkillDoc } from './skilldoc.js';

/** 预览/容量上限 */
export const LIMITS = {
  runs: 24,
  callsPerRun: 80,
  /**
   * 单条调用参数 / 输出文本的硬上限。只防病态超长（真实会话日志里最长约 5 万字符），
   * 正常长度一律原样保留 —— 详情里的输入输出要完整显示（D017）。
   */
  textChars: 1_000_000,
  viewRuns: 20,
  viewCalls: 80,
  snapshotCalls: 48,
  /** 每个步骤保留的 PTC 子调用条数 */
  childrenPerCall: 24,
  viewChildren: 16,
};

const SKILL_TOOL_RE = /^skill(s)?$/i;
const SKILL_CONTENT_RE = /<skill_content\s+name="([^"]+)"/i;
const SKILL_INSTRUCTIONS_RE = /<skill_instructions>([\s\S]*?)<\/skill_instructions>/i;
const SKILL_BASE_DIR_RE = /Base directory for this skill:\s*(\S+)/i;

/** @returns {any} */
export function createState() {
  return { v: 7, runs: [], tok: { input: 0, output: 0, total: 0 }, lastUser: '' };
}

function num(v) {
  return typeof v === 'number' && Number.isFinite(v) ? v : 0;
}

function textOf(content) {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => (part && typeof part.text === 'string' ? part.text : ''))
      .join('\n');
  }
  return '';
}

function parseArgs(args) {
  if (!args) return {};
  if (typeof args === 'object') return args;
  try {
    const parsed = JSON.parse(String(args));
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

/* ---------------- run 索引与写回 ---------------- */

function lastOpenRun(state) {
  for (let i = state.runs.length - 1; i >= 0; i -= 1) {
    if (state.runs[i].status === 'running') return i;
  }
  return -1;
}

function replaceRun(state, index, patch) {
  const runs = state.runs.slice();
  runs[index] = { ...state.runs[index], ...patch };
  return { ...state, runs };
}

function pushRun(state, run) {
  const runs = [...state.runs, run];
  if (runs.length > LIMITS.runs) runs.splice(0, runs.length - LIMITS.runs);
  return { ...state, runs };
}

/** 在 run.calls（含 PTC 子调用 children）里找调用 */
function findCall(state, callId) {
  if (!callId) return null;
  for (let i = state.runs.length - 1; i >= 0; i -= 1) {
    const calls = state.runs[i].calls;
    for (let j = calls.length - 1; j >= 0; j -= 1) {
      if (calls[j].callId === callId) return { runIndex: i, callIndex: j, childIndex: -1 };
      const children = calls[j].children;
      if (Array.isArray(children)) {
        for (let k = children.length - 1; k >= 0; k -= 1) {
          if (children[k].callId === callId) {
            return { runIndex: i, callIndex: j, childIndex: k };
          }
        }
      }
    }
  }
  return null;
}

/** 往当前打开的 run 末尾追加一次调用 */
function pushCall(state, call) {
  const index = lastOpenRun(state);
  if (index < 0) return state;
  const run = state.runs[index];
  const calls = [...run.calls, call];
  // 永远保留第一项（skill 调用本身）；超限时从第 2 项开始裁
  while (calls.length > LIMITS.callsPerRun && calls.length > 1) calls.splice(1, 1);
  return replaceRun(state, index, {
    calls,
    callTotal: (run.callTotal ?? calls.length - 1) + 1,
    endSeq: call.startSeq,
    endTime: call.startTime,
  });
}

/** 把 PTC 子调用挂到当前打开的 run 里父调用的 children 上 */
function attachSubCall(state, parentId, child) {
  if (!parentId) return null;
  const index = lastOpenRun(state);
  if (index < 0) return null;
  const calls = state.runs[index].calls;
  for (let j = calls.length - 1; j >= 0; j -= 1) {
    if (calls[j].callId !== parentId) continue;
    const nextCalls = calls.slice();
    nextCalls[j] = {
      ...calls[j],
      children: [...(calls[j].children ?? []), child].slice(-LIMITS.childrenPerCall),
    };
    return replaceRun(state, index, {
      calls: nextCalls,
      endSeq: child.startSeq,
      endTime: child.startTime,
    });
  }
  return null;
}

/** 关闭一个 run：按窗口内的调用情况定状态 */
function closeRun(state, index, seq, time, opts = {}) {
  const run = state.runs[index];
  if (!run || run.status !== 'running') return state;
  const calls = run.calls;
  const skillCall = calls.find((call) => call.callId === run.callId) ?? null;
  const skillStatus = run.skillStatus || (skillCall && skillCall.status) || 'running';
  const executed = calls.filter((call) => call.callId !== run.callId);
  const hasError = (call) =>
    Boolean(call.error) ||
    (Array.isArray(call.children) && call.children.some((child) => Boolean(child.error)));
  const anyError = calls.some(hasError);
  // 只有「最后一步就失败」才说明这次运行没成；中途报错被后续重试吸收掉的算 degraded
  // 末步判定只看根调用自己的返回：它报错（或还没返回就带着报错被截断）才算这次运行没成；
  // 程序内部有子调用报错、但自己跑完了的，算「途中有报错」（degraded），不再一刀切判失败。
  const last = executed.length > 0 ? executed[executed.length - 1] : null;
  const lastFailed = last
    ? Boolean(last.error) || (last.status === 'running' && hasError(last))
    : false;
  let status;
  if (opts.forced) status = opts.forced;
  else if (skillStatus === 'running') status = 'interrupted';
  else if (skillStatus === 'failed') status = 'failed';
  else if (lastFailed) status = 'failed';
  else if (anyError) status = 'degraded';
  else if (executed.length > 0) status = 'success';
  else status = 'loaded';
  return replaceRun(state, index, {
    status,
    endSeq: seq,
    endTime: time,
    durationMs: Math.max(0, time - run.startTime),
    closedAt: time,
  });
}

/** 关闭所有打开的 run（本轮结束） */
function closeOpenRuns(state, seq, time) {
  let next = state;
  for (let i = 0; i < next.runs.length; i += 1) {
    if (next.runs[i].status === 'running') next = closeRun(next, i, seq, time);
  }
  return next;
}

/**
 * 直接调用型 run：用户消息里注入了 `<skill_content name="X">`（`/skill` 斜杠命令
 * 或用户明确点名触发），此时没有 `skill` 工具调用事件，技能文本就是 run 的载入物。
 */
function startDirectRun(state, seq, time, text) {
  let next = state;
  const open = lastOpenRun(next);
  if (open >= 0) next = closeRun(next, open, seq, time);

  const nameMatch = SKILL_CONTENT_RE.exec(text);
  const name = nameMatch ? nameMatch[1] : 'unknown-skill';
  const instructions = SKILL_INSTRUCTIONS_RE.exec(text);
  const body = instructions ? instructions[1] : '';
  const doc = body ? parseSkillDoc(body, { skillName: name }) : null;
  const baseDir = (SKILL_BASE_DIR_RE.exec(text) ?? [])[1] || '';

  const run = {
    id: `direct:${seq}`,
    callId: '',
    name,
    mode: 'direct',
    trigger: 'direct',
    source: 'direct',
    turn: 0,
    step: 0,
    startSeq: seq,
    startTime: time,
    endSeq: 0,
    endTime: 0,
    durationMs: 0,
    status: 'running',
    argsText: clip(String(next.lastUser || ''), LIMITS.textChars),
    result: body
      ? { chars: body.length, error: false, excerpt: clip(body, LIMITS.textChars) }
      : null,
    baseDir,
    doc: doc ? { mode: doc.mode, title: doc.title, chars: doc.chars, stages: doc.stages } : null,
    callTotal: 0,
    skillStatus: 'done',
    tokens: { input: 0, output: 0, total: 0 },
    calls: [],
  };
  return pushRun(next, run);
}

/* ---------------- 事件折叠 ---------------- */

/**
 * 折叠单个事件。
 * @param {any} state
 * @param {{ type: string, seq?: number, time?: number, data?: any }} event
 * @returns {any}
 */
export function applyEvent(state, event) {
  if (!event || typeof event.type !== 'string') return state;
  const seq = num(event.seq);
  const time = num(event.time);
  const data = event.data ?? {};

  switch (event.type) {
    case 'user/message': {
      const text = textOf(data.content);
      if (!text) return state;
      if (SKILL_CONTENT_RE.test(text)) return startDirectRun(state, seq, time, text);
      // 普通用户消息：记住最近一条，供直接调用 run 的参数展示。
      // 技能目录 / system-reminder 之类的注入不是用户输入，跳过。
      if (data.role !== 'user' || /<available_skills>|<system-reminder>/i.test(text)) return state;
      const userText = clip(text.replace(/\s+/g, ' ').trim(), LIMITS.textChars);
      if (!userText || userText === state.lastUser) return state;
      return { ...state, lastUser: userText };
    }

    case 'tool/call':
    case 'tool/ptc-dispatch-start': {
      const isPtc = event.type === 'tool/ptc-dispatch-start';
      const callId = isPtc ? String(data.subCallId ?? '') : String(data.callId ?? '');
      const name = String(data.name ?? '');
      const args = data.arguments;
      const argsText = isPtc
        ? clip(JSON.stringify(args ?? {}), LIMITS.textChars)
        : clip(String(args ?? ''), LIMITS.textChars);
      let modelStep =
        data.turn === undefined || data.step === undefined
          ? ''
          : `${num(data.turn)}:${num(data.step)}`;
      if (!modelStep && isPtc) {
        // 主线并发调用（PTC）不带 turn/step，回填父调用的模型步号
        const rootId = String(data.rootCallId ?? data.parentCallId ?? '');
        const openIdx = lastOpenRun(state);
        const rootCall =
          openIdx >= 0
            ? (state.runs[openIdx].calls || []).find((call) => call.callId === rootId)
            : null;
        if (rootCall) modelStep = rootCall.modelStep;
      }

      // PTC 子调用：挂到父调用（run_code 根调用）的 children 上，不单独算一步
      if (isPtc) {
        const parentId = String(data.parentCallId ?? data.rootCallId ?? '');
        const attached = attachSubCall(state, parentId, {
          callId,
          name,
          status: 'running',
          startSeq: seq,
          startTime: time,
          endSeq: 0,
          endTime: 0,
          durationMs: 0,
          argsText,
          resultText: '',
          error: false,
          modelStep,
        });
        if (attached) return attached;
      }

      // 新的 skill 调用：先关掉上一个 run，再开新 run
      if (SKILL_TOOL_RE.test(name)) {
        let next = state;
        const open = lastOpenRun(next);
        if (open >= 0) next = closeRun(next, open, seq, time);
        const parsed = parseArgs(args);
        const run = {
          id: callId,
          callId,
          name: String(parsed.name ?? 'unknown-skill'),
          mode: String(parsed.mode ?? 'inline'),
          trigger: 'tool',
          source: isPtc ? 'ptc' : 'top',
          turn: num(data.turn),
          step: num(data.step),
          startSeq: seq,
          startTime: time,
          endSeq: 0,
          endTime: 0,
          durationMs: 0,
          status: 'running',
          argsText,
          result: null,
          doc: null,
          callTotal: 0,
          skillStatus: 'running',
          tokens: { input: 0, output: 0, total: 0 },
          calls: [
            {
              callId,
              name,
              kind: 'skill',
              status: 'running',
              startSeq: seq,
              startTime: time,
              endSeq: 0,
              endTime: 0,
              durationMs: 0,
              argsText,
              resultText: '',
              error: false,
              modelStep,
            },
          ],
        };
        return pushRun(next, run);
      }

      // 普通调用：并入当前打开的 run（不在任何 skill 窗口内的调用直接忽略）
      return pushCall(state, {
        callId,
        name,
        kind: isPtc ? 'sub' : 'tool',
        status: 'running',
        startSeq: seq,
        startTime: time,
        endSeq: 0,
        endTime: 0,
        durationMs: 0,
        argsText,
        resultText: '',
        error: false,
        modelStep,
      });
    }

    case 'tool/result':
    case 'tool/ptc-dispatch': {
      const isPtc = event.type === 'tool/ptc-dispatch';
      const message = isPtc ? null : data.message ?? {};
      const callId = isPtc
        ? String(data.subCallId ?? '')
        : String(message.source?.callId ?? message.toolCallId ?? '');
      const bodyText = isPtc ? textOf(data.content) : textOf(message.content);
      const isError = Boolean(isPtc ? data.isError : message.isError);
      const hit = findCall(state, callId);
      if (!hit) return state;

      const run = state.runs[hit.runIndex];
      const calls = run.calls.slice();

      // PTC 子调用的返回：只更新父调用 children 里的那一条
      if (hit.childIndex >= 0) {
        const parent = calls[hit.callIndex];
        const children = (parent.children ?? []).slice();
        const child = children[hit.childIndex];
        children[hit.childIndex] = {
          ...child,
          status: isError ? 'failed' : 'done',
          endSeq: seq,
          endTime: time,
          durationMs: Math.max(0, time - child.startTime),
          resultText: clip(bodyText, LIMITS.textChars),
          error: isError,
        };
        calls[hit.callIndex] = { ...parent, children };
        return replaceRun(state, hit.runIndex, {
          calls,
          endSeq: seq,
          endTime: time,
          lastResultTime: time,
        });
      }

      const call = calls[hit.callIndex];
      calls[hit.callIndex] = {
        ...call,
        status: isError ? 'failed' : 'done',
        endSeq: seq,
        endTime: time,
        durationMs: Math.max(0, time - call.startTime),
        resultText: clip(bodyText, LIMITS.textChars),
        error: isError,
      };

      const patch = { calls, endSeq: seq, endTime: time, lastResultTime: time };
      if (run.status === 'running') patch.durationMs = Math.max(0, time - run.startTime);

      // skill 调用自身的返回：解析 SKILL.md，run 继续吸收后续执行
      if (run.callId && call.callId === run.callId) {
        const doc = isError ? null : parseSkillDoc(bodyText, { skillName: run.name });
        patch.result = {
          chars: bodyText.length,
          error: isError,
          excerpt: clip(bodyText, LIMITS.textChars),
        };
        patch.doc = doc ? { mode: doc.mode, title: doc.title, chars: doc.chars, stages: doc.stages } : null;
        patch.skillStatus = isError ? 'failed' : 'done';
        if (isError) patch.status = 'failed';
      }

      return replaceRun(state, hit.runIndex, patch);
    }

    case 'step/end': {
      // 进行中的 run 实时推进结束时间，时间轴才能随执行生长
      const index = lastOpenRun(state);
      if (index < 0) return state;
      return replaceRun(state, index, {
        endSeq: seq,
        endTime: time,
        durationMs: Math.max(0, time - state.runs[index].startTime),
      });
    }

    case 'assistant/message': {
      // 记下本轮最后一次模型回复的时间：run 收尾时用来判断「最后一次工具调用之后
      // 确实交付了回复」（流程末阶段常是「交付最终回复」，它没有工具调用可匹配）。
      const openIndex = lastOpenRun(state);
      let next = openIndex >= 0 ? replaceRun(state, openIndex, { replySeq: seq, replyTime: time }) : state;
      const usage = data.usage;
      if (!usage) return next;
      const input = num(usage.inputTokens);
      const output = num(usage.outputTokens);
      const tok = {
        input: next.tok.input + input,
        output: next.tok.output + output,
        total: next.tok.total + input + output,
      };
      next = { ...next, tok };
      for (let i = 0; i < next.runs.length; i += 1) {
        const run = next.runs[i];
        if (run.status !== 'running') continue;
        const runTok = run.tokens ?? { input: 0, output: 0, total: 0 };
        next = replaceRun(next, i, {
          tokens: {
            input: runTok.input + input,
            output: runTok.output + output,
            total: runTok.total + input + output,
          },
        });
      }
      return next;
    }

    case 'turn/end':
      return closeOpenRuns(state, seq, time);

    default:
      return state;
  }
}

/* ---------------- 视图 ---------------- */

function stageStats(calls) {
  const list = calls.filter((call) => call && call.startTime);
  if (list.length === 0) return { startTime: 0, endTime: 0, durationMs: 0 };
  let start = Number.POSITIVE_INFINITY;
  let end = 0;
  for (const call of list) {
    start = Math.min(start, call.startTime);
    end = Math.max(end, call.endTime || call.startTime + (call.durationMs || 0));
  }
  return {
    startTime: Number.isFinite(start) ? start : 0,
    endTime: end,
    durationMs: Math.max(0, end - (Number.isFinite(start) ? start : end)),
  };
}

/**
 * 生成给前端的视图（纯 JSON，不含内部索引）。
 * @param {any} state
 */
export function buildView(state) {
  const runs = [];
  const all = state.runs;
  for (let i = all.length - 1; i >= 0 && runs.length < LIMITS.viewRuns; i -= 1) {
    const run = all[i];
    const calls = run.calls.slice(-LIMITS.viewCalls);
    const finished = run.status !== 'running';
    // 最后一次工具返回之后还有模型回复 → 流程末阶段的「交付回复」类步骤算跑过了
    const replied = finished && num(run.replyTime) > num(run.lastResultTime);
    const errorCount = run.calls.reduce(
      (sum, call) =>
        sum +
        (call.error ? 1 : 0) +
        (Array.isArray(call.children) ? call.children.filter((child) => child.error).length : 0),
      0,
    );

    // 步骤 = 窗口内的调用（工具型 run 的第 1 步是「载入」；直接调用型没有载入步骤）
    const steps = calls.map((call, index) => {
      const children = Array.isArray(call.children) ? call.children : [];
      return {
        id: call.callId,
        idx: index + 1,
        name: call.name,
        // PTC 步骤的显示名：用第一个子调用（run_code 本身没有辨识度）
        label: children.length
          ? (children[0].name || call.name) + (children.length > 1 ? ' ×' + children.length : '')
          : call.name,
        kind: call.kind,
        status: call.status,
        startTime: call.startTime,
        endTime: call.endTime,
        durationMs: call.durationMs,
        argsText: call.argsText,
        resultText: call.resultText,
        error: call.error,
        modelStep: call.modelStep,
        childCount: children.length,
        children: children.slice(-LIMITS.viewChildren).map((child) => ({
          id: child.callId,
          name: child.name,
          status: child.status,
          startTime: child.startTime,
          durationMs: child.durationMs,
          argsText: child.argsText,
          resultText: child.resultText,
          error: child.error,
        })),
      };
    });

    // 阶段映射：流程型文档用非 skill 调用的文本匹配
    let stages = [];
    if (run.doc) {
      const matchCalls = calls
        .filter((call) => call.kind !== 'skill')
        .map((call) => ({
          callId: call.callId,
          text: [
            call.name,
            call.argsText,
            call.resultText,
            ...(call.children ?? []).map((child) => `${child.name} ${child.argsText} ${child.resultText}`),
          ].join(' '),
        }));
      stages = mapStages(matchCalls, run.doc, { finished, replied }).map((stage) => {
        const evidence = new Set(stage.evidence || []);
        const hitCalls = calls.filter((call) => evidence.has(call.callId));
        const stats = stageStats(hitCalls);
        return {
          ...stage,
          startTime: stats.startTime,
          endTime: stats.endTime,
          durationMs: stats.durationMs,
          callIds: [...evidence],
        };
      });
    }

    runs.push({
      id: run.id,
      callTotal: run.callTotal ?? calls.length,
      callId: run.callId,
      name: run.name,
      mode: run.mode,
      trigger: run.trigger || 'tool',
      source: run.source,
      turn: run.turn,
      step: run.step,
      status: run.status,
      errorCount,
      startTime: run.startTime,
      endTime: run.endTime,
      durationMs: run.durationMs,
      argsText: run.argsText,
      result: run.result,
      tokens: run.tokens,
      doc: run.doc,
      stages,
      steps,
    });
  }

  const count = (status) => state.runs.filter((run) => run.status === status).length;
  const counters = {
    runs: state.runs.length,
    direct: state.runs.filter((run) => run.trigger === 'direct').length,
    running: count('running'),
    success: count('success'),
    loaded: count('loaded'),
    degraded: count('degraded'),
    failed: count('failed'),
    interrupted: count('interrupted'),
    attention: count('failed') + count('interrupted') + count('degraded'),
    calls: state.runs.reduce((sum, run) => sum + run.calls.length, 0),
    tokens: state.tok,
  };

  return { v: 7, counters, runs };
}
