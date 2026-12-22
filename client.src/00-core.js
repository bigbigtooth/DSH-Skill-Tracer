/* ------------------------------------------------------------------ *
 * Skill Tracer · core
 * 纯函数（格式化 / 派生 / 布局）+ 图标。不依赖 DOM 以外的东西。
 * ------------------------------------------------------------------ */

const NODE_W = 168
const NODE_H = 74
const GAP_X = 56
const GAP_Y = 58
const PAD = 26
const OUTLINE_W = 460

/* 画布设计宽度：布局永远按这个宽度算（layoutMetrics 在 >=980 时给出 nodeW 168 / gapX 56 / cap 5，
   即一行 5 个节点，与 demo 的定尺寸舞台一致），实际显示大小全部交给缩放 / 平移 */
const STAGE_W = 1116
const STAGE_H = 528
const ZOOM_MIN = 0.3
const ZOOM_MAX = 1.8

/* 构建时由 scripts/build-client.mjs 用 package.json 的 version 替换 */
const ST_VERSION = '__ST_VERSION__'

/* 状态胶囊的文案用 getter 延迟取：语言切换后同一次渲染就能拿到新语言，
   调用点仍然只写 meta.label / meta.short */
const RUN_META = {
  running: { pill: 'pill--amber', icon: 'clock', get label() { return tr('run.running.label') }, get short() { return tr('run.running.short') } },
  success: { pill: 'pill--success', icon: 'check', get label() { return tr('run.success.label') }, get short() { return tr('run.success.short') } },
  loaded: { pill: 'pill--sky', icon: 'box', get label() { return tr('run.loaded.label') }, get short() { return tr('run.loaded.short') } },
  degraded: { pill: 'pill--amber', icon: 'alert', get label() { return tr('run.degraded.label') }, get short() { return tr('run.degraded.short') } },
  failed: { pill: 'pill--coral', icon: 'alert', get label() { return tr('run.failed.label') }, get short() { return tr('run.failed.short') } },
  interrupted: { pill: 'pill--skipped', icon: 'skip', get label() { return tr('run.interrupted.label') }, get short() { return tr('run.interrupted.short') } },
}

const STAGE_META = {
  done: { pill: 'pill--success', icon: 'check', get label() { return tr('stage.done') } },
  live: { pill: 'pill--amber', icon: 'clock', get label() { return tr('stage.live') } },
  skipped: { pill: 'pill--skipped', icon: 'skip', get label() { return tr('stage.skipped') } },
  pending: { pill: 'pill--skipped', icon: 'skip', get label() { return tr('stage.pending') } },
  failed: { pill: 'pill--coral', icon: 'alert', get label() { return tr('stage.failed') } },
  info: { pill: 'pill--sky', icon: 'box', get label() { return tr('stage.info') } },
}

const CALL_KIND = {
  skill: { cls: 'call-kind--neutral', get label() { return tr('call.kind.skill') } },
  tool: { cls: 'call-kind--mint', get label() { return tr('call.kind.tool') } },
  sub: { cls: 'call-kind--sky', get label() { return tr('call.kind.sub') } },
}

/* ---------------- 格式化 ---------------- */

function isNum(v) {
  return typeof v === 'number' && Number.isFinite(v)
}

function fmtDur(ms) {
  if (!isNum(ms)) return '—'
  if (ms < 1000) return Math.round(ms) + 'ms'
  const s = ms / 1000
  return (s >= 10 ? s.toFixed(1) : s.toFixed(2)).replace(/\.0+$/, '') + 's'
}

function fmtTok(n) {
  if (!isNum(n) || n <= 0) return '—'
  if (n < 1000) return String(Math.round(n))
  if (n < 10000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k'
  return Math.round(n / 1000) + 'k'
}

function pad2(n) {
  return String(n).padStart(2, '0')
}

function fmtClock(t) {
  if (!isNum(t)) return '—'
  const d = new Date(t)
  return pad2(d.getHours()) + ':' + pad2(d.getMinutes())
}

function fmtClockSec(t) {
  if (!isNum(t)) return '—'
  const d = new Date(t)
  return pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds())
}

