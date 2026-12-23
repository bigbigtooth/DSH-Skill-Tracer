/**
 * 主机端会话投影定义：`skillTracer`。
 *
 * 注册后，前端通过 `useProjection('skillTracer')` 拿到 `wire.view` 的结果。
 * 状态完全由会话事件推导，可重放、可落盘（投影缓存），因此页面切走再回来
 * 也能立即恢复。
 */

import { applyEvent, buildView, createState } from './model.js';

/** 透传校验器：不依赖 zod；状态与视图的结构由 src/model.js 的纯函数和单测保证（见 docs/DECISIONS.md D001）。 */
const passthrough = {
  parse(value) {
    return value;
  },
  safeParse(value) {
    return { success: true, data: value };
  },
};

export const SKILL_TRACER_KEY = 'skillTracer';

const STATE_VERSION = 9;

function isCurrent(state) {
  return Boolean(state && typeof state === 'object' && state.v === STATE_VERSION);
}

export const skillTracerProjection = {
  key: SKILL_TRACER_KEY,
  stateVersion: STATE_VERSION,
  stateSchema: passthrough,
  /** 从空状态开始重放（历史事件会全部喂给 apply）。 */
  init() {
    return createState();
  },
  /** 无关事件必须返回同一引用，避免无谓的变更广播。 */
  apply(state, event) {
    const base = isCurrent(state) ? state : createState();
    return applyEvent(base, event);
  },
  wire: {
    viewSchema: passthrough,
    view(state) {
      return buildView(isCurrent(state) ? state : createState());
    },
    // 不进入会话列表 summary：这份数据只服务于本会话的标签页。
    summary: false,
  },
};
