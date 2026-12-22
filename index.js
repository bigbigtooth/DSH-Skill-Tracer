/**
 * Skill Tracer — Host 半。
 *
 * 职责：注册一个会话投影 `skillTracer`，把会话日志里每一次 skill 运行
 * 折成「运行 / 阶段 / 步骤 / 调用」四级模型，经 wire.view 送到客户端。
 *
 * 设计约束（见 docs/PLAN.md）：
 * - 只消费已有会话事件，绝不 append 新事件；
 * - apply() 忽略事件时必须返回同一引用；
 * - 详情文本原样保留（10 行限高只是界面收纳），只设 100 万字符硬上限。
 */

import { skillTracerProjection } from './src/projection.js';

export const name = '@local/dsh-skill-tracer';

/** 只声明用到的服务：投影注册表。 */
export const inject = ['sessionProjections'];

export async function apply(ctx) {
  await ctx.sessionProjections.register(skillTracerProjection);
}