function dayLabel(t, now) {
  if (!isNum(t)) return tr('time.unknown')
  const d = new Date(t)
  const n = new Date(now)
  const startOf = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
  const diff = Math.round((startOf(n) - startOf(d)) / 86400000)
  if (diff === 0) return tr('time.today')
  if (diff === 1) return tr('time.yesterday')
  if (diff < 7 && diff > 0) return tr('time.daysAgo', { n: diff })
  return tr('time.date', { month: stMonthShort(d.getMonth()), day: d.getDate() })
}

function clip(text, max) {
  const s = String(text == null ? '' : text)
  if (s.length <= max) return s
  return s.slice(0, Math.max(0, max - 1)) + '…'
}

/* ---------------- 运行 / 阶段派生 ---------------- */

function runTone(run) {
  return RUN_META[run && run.status] ? run.status : 'success'
}

function runMetaText(run) {
  const steps = run.steps || []
  const parts = []
  if (run.status === 'loaded') {
    parts.push(tr('run.loadedOnly'))
  } else if (run.doc && run.doc.mode === 'flow' && (run.stages || []).length) {
    const flow = (run.stages || []).filter((s) => s.role !== 'reference')
    const done = flow.filter((s) => s.status === 'done').length
    parts.push(tr('run.stages', { done, total: flow.length }))
  } else {
    const total = run.callTotal && run.callTotal > steps.length ? run.callTotal : steps.length
    parts.push(tr('run.calls', { n: total }))
  }
  if (run.tokens && run.tokens.total) parts.push(fmtTok(run.tokens.total) + ' tok')
  if (run.errorCount > 0) parts.push(tr('run.errors', { n: run.errorCount }))
  parts.push(fmtDur(run.durationMs))
  return parts.join(' · ')
}

const KEYWORD_STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'when', 'then', 'than', 'them',
  'they', 'their', 'there', 'these', 'those', 'your', 'yours', 'you', 'its', 'it', 'are', 'was',
  'were', 'have', 'has', 'had', 'will', 'would', 'can', 'could', 'should', 'must', 'may', 'might',
  'not', 'but', 'any', 'all', 'each', 'which', 'what', 'who', 'how', 'why', 'where', 'also',
  'use', 'used', 'using', 'per', 'via', 'one', 'two', 'get', 'set', 'run',
])

function chapterKeywords(list) {
  const out = []
  for (const raw of list || []) {
    const kw = String(raw || '').trim()
    if (!kw || kw.length < 2) continue
    if (/^[a-zA-Z]+$/.test(kw) && (kw.length < 4 || KEYWORD_STOPWORDS.has(kw.toLowerCase()))) continue
    if (!out.includes(kw)) out.push(kw)
    if (out.length >= 8) break
  }
  return out
}

function callIndex(run) {
  const map = new Map()
  for (const step of run.steps || []) {
    for (const call of step.calls || []) {
      map.set(call.callId, { call, step })
    }
  }
  return map
}

function stageStats(run, map, idx) {
  const calls = []
  let tokensIn = 0
  let tokensOut = 0
  const byCall = callIndex(run)
  for (const callId of (map && map.evidence) || []) {
    const hit = byCall.get(callId)
    if (!hit) continue
    calls.push(hit.call)
    const tok = hit.step && hit.step.tokens
    if (tok) {
      tokensIn += tok.input || 0
      tokensOut += tok.output || 0
    }
  }
  let dur = 0
  if (map && isNum(map.durationMs)) dur = map.durationMs
  else for (const call of calls) dur += call.durationMs || 0
  return { calls, dur, tokensIn, tokensOut }
}

function stageTone(map, finished) {
  if (!map) return finished ? 'skipped' : 'pending'
  if (map.status === 'done') return 'done'
  if (map.status === 'in_progress') return 'live'
  if (map.status === 'skipped') return 'skipped'
  return 'pending'
}

