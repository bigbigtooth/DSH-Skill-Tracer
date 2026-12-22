/**
 * DSH 会话日志的读取工具：scripts/replay.mjs 与 scripts/make-fixture.mjs 共用。
 *
 * 日志位置：~/.dsh/sessions/<workspace>/<sessionId>/session.vN.jsonl(.zstd)
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';

import { skillTracerProjection } from '../../src/projection.js';

export const SESSIONS_ROOT = path.join(os.homedir(), '.dsh', 'sessions');

const ZSTD_MAGIC = Buffer.from([0x28, 0xb5, 0x2f, 0xfd]);
const LOG_FILE_RE = /session\.v\d+\.jsonl(\.zstd)?$/;

/**
 * 递归扫描会话日志目录，按修改时间从新到旧返回日志文件的绝对路径。
 * @param {string} [root] 默认 ~/.dsh/sessions
 * @returns {string[]}
 */
export function findLogs(root = SESSIONS_ROOT) {
  const out = [];
  const walk = (dir) => {
    let entries = [];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (LOG_FILE_RE.test(entry.name)) out.push(full);
    }
  };
  walk(root);
  return out.sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
}

/**
 * 读取一个会话日志（透明解压 zstd），按行解析为事件数组。
 * 跳过空行和解析失败的残行，不让一条坏记录拖垮整次回放。
 * @param {string} file
 * @returns {any[]}
 */
export function readEvents(file) {
  let buf = fs.readFileSync(file);
  if (ZSTD_MAGIC.compare(buf, 0, 4, 0, 4) === 0 || file.endsWith('.zstd')) {
    buf = zlib.zstdDecompressSync(buf);
  }
  return buf
    .toString('utf8')
    .split('\n')
    .filter((line) => line.trim())
    .flatMap((line) => {
      try {
        return [JSON.parse(line)];
      } catch {
        return [];
      }
    });
}

/**
 * 按真实事件顺序重放投影，返回最终 wire view（与客户端 useProjection 拿到的同形）。
 * @param {any[]} events
 * @returns {any}
 */
export function viewOf(events) {
  const def = skillTracerProjection;
  let state = def.init();
  for (const event of events) state = def.apply(state, event);
  return def.wire.view(state);
}
