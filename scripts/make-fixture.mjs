#!/usr/bin/env node
/**
 * 生成预览夹具：把真实会话 + 合成场景折叠成前端视图，写到 preview/。
 *
 *   node scripts/make-fixture.mjs              # 最近一个会话 → preview/fixture-real.json
 *   node scripts/make-fixture.mjs <sessionId>  # 指定会话（前缀匹配）
 *   node scripts/make-fixture.mjs --file <path.jsonl.zstd> # 直接给日志文件
 *   node scripts/make-fixture.mjs --v2-only    # 只生成合成场景
 */

import fs from 'node:fs';
import path from 'node:path';

import { findLogs, readEvents, SESSIONS_ROOT, viewOf } from './lib/session-logs.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const PREVIEW = path.join(ROOT, 'preview');

/* ---------------- 合成场景 ---------------- */

const SKILL_MD = [
  '<skill_content name="video-studio">',
  '<skill_resources>',
  'Base directory for this skill: /tmp/video-studio',
  '</skill_resources>',
  '# Video Studio',
  '',
  '## 1. 准备素材',
  '下载或读取原始素材。',
  '',
  '## 2. 渲染视频',
  '用 ffmpeg 渲染，输出 mp4。',
  '',
  '## 3. 校对与交付',
  '逐帧校对并写出报告。',
  '</skill_content>',
].join('\n');

function synthEvents() {
  const events = [];
  let seq = 0;
  let time = Date.now() - 240_000;
  const push = (type, data) => {
    seq += 1;
    time += 900 + (seq % 7) * 260;
    events.push({ type, seq, time, data });
    return time;
  };
  const tool = (callId, turn, step, name, args, result, ms, isError = false) => {
    push('tool/call', { turn, step, callId, name, arguments: JSON.stringify(args) });
    const t0 = time;
    time += ms;
    push('tool/result', {
      turn,
      step,
      message: {
        role: 'tool',
        source: { kind: 'tool', callId },
        toolCallId: callId,
        content: [{ type: 'text', text: result }],
        isError,
      },
    });
    return { callId, t0, t1: time };
  };

  push('user/message', { text: '做一条 15 秒的宣传片' });
  push('step/start', { turn: 1, step: 1 });
  tool('c1', 1, 1, 'skill', { name: 'video-studio' }, SKILL_MD, 21);
  push('step/end', { turn: 1, step: 1 });

  push('step/start', { turn: 1, step: 2 });
  tool('c2', 1, 2, 'read_file', { path: 'assets/brief.md' }, '15 秒竖版，主色 #e8863c', 12);
  tool('c3', 1, 2, 'bash', { command: 'yt-dlp -o raw.mp4 https://example.com/a' }, '下载完成 raw.mp4 8.4MB', 4200);
  push('step/end', { turn: 1, step: 2 });

  push('step/start', { turn: 1, step: 3 });
  tool('c4', 1, 3, 'bash', { command: 'ffmpeg -i raw.mp4 -vf scale=1080:1920 out.mp4' }, '渲染完成 out.mp4', 12_800);
  push('step/end', { turn: 1, step: 3 });

  push('step/start', { turn: 1, step: 4 });
  tool('c5', 1, 4, 'read_image', { file_path: 'frames/f001.png' }, '（图片）', 42);
  tool('c6', 1, 4, 'bash', { command: 'ffprobe -v error -show_format out.mp4' }, 'duration=15.0', 260);
  tool('c7', 1, 4, 'bash', { command: 'ls -la out.mp4 missing.mp4' }, 'ls: missing.mp4: No such file', 90, true);
  tool('c8', 1, 4, 'write_file', { path: 'artifacts/report.md', content: '校对通过' }, '已写入 artifacts/report.md', 34);
  push('step/end', { turn: 1, step: 4 });

  push('assistant/message', {
    turn: 1,
    step: 4,
    usage: { inputTokens: 41000, outputTokens: 2600 },
  });
  push('turn/end', { turn: 1, reason: { kind: 'completed' } });

  // 第二个 run：只载入了技能，随后被中断
  push('step/start', { turn: 2, step: 1 });
  tool('c9', 2, 1, 'skill', { name: 'dsh-doc' }, [
    '<skill_content name="dsh-doc">',
    '# DSH 文档',
    '## 快速开始',
    '...',
    '## 插件生命周期',
    '...',
    '</skill_content>',
  ].join('\n'), 18);
  push('step/end', { turn: 2, step: 1 });
  push('turn/end', { turn: 2, reason: { kind: 'interrupted' } });

  // 第三个 run：最后一步真的报错 → failed（红框浮窗回归用，D012 口径）
  push('step/start', { turn: 3, step: 1 });
  tool('c12', 3, 1, 'skill', { name: 'video-studio' }, SKILL_MD, 19);
  push('step/end', { turn: 3, step: 1 });
  push('step/start', { turn: 3, step: 2 });
  tool('c13', 3, 2, 'bash', { command: 'ffmpeg -i raw.mp4 -vf scale=1080:1920 out.mp4' }, '渲染完成 out.mp4', 9_400);
  push('step/end', { turn: 3, step: 2 });
  push('step/start', { turn: 3, step: 3 });
  tool('c14', 3, 3, 'bash', { command: 'ffprobe -v error -show_format out.mp4' }, 'duration=15.0', 240);
  tool('c15', 3, 3, 'bash', { command: 'ffmpeg -i out.mp4 -c copy final.mp4' }, 'ffmpeg: out.mp4: No such file or directory', 120, true);
  push('step/end', { turn: 3, step: 3 });
  push('turn/end', { turn: 3, reason: { kind: 'completed' } });

  // 第四个 run：仍在执行
  push('step/start', { turn: 4, step: 1 });
  tool('c10', 4, 1, 'skill', { name: 'video-studio' }, SKILL_MD, 16);
  push('step/end', { turn: 4, step: 1 });
  push('step/start', { turn: 4, step: 2 });
  tool('c11', 4, 2, 'bash', { command: 'ffmpeg -i raw.mp4 -filter_complex overlay' }, 'still running', 30_000);
  return events;
}