function stageMetaText(tone, dur) {
  if (tone === 'done') return fmtDur(dur)
  if (tone === 'live') return tr('stage.live')
  if (tone === 'pending') return tr('stage.pending')
  return tr('stage.skipped')
}

/* 流程图 / 大纲的节点与连线（snake 布局，行向交替） */
function buildGraph(run, availW) {
  const m = layoutMetrics(availW)
  const finished = !!run && run.status !== 'running'
  const mapByI = new Map()
  for (const m of run.stages || []) mapByI.set(m.i, m)
  const doc = run.doc
  const stages = doc && Array.isArray(doc.stages) ? doc.stages : []
  const flowMode = !!(doc && doc.mode === 'flow' && stages.some((s) => s.role !== 'reference'))

  const items = []
  if (flowMode) {
    items.push({ id: 'start', kind: 'start', title: tr('graph.start'), meta: fmtClock(run.startTime), tone: 'done' })
    for (const stage of stages) {
      if (stage.role === 'reference') continue
      const map = mapByI.get(stage.i) || null
      const tone = stageTone(map, finished)
      const stats = stageStats(run, map, stage.i)
      items.push({
        id: 'stage-' + stage.i,
        kind: 'stage',
        stage,
        map,
        index: pad2(stage.i + 1),
        title: stage.title,
        tone,
        meta: stageMetaText(tone, stats.dur),
        stats,
      })
    }
    const ended = run.status !== 'running'
    items.push({
      id: 'end',
      kind: 'end',
      title: run.status === 'running' ? tr('graph.running') : run.status === 'loaded' ? tr('graph.notRun') : tr('graph.end'),
      // 跑完但途中有报错：琥珀色「有报错」，不当失败红
      tone: run.status === 'failed'
        ? 'failed'
        : run.status === 'degraded'
          ? 'retry'
          : run.status === 'running'
            ? 'live'
            : run.status === 'loaded'
              ? 'skipped'
              : 'done',
      meta: run.status === 'running' ? tr('graph.waiting') : ended ? fmtDur(run.durationMs) : '—',
    })
  }

  const placed = placeItems(items, flowMode ? m.cap : 0, m)
  return {
    items: placed.items,
    edges: chainEdges(placed.items),
    width: placed.width,
    height: placed.height,
    flowMode,
  }
}

/* 画布尺寸 -> 节点尺寸 / 每行列数 */
function layoutMetrics(availW) {
  const width = Math.max(360, Math.min(1400, Math.round(availW || OUTLINE_W + PAD * 2)))
  const nodeW = width >= 980 ? NODE_W : width >= 700 ? 150 : 128
  const gapX = width >= 980 ? GAP_X : width >= 700 ? 46 : 38
  const cap = Math.max(2, Math.min(5, Math.floor((width - PAD * 2 + gapX) / (nodeW + gapX))))
  return { width, nodeW, gapX, cap }
}

/* snake 布局：count > cap 时折成两行（第二行反向），首尾相邻 */
function placeItems(items, cap, metrics) {
  const m = metrics || layoutMetrics(null)
  const nodeW = m.nodeW
  const gapX = m.gapX
  const count = items.length
  const perRow = cap > 0 && count > cap ? Math.min(cap, Math.ceil(count / 2)) : count
  const rows = perRow > 0 ? Math.ceil(count / perRow) : 1

  for (let i = 0; i < count; i += 1) {
    const row = Math.floor(i / perRow)
    const inRow = i % perRow
    const rev = row % 2 === 1
    const full = row < rows - 1 ? perRow : count - (rows - 1) * perRow
    const offset = rev ? perRow - full : 0
    const col = rev ? perRow - 1 - inRow - offset : inRow
    items[i].x = PAD + Math.max(0, col) * (nodeW + gapX)
    items[i].y = PAD + row * (NODE_H + GAP_Y)
    items[i].w = nodeW
    items[i].h = NODE_H
  }

  const width = Math.max(m.width, perRow * (nodeW + gapX) - gapX + PAD * 2)
  const height = rows * NODE_H + (rows - 1) * GAP_Y + PAD * 2
  return { items, width, height, rows }
}

