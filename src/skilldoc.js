/**
 * SKILL.md 解析：把 skill 工具结果里的 SKILL.md 正文拆成「阶段」（stages）。
 *
 * 纯函数、零依赖、可在主机端与测试中复用。所有函数都只做文本处理，
 * 不做任何 I/O，也不依赖 DSH 运行时。
 *
 * v0.1 策略（见 docs/DECISIONS.md / docs/PLAN.md）：
 * - 优先 H2 作为阶段边界；代码块内的 `##` 一律忽略。
 * - 去掉标题前缀编号（`1.`、`一、`、`Step 2:`、`第 1 步`）。
 * - 判定文档是「流程型」（flow）还是「大纲型」（outline）：
 *   有编号标题 或 有流程关键词 → flow；否则 outline。
 * - flow 模式下，`Reference`/`Resources`/`附录` 一类章节标记为 role=reference，
 *   默认不计入流程节点。
 *
 * v0.4 策略（见 DECISIONS D014 / D015）：
 * - 真正的步骤常常写在 H3 里（`### Step 1 — \`auto\`：…`），H2 只是契约/预算/
 *   纪律/命令参考这类说明性章节。只要有 ≥2 个「步骤式 H3」（`Step N` /
 *   `Phase N` / `第 N 步`），就改用这些 H3 作为 role=step 阶段（mode=flow），
 *   其余章节一律降为 role=reference；没有步骤式 H3 时保持 v0.1 的 H2 行为。
 * - 阶段匹配新增「强锚点」：命令对（`pipeline.mjs auto`，W_PAIR = 20 分 —— 一次
 *   调用真的跑了那条命令，就等于该阶段跑过）、标题里的反引号/路径标识符
 *   （`auto` / `shots.json`，W_HEADING = 6 分，合计封顶 CAP_HEADING = 12）、正文里的
 *   路径型标识符（W_BODY = 2 分，合计封顶 CAP_BODY = 6；正文只收路径/文件名，
 *   `run_code` / `next` 这类裸标识符没有归属能力）。跨阶段重复出现的正文锚点只保留
 *   在标题也提到它的阶段，出现阶段数过半的词直接丢弃 —— 泛词（video / shots /
 *   ship / bash）不该决定归属。
 * - 映射由顺序贪心改为单调 DP 对齐（只有 score ≥ 2 的格子能当锚点），未命中的阶段
 *   按相邻锚点之间的空档顺序均分；整轮一个锚点都没有时不做推断（全部 skipped）。
 * - 打分与映射都做「调用侧去噪」：同一条调用文本里出现在半数以上调用中的 token
 *   进 noise 集合，不计分。
 * - 收尾回复也算证据：run 结束后若又有 assistant 回复，最后一个阶段记
 *   `status: 'done', confidence: 'reply'`。
 */

