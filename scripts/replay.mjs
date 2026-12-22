#!/usr/bin/env node
/**
 * 离线回放：把会话日志按真实事件序列喂给投影，验证数据层而不依赖 GUI。
 *
 *   node scripts/replay.mjs                     # 最近一个会话
 *   node scripts/replay.mjs <sessionId>         # 指定会话
 *   node scripts/replay.mjs --file <path.jsonl> # 直接给日志文件
 *   node scripts/replay.mjs <sessionId> --json  # 输出完整视图 JSON
 */

import path from 'node:path';

import { skillTracerProjection } from '../src/projection.js';
import { SESSIONS_ROOT, findLogs, readEvents } from './lib/session-logs.mjs';

function resolveLog() {
  const args = process.argv.slice(2);
  const fileFlag = args.indexOf('--file');
  if (fileFlag >= 0) {
    const file = args[fileFlag + 1];
    if (!file) throw new Error('--file 需要一个路径');
    return { file: path.resolve(file), sessionId: path.basename(path.dirname(path.resolve(file))) };
  }
  const positional = args.find((a) => !a.startsWith('--'));
  const logs = findLogs(SESSIONS_ROOT);
  if (logs.length === 0) throw new Error(`没有在 ${SESSIONS_ROOT} 找到会话日志`);
  if (!positional) {
    const file = logs[0];
    // 目录结构：sessions/<workspace>/<sessionId>/session.vN.jsonl.zstd
    return { file, sessionId: path.basename(path.dirname(file)) };
  }
  const hit = logs.find((f) => path.basename(path.dirname(f)) === positional);
  if (!hit) throw new Error(`找不到会话 ${positional}`);
  return { file: hit, sessionId: positional };
}

function fmtMs(ms) {
  if (!ms) return '-';
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60_000) return `${(ms / 1000).toFixed(1)}s`;
  return `${Math.floor(ms / 60_000)}m${Math.round((ms % 60_000) / 1000)}s`;
}

function main() {
  const { file, sessionId } = resolveLog();
  const events = readEvents(file);
  const def = skillTracerProjection;
  let state = def.init();
  let unchanged = 0;
  for (const event of events) {
    const next = def.apply(state, event);
    if (next === state) unchanged += 1;
    state = next;
  }
  const view = def.wire.view(state);
  const asJson = process.argv.includes('--json');

  if (asJson) {
    process.stdout.write(`${JSON.stringify({ sessionId, file, view }, null, 2)}\n`);
    return;
  }

  console.log(`session : ${sessionId}`);
  console.log(`log     : ${file}`);
  console.log(`events  : ${events.length}（无关事件 ${unchanged}）`);
  console.log(`counters: ${JSON.stringify(view.counters)}`);
  console.log(`runs    : ${view.runs.length}`);
  for (const run of view.runs) {
    const doc = run.doc ? `${run.doc.mode}/${run.doc.stages.length} 阶段` : '无文档';
    const stages = run.stages
      .map((s) => `${s.status === 'done' ? '✔' : s.status === 'in_progress' ? '…' : '·'}${s.title}`)
      .join(' ');
    const tokens = run.tokens && run.tokens.total ? ` tok=${run.tokens.total}` : '';
    console.log(
      `\n- ${run.name} [${run.status}] ${fmtMs(run.durationMs)} 步骤=${run.steps.length}${tokens} ${doc} (${run.source}/${run.mode})`,
    );
    if (stages) console.log(`  阶段: ${stages}`);
    for (const step of run.steps) {
      console.log(`  ${String(step.idx).padStart(2, '0')} ${step.kind}/${step.name} [${step.status}] ${fmtMs(step.durationMs)} @${step.modelStep}`);
    }
  }
  const bytes = Buffer.byteLength(JSON.stringify(view));
  console.log(`\nview 体积: ${(bytes / 1024).toFixed(1)} KB`);
}

main();