function chainEdges(items) {
  const edges = []
  for (let i = 1; i < items.length; i += 1) {
    const from = items[i - 1]
    const to = items[i]
    edges.push({ id: from.id + '>' + to.id, from, to, tone: edgeTone(from, to) })
  }
  return edges
}

/* 没有 SKILL.md 时的兜底图：按步骤串成链 */
function buildStepsGraph(run, availW) {
  const m = layoutMetrics(availW)
  const steps = run.steps || []
  const items = steps.map((step, i) => {
    const status = step.status === 'done' ? 'done' : step.status === 'running' ? 'live' : 'failed'
    const kind = (CALL_KIND[step.kind] || CALL_KIND.tool).label
    return {
      id: 'step-' + step.id,
      kind: 'step',
      step,
      index: pad2(i + 1),
      title: step.name,
      tone: status,
      meta: status === 'live' ? tr('stage.live') : status === 'failed' ? tr('stage.failed') : fmtDur(step.durationMs),
      sub: kind + (step.modelStep ? ' · S' + step.modelStep : ''),
    }
  })
  if (!items.length) {
    items.push({ id: 'step-empty', kind: 'step', index: '01', title: tr('graph.noSteps'), tone: 'pending', meta: '—' })
  }
  const placed = placeItems(items, m.cap, m)
  return {
    items: placed.items,
    edges: chainEdges(placed.items),
    width: placed.width,
    height: placed.height,
    flowMode: true,
  }
}

/* 统一入口：按 run 形态选择布局，availW 为画布可用宽度 */
function layoutRun(run, availW) {
  if (!run) return null
  if (run.doc && run.doc.mode === 'flow' && run.stages && run.stages.length) return buildGraph(run, availW)
  if (run.doc) return buildOutline(run, availW)
  return buildStepsGraph(run, availW)
}

/* ---------------- 画布平移 / 缩放 ---------------- */

function clampNum(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v))
}

/* 画布控制器：状态 + 纯 DOM 变换（不走 React 状态，拖动 / 滚轮时零重渲染）。
   viewport / stage / readout 由 GraphView 与 canvas-head 挂上来。
   公式与 demo.html 一致：clampPan / fit / setZoom(anchor)。 */
function createCanvasController() {
  const state = { zoom: 1, panX: 0, panY: 0, userAdjusted: false }
  const ctl = {
    state,
    viewport: null,
    stage: null,
    readout: null,
    size: { w: STAGE_W, h: STAGE_H },
    apply() {
      if (ctl.stage) {
        ctl.stage.style.transform =
          'translate3d(' + state.panX.toFixed(2) + 'px,' + state.panY.toFixed(2) + 'px,0) scale(' + state.zoom.toFixed(4) + ')'
      }
      if (ctl.readout) ctl.readout.textContent = Math.round(state.zoom * 100) + '%'
    },
    rect() {
      return ctl.viewport ? ctl.viewport.getBoundingClientRect() : null
    },
    clampPan() {
      const rect = ctl.rect()
      if (!rect || !rect.width || !rect.height) return
      const maxX = Math.max(0, (rect.width + ctl.size.w * state.zoom) / 2 - 140)
      const maxY = Math.max(0, (rect.height + ctl.size.h * state.zoom) / 2 - 110)
      state.panX = clampNum(state.panX, -maxX, maxX)
      state.panY = clampNum(state.panY, -maxY, maxY)
    },
    fit() {
      const rect = ctl.rect()
      if (!rect || !rect.width || !rect.height) return
      const z = Math.min((rect.width - 24) / ctl.size.w, (rect.height - 46) / ctl.size.h)
      state.zoom = clampNum(z, ZOOM_MIN, 1)
      state.panX = 0
      state.panY = 0
      state.userAdjusted = false
      ctl.apply()
    },
    setZoom(next, anchor) {
      const prev = state.zoom
      next = clampNum(next, ZOOM_MIN, ZOOM_MAX)
      if (Math.abs(next - prev) < 0.0005) return
      if (anchor) {
        const rect = ctl.rect()
        if (rect) {
          const px = anchor.x - (rect.left + rect.width / 2)
          const py = anchor.y - (rect.top + rect.height / 2)
          const k = next / prev
          state.panX = px - (px - state.panX) * k
          state.panY = py - (py - state.panY) * k
        }
      }
      state.zoom = next
      state.userAdjusted = true
      ctl.clampPan()
      ctl.apply()
    },
    refitOrKeep() {
      if (!state.userAdjusted) ctl.fit()
      else {
        ctl.clampPan()
        ctl.apply()
      }
    },
    zoomIn() {
      ctl.setZoom(state.zoom * 1.15)
    },
    zoomOut() {
      ctl.setZoom(state.zoom / 1.15)
    },
    reset() {
      state.userAdjusted = false
      ctl.fit()
    },
  }
  return ctl
}