const RE_FENCE = /^(\s*)(```|~~~)/;
const RE_H2 = /^##\s+(.+?)\s*#*\s*$/;
const RE_H1 = /^#\s+(.+?)\s*#*\s*$/;
const RE_H3 = /^###\s+(.+?)\s*#*\s*$/;

/** 标题前缀编号 */
const NUMBER_PATTERNS = [
  /^\d{1,2}\s*[.、)]\s*/, // 1. / 1、 / 1)
  /^第\s*[一二三四五六七八九十百零〇\d]{1,4}\s*[步章节部分]\s*[:：.、]?\s*/, // 第 1 步：
  /^[一二三四五六七八九十]{1,3}\s*[、.．]\s*/, // 一、
  /^[（(]\s*[一二三四五六七八九十\d]{1,3}\s*[）)]\s*/, // （一）
  /^step\s*\d{1,2}\s*[:：.、\-—–]?\s*/i, // Step 2: / Step 0 —
  /^phase\s*\d{1,2}\s*[:：.、\-—–]?\s*/i,
  /^stage\s*\d{1,2}\s*[:：.、\-—–]?\s*/i, // Stage 2: / Stage 2 —
  /^(?:步骤|阶段)\s*\d{1,2}\s*[:：.、\-—–]?\s*/, // 步骤 1：/ 阶段 2
];

/** 步骤式标题（强形式；调用前先经 headingCore 去掉 emoji / 粗体装饰） */
const STEP_HEADING_RE =
  /^(?:step|phase|stage|步骤|阶段)\s*\d{1,2}\b|^第\s*[一二三四五六七八九十百零〇\d]{1,4}\s*(?:步|阶段)/i;

/** 过程容器 H2：这些章节下的编号 H3 / 顶层有序列表才是步骤 */
const PROCEDURE_TITLE_RE =
  /\b(?:workflow|process|procedure|steps?|pipeline|checklist|playbook|runbook|methodology)\b|工作流|流程|步骤|执行顺序|阶段/i;

/** 流程关键词（命中 ≥2 个标题即视为流程型文档） */
const FLOW_KEYWORDS =
  /步骤|流程|阶段|工作流|执行顺序|按序|依次|step|workflow|procedure|process|pipeline|phase|stage/i;

/** 非流程章节（参考/附录），流程模式下不计入节点 */
const REFERENCE_TITLES =
  /^(references?|resources?|related|see also|appendix|附录|参考|参考资料|相关|更多|延伸阅读|notes?|示例|examples?)\b/i;

/** 关键词停用词：命中了也说明不了阶段归属的泛词 */
const KEYWORD_STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'when', 'then', 'than',
  'them', 'they', 'their', 'there', 'these', 'those', 'your', 'you', 'its', 'are', 'was',
  'were', 'have', 'has', 'had', 'will', 'would', 'can', 'could', 'should', 'must', 'may',
  'not', 'but', 'any', 'all', 'each', 'which', 'what', 'who', 'how', 'why', 'where', 'also',
  'use', 'used', 'using', 'per', 'via', 'one', 'two', 'get', 'set', 'run', 'node', 'bash',
  'json', 'true', 'false', 'null', 'const', 'await', 'tools', 'code', 'file', 'path', 'out',
  'new', 'old', 'now', 'only', 'just', 'more', 'most', 'some', 'such', 'too', 'very', 'stdin',
  'stdout', 'stderr', 'text', 'name', 'type', 'data', 'info', 'list', 'read', 'write',
]);

/** 反引号标识符：`auto` / `shots.json` / `{baseDir}/references/taxonomy.md` */
const RE_BACKTICK = /`([^`\n]{1,80})`/g;
/** 命令对：`pipeline.mjs auto` / `video-shots.mjs recut` */
const RE_CMD_PAIR = /([A-Za-z0-9_.-]+\.(?:mjs|cjs|js|ts|py|sh))\s+([a-z][a-z0-9_-]{1,20})\b/g;
/** 路径型标识符：`sheets/sheet-a01.jpg` / `{baseDir}/references/taxonomy.md` */
const RE_PATH =
  /(?:\{[A-Za-z0-9_]+\}\/|\.{0,2}\/)?[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)+\.[A-Za-z0-9]{1,6}/g;

/** 锚点权重 */
const W_PAIR = 20;
const W_HEADING = 6;
const W_BODY = 2;
const CAP_HEADING = 12;
const CAP_BODY = 6;

/** 正文锚点只收路径 / 文件名：`next`、`run_code` 这类裸标识符没有归属能力 */
function isPathLike(token) {
  return token.includes('/') || /\.[a-z0-9]{1,5}$/.test(token);
}

/** 归一化锚点标识符：去掉 {baseDir}/ 之类前缀，丢掉模板占位与多词 token */
function normalizeAnchorToken(raw) {
  let t = String(raw ?? '').trim().toLowerCase();
  if (!t) return '';
  t = t.replace(/^\$?\{[a-z0-9_]+\}\//, '');
  if (/[<>{}()[\]]/.test(t)) return ''; // <outDir>/.auto.json、failed[].issues 这类模板/输出片段
  if (/\s/.test(t)) return ''; // 多词交给命令对处理
  if (t.startsWith('-')) return ''; // 命令行选项
  t = t.replace(/^\.{0,2}\//, '');
  if (t.length < 3) return '';
  return t;
}

/**
 * 提取阶段的强锚点（带权重）：
 * - 命令对 `<脚本>.<ext> <子命令>`（标题与正文都算，权重最高）
 * - 标题里的反引号标识符 / 路径（阶段身份）
 * - 正文里的反引号标识符 / 路径（辅助证据，合计封顶）
 * @param {string} heading 原始标题（保留反引号）
 * @param {string} body 章节正文
 * @returns {Array<{ token: string, weight: number, src: 'pair'|'heading'|'body' }>}
 */
export function extractAnchors(heading, body) {
  const pairs = new Set();
  const headingTokens = new Set();
  const bodyTokens = new Set();
  const addPairs = (text) => {
    for (const m of String(text ?? '').matchAll(RE_CMD_PAIR)) {
      const pair = `${m[1]} ${m[2]}`.toLowerCase();
      if (!/[<>{}]/.test(pair)) pairs.add(pair);
    }
  };
  const addTokens = (text, into, pathOnly) => {
    const src = String(text ?? '');
    for (const m of src.matchAll(RE_BACKTICK)) {
      const token = normalizeAnchorToken(m[1]);
      if (token && (!pathOnly || isPathLike(token))) into.add(token);
    }
    for (const m of src.matchAll(RE_PATH)) {
      const token = normalizeAnchorToken(m[0]);
      if (token && (!pathOnly || isPathLike(token))) into.add(token);
    }
  };
  const h = String(heading ?? '');
  const b = String(body ?? '');
  addPairs(h);
  addPairs(b);
  addTokens(h, headingTokens, false);
  addTokens(b, bodyTokens, true);
  for (const token of pairs) {
    headingTokens.delete(token);
    bodyTokens.delete(token);
  }
  const out = [];
  for (const token of pairs) out.push({ token, weight: W_PAIR, src: 'pair' });
  let budget = CAP_HEADING;
  for (const token of headingTokens) {
    if (budget < W_HEADING) break;
    budget -= W_HEADING;
    out.push({ token, weight: W_HEADING, src: 'heading' });
  }
  budget = CAP_BODY;
  for (const token of bodyTokens) {
    if (budget < W_BODY) break;
    budget -= W_BODY;
    out.push({ token, weight: W_BODY, src: 'body' });
  }
  return out;
}

/**
 * 从 skill 工具结果文本中剥掉 `<skill_content>` / `<skill_resources>` 包装。
 * @param {string} text
 * @returns {string}
 */
export function stripSkillWrapper(text) {
  let out = String(text ?? '');
  const closeIdx = out.indexOf('</skill_resources>');
  if (closeIdx >= 0) out = out.slice(closeIdx + '</skill_resources>'.length);
  else if (out.includes('<skill_content')) {
    const openEnd = out.indexOf('>', out.indexOf('<skill_content'));
    if (openEnd >= 0) out = out.slice(openEnd + 1);
  }
  const endTag = out.indexOf('</skill_content>');
  if (endTag >= 0) out = out.slice(0, endTag);
  return out.replace(/^\s+/, '');
}

/**
 * 清理标题：去编号、去尾部冒号、压缩空白。
 * 顺带去掉 `⛔ …` 之类的行内告警尾巴与反引号，节点标题才短得下。
 * @param {string} raw
 * @returns {{ title: string, numbered: boolean }}
 */
/** 去掉标题装饰：** 粗体、emoji / 符号前缀、反引号 —— 露出真正的标题文本 */
export function headingCore(raw) {
  let s = String(raw ?? '').trim();
  for (let guard = 0; guard < 3; guard += 1) {
    const before = s;
    s = s.replace(/^(?:\*\*|__|[*`_]+)/, '').trim();
    s = s
      .replace(/^(?:[\p{Extended_Pictographic}\uFE0F\u200D\u2600-\u27BF\u2B00-\u2BFF]|[\-–—:：]|\s)+/u, '')
      .trim();
    s = s.replace(/[*`_]+$/, '').trim();
    if (s === before) break;
  }
  return s;
}

export function cleanHeading(raw) {
  let title = headingCore(raw);
  let numbered = false;
  for (let guard = 0; guard < 4; guard += 1) {
    let hit = false;
    for (const re of NUMBER_PATTERNS) {
      if (re.test(title)) {
        title = title.replace(re, '').trim();
        numbered = true;
        hit = true;
        break;
      }
    }
    if (!hit) break;
  }
  title = title.replace(/\s*[⛔❌⚠️🚫].*$/, '').trim();
  title = title.replace(/`/g, '');
  title = title.replace(/^[\-—–·•]\s*/, '').trim();
  title = title.replace(/[:：]\s*$/, '').trim();
  title = title.replace(/\s+/g, ' ');
  return { title, numbered };
}

/**
 * 提取用于匹配的关键词：标题 + 章节首行的实词片段。
 * @param {string} title
 * @param {string} body
 * @returns {string[]}
 */
export function extractKeywords(title, body) {
  const words = new Set();
  const push = (s) => {
    const t = String(s ?? '').trim().toLowerCase();
    if (t.length >= 2) words.add(t);
  };
  // 标题按常见分隔符切
  for (const part of title.split(/[\s,，、/|·—–\-()（）[\]【】:：]+/)) push(part);
  // 中文标题整体也作为一个关键词（≥3 字）
  if (/^[\u4e00-\u9fa5]{2,}$/.test(title)) push(title);
  // 章节首行提取工具名等英文标识符 / 中文四字以上短语
  const firstLine = body.split('\n').find((l) => l.trim() && !l.trim().startsWith('>')) ?? '';
  for (const m of firstLine.matchAll(/[A-Za-z][A-Za-z0-9_-]{2,}/g)) push(m[0]);
  for (const m of firstLine.matchAll(/[\u4e00-\u9fa5]{2,6}/g)) push(m[0]);
  return [...words].slice(0, 24);
}

/** 行内阶段声明（`… 共 11 个阶段（P1–P11）：获取素材 → 探测 → … → 最终验证`） */
const RE_PIPELINE_ARROW = /\s*(?:→|⇒|➔|➜|—>|->)\s*/;
const RE_PIPELINE_COUNT = /(\d{1,2})\s*(?:个|步)?\s*(?:阶段|步骤|steps?|stages?|phases?)/i;
const RE_PIPELINE_CODE_RANGE =
  /[（(]?\s*([A-Za-z]{1,3})\s*(\d{1,2})\s*[–—\-~～至到]\s*(?:[A-Za-z]{1,3}\s*)?(\d{1,2})\s*[）)]?/;

function cleanPipelineName(raw) {
  let s = String(raw ?? '').trim().replace(/^[-–—*·•]\s*/, '');
  s = s.replace(/^(?:[A-Za-z]{1,3}\s*\d{1,2}\s*[)）.、:：\-—–]?\s*)/, '');
  s = s.replace(/^\d{1,2}\s*[.、)）:：]\s*/, '');
  s = s.replace(/[。；;]\s*$/, '');
  return cleanHeading(s).title;
}

/**
 * 识别文档开头的「行内阶段声明」：一句话里用箭头列完了整条流水线。
 * 只有「N 个阶段/steps」的数字与箭头清单的条数严丝合缝时才认。
 * @param {string} text 第一个标题之前的正文
 * @returns {{ names: string[], codes: string[] | null } | null}
 */
export function parseInlinePipeline(text) {
  for (const rawLine of String(text ?? '').split('\n')) {
    const line = rawLine.trim();
    if (!line || !RE_PIPELINE_ARROW.test(line)) continue;
    const countMatch = RE_PIPELINE_COUNT.exec(line);
    if (!countMatch) continue;
    const count = Number(countMatch[1]);
    if (count < 2 || count > 50) continue;
    const afterCount = countMatch.index + countMatch[0].length;
    const colonAt = [line.indexOf('：', afterCount), line.indexOf(':', afterCount)]
      .filter((i) => i >= 0)
      .sort((a, b) => a - b)[0];
    if (colonAt === undefined) continue;
    const between = line.slice(afterCount, colonAt);
    let rest = line.slice(colonAt + 1);
    const stop = rest.search(/(?:。|；|;|\.\s)/);
    if (stop >= 0) rest = rest.slice(0, stop);
    const rawItems = rest.split(RE_PIPELINE_ARROW).map((s) => s.trim()).filter(Boolean);
    if (rawItems.length !== count) continue;
    const names = rawItems.map(cleanPipelineName);
    if (names.some((n) => !n || n.length > 60)) continue;

    let codes = null;
    const range = RE_PIPELINE_CODE_RANGE.exec(between);
    if (range) {
      const start = Number(range[2]);
      const end = Number(range[3]);
      if (end - start + 1 === count) {
        codes = Array.from({ length: count }, (_, i) => `${range[1].toUpperCase()}${start + i}`);
      }
    }
    if (!codes) {
      const itemCodes = rawItems.map((s) => {
        const m = /^([A-Za-z]{1,3}\s*\d{1,2})\b/.exec(s);
        return m ? m[1].replace(/\s+/g, '').toUpperCase() : '';
      });
      if (itemCodes.every(Boolean)) codes = itemCodes;
    }
    return { names, codes };
  }
  return null;
}

/** 从 H2 正文的顶层有序列表里切出从 1 开始连号的条目（代码块内的数字不算） */
function parseOrderedList(lines) {
  const items = [];
  let cur = null;
  let inFence = false;
  let fenceMarker = '';
  for (const line of lines ?? []) {
    const fence = RE_FENCE.exec(line);
    if (fence) {
      if (!inFence) {
        inFence = true;
        fenceMarker = fence[2];
      } else if (fence[2] === fenceMarker) {
        inFence = false;
      }
      continue;
    }
    if (inFence) continue;
    const m = /^(\d{1,2})[.)]\s+(.+)$/.exec(line);
    if (m) {
      cur = { num: Number(m[1]), lines: [m[2].trim()] };
      items.push(cur);
    } else if (cur && line.trim()) {
      cur.lines.push(line.trim());
    }
  }
  let best = [];
  let run = [];
  for (const item of items) {
    const expected = run.length ? run[run.length - 1].num + 1 : 1;
    if (item.num === expected) run.push(item);
    else if (item.num === 1) run = [item];
    else run = [];
    if (run.length > best.length) best = run.slice();
  }
  return best;
}

/** 列表条目的展示标题：粗体领头优先，否则取首句，限 60 字 */
function orderedItemTitle(firstLine) {
  const raw = String(firstLine ?? '').trim();
  const bold = /^\*\*(.+?)\*\*/.exec(raw);
  let s = bold ? bold[1] : raw;
  if (!bold) s = s.split(/[。！？]|\.\s/)[0] || s;
  s = cleanHeading(s).title.replace(/[.。]\s*$/, '').trim();
  return clip(s || raw, 60);
}

/** 编号 H3 组是否为 1..N 连续编号（### 1. … ### 2. …） */
function consecutiveNumbered(list) {
  for (let i = 0; i < list.length; i += 1) {
    const m = /^(\d{1,2})\s*[.)、．]\s*/.exec(headingCore(list[i].heading));
    if (!m || Number(m[1]) !== i + 1) return false;
  }
  return true;
}

/** 过程型 H2 标题（Workflow / Process / Procedure / 工作流 …） */
function isProcedureTitle(raw) {
  return PROCEDURE_TITLE_RE.test(cleanHeading(raw).title);
}

/**
 * 解析 SKILL.md → 文档结构。
 * @param {string} rawText skill 工具结果文本
 * @param {{ skillName?: string }} [opts]
 * @returns {{
 *   mode: 'flow'|'outline'|'none',
 *   title: string,
 *   chars: number,
 *   stages: Array<{ i: number, title: string, heading: string, numbered: boolean,
 *                   role: 'step'|'reference', chars: number, excerpt: string,
 *                   keywords: string[],
 *                   anchors: Array<{ token: string, weight: number, src: string }> }>
 * }}
 */
export function parseSkillDoc(rawText, opts = {}) {
  const text = stripSkillWrapper(rawText);
  const chars = text.length;
  const lines = text.split('\n');

  /** @type {Array<{ heading: string, line: string, level: number, body: string[], parent: number }>} */
  const sections = [];
  const preambleLines = [];
  let docTitle = '';
  let inFence = false;
  let current = null;
  let currentH2 = -1;

  for (const line of lines) {
    if (RE_FENCE.test(line)) {
      inFence = !inFence;
      if (current) current.body.push(line);
      continue;
    }
    if (inFence) {
      if (current) current.body.push(line);
      continue;
    }
    const h2 = RE_H2.exec(line);
    if (h2) {
      sections.push({ heading: h2[1], line, level: 2, body: [], parent: -1 });
      currentH2 = sections.length - 1;
      current = sections[currentH2];
      continue;
    }
    const h3 = RE_H3.exec(line);
    if (h3) {
      sections.push({ heading: h3[1], line, level: 3, body: [], parent: currentH2 });
      current = sections[sections.length - 1];
      continue;
    }
    if (!current) {
      preambleLines.push(line);
      const h1 = RE_H1.exec(line);
      if (h1 && !docTitle) docTitle = cleanHeading(h1[1]).title;
      continue;
    }
    current.body.push(line);
  }

  const makeStage = (heading, bodyLines, role) => {
    const { title, numbered } = cleanHeading(heading);
    if (!title) return null;
    const bodyText = bodyLines.join('\n').trim();
    const trimmed = bodyLines.map((l) => l.trim()).filter(Boolean);
    const excerptLine =
      trimmed.find((l) => !/^([#>*|`~]|[-+]\s|\d+[.、)])/.test(l)) ?? trimmed[0] ?? '';
    return {
      title,
      heading,
      numbered,
      role,
      chars: bodyText.length,
      excerpt: clip(
        excerptLine
          .replace(/\s+/g, ' ')
          .replace(/\*\*|__|`/g, ''),
        140,
      ),
      keywords: extractKeywords(title, bodyText),
      anchors: extractAnchors(heading, bodyText),
      flowHit: FLOW_KEYWORDS.test(title),
    };
  };

  /** @type {Array<any>} */
  let raw = [];
  let structuredSteps = false;

  // 步骤结构有四种写法（按可信度从高到低）：
  //   1) 显式步骤标题：### Step 1 / Phase 2 / Stage 3 / 第 4 步
  //   2) 行内阶段声明：整条流水线共 N 个阶段（P1–PN）：甲 → 乙 → …
  //   3) 过程型 H2 下的编号 H3：## Workflow → ### 1. 收集 / ### 2. 分析
  //   4) 过程型 H2 下的顶层有序列表：1. **Problem intake.** …
  const headingStepSections = sections.filter((s) => STEP_HEADING_RE.test(headingCore(s.heading)));
  const stepSections = headingStepSections.filter((s) => s.level === 3).length >= 2
    ? headingStepSections.filter((s) => s.level === 3)
    : headingStepSections;

  const inlinePipeline = stepSections.length >= 2 ? null : parseInlinePipeline(preambleLines.join('\n'));

  let numberedH3Steps = null;
  if (stepSections.length < 2 && !inlinePipeline) {
    const groups = new Map();
    for (const section of sections) {
      if (section.level !== 3 || !cleanHeading(section.heading).numbered) continue;
      // `### 1.1 …` 是步骤下的子小节，不是独立步骤；否则会把 1,2,3,4 的连号组拆掉
      if (/^\d{1,2}\.\d+/.test(headingCore(section.heading))) continue;
      if (!groups.has(section.parent)) groups.set(section.parent, []);
      groups.get(section.parent).push(section);
    }
    for (const group of groups.values()) {
      if (group.length < 2 || !consecutiveNumbered(group)) continue;
      const parent = group[0].parent >= 0 ? sections[group[0].parent] : null;
      if (!parent || !isProcedureTitle(parent.heading)) continue;
      if (!numberedH3Steps || group.length > numberedH3Steps.length) numberedH3Steps = group;
    }
  }

  let listSteps = null;
  if (stepSections.length < 2 && !inlinePipeline && !numberedH3Steps) {
    const cands = [];
    for (const section of sections) {
      if (section.level !== 2 || !isProcedureTitle(section.heading)) continue;
      // 全小写开头的条目多是特征 / 反模式清单，不是动作（如 anthropics/skills frontend-design）
      const items = parseOrderedList(section.body).filter((it) => !/^[a-z]/.test(it.lines[0] ?? ''));
      if (items.length >= 2) cands.push({ section, items });
    }
    cands.sort((x, y) => y.items.length - x.items.length);
    if (cands.length > 0) listSteps = cands[0].items;
  }

  if (stepSections.length >= 2) {
    // 步骤式标题才是真步骤；其余章节一律降为参考（不画进流程图）
    const stepSet = new Set(stepSections);
    for (const section of stepSections) {
      const stage = makeStage(section.heading, section.body, 'step');
      if (stage) raw.push(stage);
    }
    for (const section of sections) {
      if (stepSet.has(section)) continue;
      const stage = makeStage(section.heading, section.body, 'reference');
      if (stage) raw.push(stage);
    }
    structuredSteps = true;
  } else if (inlinePipeline) {
    raw = inlinePipeline.names.map((name, index) => ({
      title: name,
      heading: name,
      numbered: true,
      role: 'step',
      chars: 0,
      excerpt: '',
      keywords: extractKeywords(name, ''),
      anchors: [],
      flowHit: false,
      ...(inlinePipeline.codes ? { code: inlinePipeline.codes[index] } : {}),
    }));
    structuredSteps = true;
  } else if (numberedH3Steps) {
    const stepSet = new Set(numberedH3Steps);
    for (const section of numberedH3Steps) {
      const stage = makeStage(section.heading, section.body, 'step');
      if (stage) raw.push(stage);
    }
    for (const section of sections) {
      if (stepSet.has(section)) continue;
      const stage = makeStage(section.heading, section.body, 'reference');
      if (stage) raw.push(stage);
    }
    structuredSteps = true;
  } else if (listSteps) {
    for (const item of listSteps) {
      const title = orderedItemTitle(item.lines[0]);
      const stage = makeStage(title, item.lines, 'step');
      if (!stage) continue;
      stage.heading = title;
      stage.numbered = true;
      raw.push(stage);
    }
    structuredSteps = true;
  } else {
    // v0.1 行为：只看 H2，H3 原样并回所属 H2 的正文
    /** @type {Array<{ heading: string, body: string[] }>} */
    const merged = [];
    const indexOfH2 = new Map();
    for (const section of sections) {
      if (section.level !== 2) continue;
      merged.push({ heading: section.heading, body: section.body.slice() });
      indexOfH2.set(section, merged.length - 1);
    }
    for (const section of sections) {
      if (section.level !== 3) continue;
      const parent = section.parent >= 0 ? sections[section.parent] : null;
      const target = parent ? indexOfH2.get(parent) : undefined;
      if (target === undefined) continue; // 出现在任何 H2 之前的 H3：与旧行为一致，忽略
      merged[target].body.push(section.line, ...section.body);
    }
    for (const section of merged) {
      const { title } = cleanHeading(section.heading);
      if (!title) continue;
      const isRef = REFERENCE_TITLES.test(title);
      const stage = makeStage(section.heading, section.body, isRef ? 'reference' : 'step');
      if (stage) raw.push(stage);
    }
  }
  // 跨阶段去噪：泛词不该决定归属
  const stepStages = raw.filter((stage) => stage.role === 'step');
  if (stepStages.length > 0) {
    const half = Math.max(2, Math.ceil(stepStages.length / 2));
    const kwDf = new Map();
    const anchorDf = new Map();
    const headingTokens = new Set();
    for (const stage of stepStages) {
      for (const kw of new Set(stage.keywords)) kwDf.set(kw, (kwDf.get(kw) ?? 0) + 1);
      for (const anchor of stage.anchors) {
        anchorDf.set(anchor.token, (anchorDf.get(anchor.token) ?? 0) + 1);
        if (anchor.src !== 'body') headingTokens.add(anchor.token);
      }
    }
    for (const stage of stepStages) {
      stage.keywords = stage.keywords
        .filter((kw) => !KEYWORD_STOPWORDS.has(kw) && (kwDf.get(kw) ?? 0) < half)
        .slice(0, 16);
      stage.anchors = stage.anchors.filter((anchor) => {
        const df = anchorDf.get(anchor.token) ?? 0;
        if (anchor.src === 'pair') return df < half;
        if (anchor.src === 'heading') return true; // 标题点名的标识符就是阶段身份
        // 正文标识符：多个阶段都提到时，只保留在标题也提到它的阶段
        if (df >= half) return false;
        if (df >= 2 && !headingTokens.has(anchor.token)) return false;
        return true;
      });
    }
  }

  let mode = 'none';
  if (raw.length > 0) {
    if (structuredSteps) {
      mode = 'flow';
    } else {
      // 没有结构化步骤证据时，只认「编号标题」这一种旧式弱证据。
      // 若只凭 process / workflow 之类的标题词就判 flow，参考手册（Claude API、
      // writing-plans 的「Step Granularity」章节等）会被误画成流水线。
      const numberedCount = raw.filter((stage) => stage.numbered).length;
      mode = numberedCount >= 2 ? 'flow' : 'outline';
    }
  }

  const stages = raw.map((stage, index) => {
    const { flowHit, ...rest } = stage;
    return { i: index, ...rest };
  });

  return {
    mode,
    title: docTitle || opts.skillName || '',
    chars,
    stages,
  };
}

/** 锚点是否命中：路径 / 命令对按子串，裸标识符要求两侧不是「词内」字符 */
function anchorHit(text, anchor) {
  if (!anchor) return false;
  if (anchor.includes(' ') || anchor.includes('/')) return text.includes(anchor);
  let from = 0;
  for (;;) {
    const idx = text.indexOf(anchor, from);
    if (idx < 0) return false;
    const before = idx === 0 ? '' : text[idx - 1];
    const after = idx + anchor.length >= text.length ? '' : text[idx + anchor.length];
    if (!/[A-Za-z0-9_./-]/.test(before) && !/[A-Za-z0-9_.-]/.test(after)) return true;
    from = idx + 1;
  }
}

/**
 * 评估一段调用文本与某个阶段的匹配分。
 * 权重：关键词（≥4 字 2 分，否则 1 分）+ 标题整体命中 3 分 + 强锚点（命令对 20 /
 * 标题标识符 6 / 正文路径 2）。
 * @param {string} callText 原始文本（内部会小写并压空白）
 * @param {{ title: string, excerpt?: string, keywords?: string[], anchors?: Array<any> }} stage
 * @param {{ noise?: Set<string> }} [opts] noise 里的词视为环境噪声，不计分
 * @returns {number}
 */
export function scoreStage(callText, stage, opts = {}) {
  if (!callText) return 0;
  const noise = opts.noise;
  const text = String(callText).toLowerCase().replace(/\s+/g, ' ');
  let score = 0;
  for (const kw of stage.keywords ?? []) {
    if (noise && noise.has(kw)) continue;
    if (kw.length >= 2 && text.includes(kw)) score += kw.length >= 4 ? 2 : 1;
  }
  const title = (stage.title ?? '').toLowerCase();
  if (title.length >= 3 && text.includes(title)) score += 3;
  for (const anchor of stage.anchors ?? []) {
    const token = typeof anchor === 'string' ? anchor : anchor.token;
    if (noise && noise.has(token)) continue;
    const weight = typeof anchor === 'string' ? W_HEADING : anchor.weight || W_BODY;
    if (anchorHit(text, token)) score += weight;
  }
  return score;
}

/**
 * 把一组调用映射到文档阶段（单调 DP 对齐）。
 *
 * 规则：
 * 1. 只有 score ≥ threshold 的（调用, 阶段）格子才能当锚点；阶段下标随调用顺序不递减，
 *    一个阶段可以收多个调用；总分最大，同分时优先更早的阶段。
 * 2. 已结束（finished）时，两个锚点之间没被认领的调用按顺序均分给夹在中间的未命中阶段
 *    （confidence = 'inferred'）；中间没有未命中阶段时并入前一个锚点阶段。
 * 3. 运行中（!finished）不做区间推断：最后一个命中阶段之后的第一个阶段标 in_progress，
 *    更后面的标 pending。
 * 4. opts.replied 为真（最后一次工具返回之后模型还回了话）时，末阶段按「已交付回复」
 *    记为 done（confidence = 'reply'），不再算未命中。
 * 5. 阶段带 `code`（行内阶段声明的 P1–P11）时，调用文本里的 `[P3]` 标记算直接证据：
 *    一条调用可以同时是多个阶段的证据（一次跑完整条流水线），此时不用 DP 对齐。
 *
 * @param {Array<{ callId: string, text: string }>} calls
 * @param {{ mode: string, stages: Array<any> }} doc
 * @param {{ finished?: boolean, replied?: boolean }} [opts]
 * @returns {Array<{ i: number, title: string, status: 'done'|'skipped'|'in_progress'|'pending', confidence: 'high'|'inferred'|'reply'|'low', evidence: string[] }>}
 */
export function mapStages(calls, doc, opts = {}) {
  const finished = opts.finished !== false;
  const stepStages = (doc?.stages ?? []).filter((s) => s.role !== 'reference');
  if (doc?.mode !== 'flow' || stepStages.length === 0) return [];

  const list = calls ?? [];
  const n = list.length;
  const m = stepStages.length;
  const threshold = 2;
  const texts = list.map((call) => String(call.text ?? '').toLowerCase().replace(/\s+/g, ' '));

  // 0) 调用侧去噪：一次运行里满屏都是的词（run_code / shots.json / read_image …）
  //    说明不了任何阶段归属，出现在过半数调用里的直接不参与打分。
  const noise = new Set();
  if (n >= 4) {
    const half = Math.max(2, Math.ceil(n / 2));
    const df = new Map();
    for (const text of texts) {
      const seen = new Set();
      for (const stage of stepStages) {
        for (const kw of stage.keywords ?? []) if (text.includes(kw)) seen.add(kw);
        for (const anchor of stage.anchors ?? []) {
          const token = typeof anchor === 'string' ? anchor : anchor.token;
          if (anchorHit(text, token)) seen.add(token);
        }
      }
      for (const token of seen) df.set(token, (df.get(token) ?? 0) + 1);
    }
    for (const [token, count] of df) if (count >= half) noise.add(token);
  }

  // 1) 打分矩阵
  const scores = [];
  for (let i = 0; i < n; i += 1) {
    const row = new Array(m).fill(0);
    for (let j = 0; j < m; j += 1) row[j] = scoreStage(texts[i], stepStages[j], { noise });
    scores.push(row);
  }

  // 2) 单调对齐：dp[i][j] = 前 i 个调用只用前 j 个阶段时的最大总分
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  const choice = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = 1; i <= n; i += 1) {
    for (let j = 1; j <= m; j += 1) {
      let best = dp[i][j - 1];
      let how = 1; // 跳过阶段 j（同分优先更早的阶段）
      if (dp[i - 1][j] > best) {
        best = dp[i - 1][j];
        how = 0; // 跳过调用 i
      }
      const score = scores[i - 1][j - 1];
      if (score >= threshold && dp[i - 1][j] + score > best) {
        best = dp[i - 1][j] + score;
        how = 2; // 调用 i 归给阶段 j
      }
      dp[i][j] = best;
      choice[i][j] = how;
    }
  }

  const assign = new Array(n).fill(-1);
  let ci = n;
  let cj = m;
  while (ci > 0 && cj > 0) {
    const how = choice[ci][cj];
    if (how === 2) {
      assign[ci - 1] = cj - 1;
      ci -= 1;
    } else if (how === 1) {
      cj -= 1;
    } else {
      ci -= 1;
    }
  }

  // 0.5) 阶段码标记：行内阶段声明带编号（P1–P11）时，调用日志里的 `[P3]` 就是直接证据。
  //      一条调用可能一口气跑了多个阶段（每段都打一条标记），所以不能走 DP
  //      （DP 一个调用只能归一个阶段）——按标记各自认领，同时把这调用当对齐锚点。
  const codeHits = stepStages.map((stage) => {
    const code = String(stage.code ?? '').trim();
    if (!/^[A-Za-z]{1,3}\d{1,2}$/.test(code)) return [];
    const re = new RegExp(`\\[\\s*${code}\\s*\\]`, 'i');
    const hits = [];
    for (let k = 0; k < n; k += 1) if (re.test(texts[k])) hits.push(k);
    return hits;
  });
  const useCodes = codeHits.some((hits) => hits.length > 0);

  const direct = stepStages.map(() => []);
  const evidence = stepStages.map(() => []);
  const inferred = new Set();
  if (useCodes) assign.fill(-1);
  for (let k = 0; k < n; k += 1) {
    const pos = assign[k];
    if (pos < 0) continue;
    direct[pos].push(k);
    evidence[pos].push(list[k].callId ?? '');
  }
  if (useCodes) {
    for (let j = 0; j < m; j += 1) {
      for (const k of codeHits[j]) {
        direct[j].push(k);
        evidence[j].push(list[k].callId ?? '');
        assign[k] = Math.max(assign[k], j);
      }
    }
  }
  let lastHitPos = -1;
  for (let pos = 0; pos < m; pos += 1) {
    if (direct[pos].length > 0) lastHitPos = pos;
  }

  // 3) 空档推断：锚点之间没被认领的调用，按顺序均分给夹在中间的未命中阶段。
  //    整轮一个锚点都没有时不做推断 —— 没有证据就不要假装知道每一步落在哪。
  if (finished && lastHitPos >= 0) {
    let k = 0;
    while (k < n) {
      if (assign[k] >= 0) {
        k += 1;
        continue;
      }
      const start = k;
      while (k < n && assign[k] < 0) k += 1;
      const end = k - 1;
      let prevPos = -1;
      let nextPos = m;
      for (let p = start - 1; p >= 0; p -= 1) {
        if (assign[p] >= 0) {
          prevPos = assign[p];
          break;
        }
      }
      for (let p = end + 1; p < n; p += 1) {
        if (assign[p] >= 0) {
          nextPos = assign[p];
          break;
        }
      }
      const gap = [];
      for (let pos = prevPos + 1; pos < nextPos; pos += 1) {
        if (direct[pos].length === 0) gap.push(pos);
      }
      const indexes = [];
      for (let c = start; c <= end; c += 1) indexes.push(c);
      if (gap.length > 0) {
        const total = indexes.length;
        let cursor = 0;
        for (let g = 0; g < gap.length; g += 1) {
          const size = Math.floor(total / gap.length) + (g < total % gap.length ? 1 : 0);
          const pos = gap[g];
          inferred.add(pos);
          for (let c = cursor; c < cursor + size; c += 1) {
            evidence[pos].push(list[indexes[c]].callId ?? '');
          }
          cursor += size;
        }
      } else if (prevPos >= 0) {
        for (const c of indexes) evidence[prevPos].push(list[c].callId ?? '');
      } else if (nextPos < m) {
        for (const c of indexes) evidence[nextPos].push(list[c].callId ?? '');
      }
    }
  }

  // 4) 收尾回复：流程末阶段常是「交付最终回复」这种没有工具调用可匹配的步骤。
  //    运行已结束、且最后一次工具返回之后模型确实又回了话 → 末阶段算跑过了。
  const replyStage = opts.replied === true && n > 0 ? m - 1 : -1;

  return stepStages.map((stage, position) => {
    const ids = evidence[position];
    let status;
    let confidence;
    if (direct[position].length > 0) {
      status = 'done';
      confidence = 'high';
    } else if (inferred.has(position) && ids.length > 0) {
      status = 'done';
      confidence = 'inferred';
    } else if (position === replyStage) {
      status = 'done';
      confidence = 'reply';
    } else {
      status = 'skipped';
      confidence = 'low';
    }
    if (!finished && position > lastHitPos) {
      // 运行中：下一个未完成阶段视为进行中
      status = position === lastHitPos + 1 ? 'in_progress' : 'pending';
      confidence = 'low';
    }
    return { i: stage.i, title: stage.title, status, confidence, evidence: ids };
  });
}

/** 截断文本，保留可读性 */
export function clip(text, max) {
  const s = String(text ?? '');
  if (s.length <= max) return s;
  return `${s.slice(0, Math.max(0, max - 1))}…`;
}