/* ---------------- 主流程 ---------------- */

function main() {
  fs.mkdirSync(PREVIEW, { recursive: true });
  const args = process.argv.slice(2);

  if (!args.includes('--v2-only')) {
    const logs = findLogs(SESSIONS_ROOT);
    const fileIdx = args.indexOf('--file');
    const direct = fileIdx >= 0 ? path.resolve(args[fileIdx + 1] || '') : '';
    const wanted = args.find((a, i) => !a.startsWith('--') && (fileIdx < 0 || i !== fileIdx + 1));
    const file = direct || (wanted ? logs.find((f) => path.basename(path.dirname(f)).startsWith(wanted)) : logs[0]);
    if (!file) throw new Error(`找不到会话 ${wanted || direct}`);
    if (!fs.existsSync(file)) throw new Error(`日志不存在：${file}`);
    const view = viewOf(readEvents(file));
    fs.writeFileSync(path.join(PREVIEW, 'fixture-real.json'), `${JSON.stringify(view)}\n`);
    console.log(`fixture-real.json ← ${path.basename(path.dirname(file))} (${view.runs.length} runs)`);
  }

  const synth = viewOf(synthEvents());
  const busy = synth.runs.find((run) => run.status === 'failed') || synth.runs[0];
  const degraded = synth.runs.find((run) => run.status === 'degraded');
  const loaded = synth.runs.find((run) => run.status === 'loaded');
  const running = synth.runs.find((run) => run.status === 'running');
  const payload = {
    v2: {
      v: 7,
      counters: synth.counters,
      runs: [running, busy, degraded, loaded].filter(Boolean),
    },
    busy: { v: 7, counters: synth.counters, runs: [busy] },
    degraded: { v: 7, counters: synth.counters, runs: [degraded].filter(Boolean) },
    loaded: { v: 7, counters: synth.counters, runs: [loaded].filter(Boolean) },
  };
  fs.writeFileSync(path.join(PREVIEW, 'fixture-v2.json'), `${JSON.stringify(payload)}\n`);
  console.log(
    `fixture-v2.json ← busy=${busy && busy.status}/${busy && busy.steps.length} degraded=${degraded && degraded.status} loaded=${loaded && loaded.status} running=${running && running.status}`,
  );
}

main();