/* 大纲型：竖排章节卡（不画连线） */
function buildOutline(run, availW) {
  const w = Math.max(280, Math.min(OUTLINE_W, (availW || OUTLINE_W + PAD * 2) - PAD * 2))
  const stages = (run.doc && run.doc.stages) || []
  const items = stages.map((stage, i) => ({
    id: 'chapter-' + stage.i,
    kind: 'chapter',
    stage,
    index: pad2(i + 1),
    title: stage.title,
    tone: stage.role === 'reference' ? 'pending' : 'info',
    meta: stage.role === 'reference' ? tr('graph.referenceSection') : tr('graph.sectionMeta', { chars: stage.chars }),
  }))
  const width = w + PAD * 2
  let y = PAD
  for (const item of items) {
    item.x = PAD
    item.y = y
    item.w = w
    item.h = NODE_H
    y += NODE_H + 14
  }
  return {
    items,
    edges: [],
    width,
    height: Math.max(NODE_H + PAD * 2, y - 14 + PAD),
    flowMode: false,
  }
}

function edgeTone(from, to) {
  if (to.tone === 'skipped') return 'skip'
  if (to.tone === 'live') return 'active'
  if (to.tone === 'failed') return 'fail'
  if (to.tone === 'retry' || from.tone === 'retry') return 'retry'
  if (from.tone === 'live') return 'active'
  return 'main'
}

function edgePath(from, to) {
  const sameRow = Math.abs(from.y - to.y) < 0.5
  if (sameRow) {
    if (to.x >= from.x) {
      const sx = from.x + from.w
      const sy = from.y + from.h / 2
      const tx = to.x
      const ty = to.y + to.h / 2
      return 'M ' + sx + ' ' + sy + ' L ' + tx + ' ' + ty
    }
    const sx = from.x
    const sy = from.y + from.h / 2
    const tx = to.x + to.w
    const ty = to.y + to.h / 2
    return 'M ' + sx + ' ' + sy + ' L ' + tx + ' ' + ty
  }
  const down = to.y > from.y
  const sx = from.x + from.w / 2
  const sy = from.y + (down ? from.h : 0)
  const tx = to.x + to.w / 2
  const ty = to.y + (down ? 0 : to.h)
  const mid = (sy + ty) / 2
  return 'M ' + sx + ' ' + sy + ' C ' + sx + ' ' + mid + ', ' + tx + ' ' + mid + ', ' + tx + ' ' + ty
}

const ARROW_TONE = {
  main: 'arrow-main',
  active: 'arrow-active',
  skip: 'arrow-skip',
  fail: 'arrow-fail',
  retry: 'arrow-retry',
}

function ArrowDefs() {
  const mk = (id, color) =>
    h(
      'marker',
      {
        key: id,
        id: id,
        viewBox: '0 0 10 10',
        refX: 8.5,
        refY: 5,
        markerWidth: 7,
        markerHeight: 7,
        orient: 'auto',
        markerUnits: 'userSpaceOnUse',
      },
      h('path', {
        d: 'M1.8 1.5 8.6 5 1.8 8.5',
        fill: 'none',
        stroke: color,
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      }),
    )
  return h(
    'defs',
    null,
    mk('arrow-main', 'var(--edge-main)'),
    mk('arrow-active', 'var(--amber)'),
    mk('arrow-skip', 'var(--edge-skip)'),
    mk('arrow-fail', 'var(--coral)'),
    mk('arrow-retry', 'var(--amber)'),
    mk('arrow-hot', 'var(--flow-active)'),
    mk('arrow-skip-hot', 'var(--flow-active)'),
  )
}

/* 从任意文本里捡出像文件路径的产物 */
const RE_ARTIFACT =
  /(?:^|[\s"'`(])((?:\.{0,2}\/)?[\w.@-]+(?:\/[\w.@-]+)*\.(?:md|markdown|json|jsonl|js|mjs|cjs|ts|tsx|jsx|css|html?|png|jpe?g|gif|svg|webp|txt|ya?ml|toml|sh|py|rs|go|java|kt|c|h|cpp|pdf|docx?|xlsx?))/g

function artifactsOf(texts) {
  const seen = new Set()
  const out = []
  for (const text of texts) {
    if (!text) continue
    RE_ARTIFACT.lastIndex = 0
    let m
    while ((m = RE_ARTIFACT.exec(String(text)))) {
      const path = m[1]
      if (path.length < 4 || seen.has(path)) continue
      seen.add(path)
      out.push(path)
      if (out.length >= 30) return out
    }
  }
  return out
}

/* ---------------- 图标 ---------------- */

const ICONS = {
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.2 4.2"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  play: '<path d="M8 5.5v13l10-6.5z"/>',
  pause: '<path d="M9 6v12M15 6v12"/>',
  restart: '<path d="M4.8 12a7.2 7.2 0 1 0 2.1-5.1L4.8 8.8"/><path d="M4.8 4.6v4.2h4.2"/>',
  check: '<path d="m5 12.5 4.2 4.2L19 7"/>',
  alert: '<path d="M12 4.2 21 19.5H3z"/><path d="M12 9.5v4.5"/><path d="M12 17.2h.01"/>',
  skip: '<path d="M5 6l7 6-7 6z"/><path d="M13 6l7 6-7 6z"/>',
  retry: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 5v6h-6"/>',
  branch: '<path d="M6 3v12"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>',
  graph: '<circle cx="5" cy="12" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 11.2 17 6.8M7 12.8l10 4.4"/>',
  route: '<circle cx="5" cy="12" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 11.2 17 6.8M7 12.8l10 4.4"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 1.8"/>',
  copy: '<rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  minus: '<path d="M6 12h12"/>',
  plus: '<path d="M12 6v12M6 12h12"/>',
  fit: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  file: '<path d="M13 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9z"/><path d="M13 3v6h6"/>',
  skipBack: '<path d="M18 6 9 12l9 6z"/><path d="M5 5v14"/>',
  terminal: '<path d="m5 8 4 4-4 4"/><path d="M13 16h6"/>',
  box: '<path d="M4 8.3 12 4l8 4.3v7.4L12 20l-8-4.3z"/><path d="M12 12.2 20 8M12 12.2 4 8M12 12.2V20"/>',
  eye: '<path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.6"/>',
  link: '<path d="M10 13.6a4.2 4.2 0 0 0 6 0l2.2-2.2a4.2 4.2 0 0 0-6-6L11 6.6"/><path d="M14 10.4a4.2 4.2 0 0 0-6 0l-2.2 2.2a4.2 4.2 0 0 0 6 6l1.2-1.2"/>',
}

/* 图标整体放大系数（D019）：所有调用点只写相对大小，实际像素由这里统一放大，
   这样新增图标时不会漏掉，也不会出现「文字大了、图标还是原来的」 */
const ICON_SCALE = 1.15

function Icon(props) {
  const inner = ICONS[props.name]
  if (!inner) return null
  const size = Math.round((props.size || 14) * ICON_SCALE)
  return h('svg', {
    className: 'ico' + (props.className ? ' ' + props.className : ''),
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: props.strokeWidth || 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': 'true',
    focusable: 'false',
    dangerouslySetInnerHTML: { __html: inner },
  })
}

/* ---------------- 宿主主题 ---------------- */

function readHostTheme() {
  if (typeof document === 'undefined') return 'dark'
  const root = document.documentElement
  const body = document.body
  const marks = [
    root && root.getAttribute('data-theme'),
    body && body.getAttribute('data-theme'),
    root && root.getAttribute('data-appearance'),
    body && body.getAttribute('data-appearance'),
    root && root.className,
    body && body.className,
  ]
  for (const mark of marks) {
    if (!mark) continue
    const s = String(mark)
    if (s.indexOf('light') >= 0) return 'light'
    if (s.indexOf('dark') >= 0) return 'dark'
  }
  try {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) return 'light'
  } catch (err) {
    /* 忽略 */
  }
  return 'dark'
}

function useHostTheme() {
  const [theme, setTheme] = React.useState(readHostTheme)
  React.useEffect(() => {
    let media = null
    try {
      media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null
    } catch (err) {
      media = null
    }
    const sync = () => setTheme(readHostTheme())
    const observer =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(sync)
        : null
    if (observer) {
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme', 'data-appearance', 'class'],
      })
      if (document.body) {
        observer.observe(document.body, {
          attributes: true,
          attributeFilter: ['data-theme', 'data-appearance', 'class'],
        })
      }
    }
    if (media && media.addEventListener) media.addEventListener('change', sync)
    sync()
    return () => {
      if (observer) observer.disconnect()
      if (media && media.removeEventListener) media.removeEventListener('change', sync)
    }
  }, [])
  return theme
}

/* ---------------- 视图数据整形 ---------------- */

/* 投影 schema 版本：宿主 buildView 的 v 必须与它一致，否则说明宿主还跑着旧代码（D018） */
const VIEW_VERSION = 7

const EMPTY_VIEW = { v: VIEW_VERSION, counters: null, runs: [] }

/* v2 里 run.steps 每一项就是一次调用；这里补上老组件用的 turn/step/calls 字段 */
function normalizeStep(step) {
  if (!step || typeof step !== 'object') return step
  if (Array.isArray(step.calls)) return step
  const parts = String(step.modelStep || '').split(':')
  if (!isNum(step.turn)) step.turn = Number(parts[0]) || 0
  if (!isNum(step.step)) step.step = Number(parts[1]) || 0
  if (!step.callId) step.callId = step.id
  // PTC（code 模式）下，一步是一段程序，真正干活的是它派发的子调用：
  // 把它们平铺在这个步骤的调用列表里，详情面板才能逐个查看。
  const children = Array.isArray(step.children) ? step.children : []
  step.calls = [step].concat(
    children.map((child) => ({
      callId: child.id || '',
      kind: 'sub',
      name: child.name || '',
      status: child.status || 'running',
      startTime: child.startTime || 0,
      durationMs: child.durationMs || 0,
      argsText: child.argsText || '',
      resultText: child.resultText || '',
      error: Boolean(child.error),
      modelStep: step.modelStep || '',
    })),
  )
  return step
}

/* 导出给「复制运行 JSON」用：去掉 normalizeStep 造成的自引用 */
function plainRun(run) {
  if (!run || typeof run !== 'object') return run
  const steps = (run.steps || []).map((step) => {
    const copy = {}
    for (const key of Object.keys(step)) {
      if (key === 'calls') continue
      copy[key] = step[key]
    }
    return copy
  })
  return Object.assign({}, run, { steps })
}

function normalizeView(view) {
  if (!view || typeof view !== 'object') return null
  if (!Array.isArray(view.runs)) return null
  for (const run of view.runs) {
    const steps = Array.isArray(run.steps) ? run.steps : []
    for (const step of steps) normalizeStep(step)
  }
  return view
}

function sortRuns(runs) {
  return runs.slice().sort((a, b) => (b.startTime || 0) - (a.startTime || 0))
}
