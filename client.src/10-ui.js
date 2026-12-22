/* ------------------------------------------------------------------ *
 * Skill Tracer · UI
 * 参照 demo 的信息结构与设计语言：侧栏运行历史 + 顶栏 + 画布 + 时间轴 + 详情抽屉
 * ------------------------------------------------------------------ */

const TABS = [
  { id: 'calls', labelKey: 'inspector.tab.calls', icon: 'terminal' },
  { id: 'output', labelKey: 'inspector.tab.output', icon: 'box' },
  { id: 'inputs', labelKey: 'inspector.tab.inputs', icon: 'eye' },
  { id: 'logs', labelKey: 'inspector.tab.logs', icon: 'clock' },
  { id: 'artifacts', labelKey: 'inspector.tab.artifacts', icon: 'file' },
]

function cx() {
  const out = []
  for (let i = 0; i < arguments.length; i += 1) {
    const v = arguments[i]
    if (v) out.push(v)
  }
  return out.join(' ')
}

/* 语言切换：locale 服务只换快照、翻译函数引用不变；订阅 revision 让整棵树重渲染 */
function useLocaleRevision() {
  const [revision, setRevision] = React.useState(() => stLocaleRevision())
  React.useEffect(() => {
    const service = ST_LOCALE_SERVICE
    if (!service || typeof service.subscribe !== 'function') return undefined
    const sync = () => setRevision(stLocaleRevision())
    sync()
    return service.subscribe(sync)
  }, [])
  return revision
}

function Pill(props) {
  const meta = props.meta || STAGE_META.success
  return h(
    'span',
    { className: 'pill ' + meta.pill },
    h(Icon, { name: meta.icon, size: 11 }),
    h('span', null, props.label || meta.label),
  )
}

function IconButton(props) {
  return h(
    'button',
    {
      type: 'button',
      className: 'icon-btn' + (props.className ? ' ' + props.className : ''),
      'aria-label': props.label,
      title: props.label,
      onClick: props.onClick,
      disabled: props.disabled,
    },
    h(Icon, { name: props.icon, size: props.size || 16 }),
  )
}

/* 步骤详情的输入 / 输出：文字一律完整渲染（数据层不再截断，D017），
 * 但框内最多露出 10 行，超出的部分在框内滚动；超过 10 行时给一个「展开全部」。
 * 限高写在样式里（.st-app .code-wrap .call-code），这里只负责量出是否溢出。 */
function Code(props) {
  const text = props.text == null ? '' : String(props.text)
  const body = text || props.empty || tr('common.empty')
  const ref = React.useRef(null)
  const [long, setLong] = React.useState(false)
  const [open, setOpen] = React.useState(false)

  // 换到别的步骤时把「展开」收回去，避免上一步的展开状态串到下一条调用
  React.useEffect(() => { setOpen(false) }, [body])

  React.useEffect(() => {
    const el = ref.current
    if (!el || open) return undefined
    const measure = () => setLong(el.scrollHeight - el.clientHeight > 2)
    measure()
    if (typeof ResizeObserver !== 'function') return undefined
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [body, open])

  return h(
    'div',
    { className: 'code-wrap' + (open ? ' is-open' : '') },
    h(
      'pre',
      {
        ref,
        className: 'call-code code-block' + (props.error ? ' code-block--error' : ''),
        tabIndex: long ? 0 : undefined,
      },
      body,
    ),
    long
      ? h(
          'button',
          {
            type: 'button',
            className: 'code-more',
            'aria-expanded': open ? 'true' : 'false',
            onClick: () => setOpen(!open),
          },
          h(Icon, { name: 'chevron', size: 11, className: 'code-more-ico' + (open ? ' is-open' : '') }),
          h('span', null, open ? tr('code.collapse') : tr('code.expand')),
        )
      : null,
  )
}

function CopyButton(props) {
  const [done, setDone] = React.useState(false)
  const copy = () => {
    const text = props.text == null ? '' : String(props.text)
    if (!text) return
    const done = () => {
      setDone(true)
      setTimeout(() => setDone(false), 1400)
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, () => undefined)
        return
      }
    } catch (err) {
      /* 忽略 */
    }
    try {
      const area = document.createElement('textarea')
      area.value = text
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.select()
      document.execCommand('copy')
      document.body.removeChild(area)
      done()
    } catch (err) {
      /* 忽略 */
    }
  }
  return h(
    'button',
    { type: 'button', className: 'btn btn--ghost btn--small' + (props.compact ? ' is-compact' : ''), onClick: copy, title: props.label || tr('common.copy') },
    h(Icon, { name: done ? 'check' : 'copy', size: 12 }),
    h('span', { className: 'btn-label' }, done ? tr('common.copied') : props.label || tr('common.copy')),
  )
}

function EmptyHint(props) {
  return h(
    'div',
    { className: 'empty-state' },
    h(Icon, { name: props.icon || 'box', size: 22 }),
    h('strong', null, props.title || tr('common.nothing')),
    props.text ? h('p', null, props.text) : null,
    props.action || null,
  )
}

/* ---------------- 侧栏：运行历史 ---------------- */

function RunItem(props) {
  const run = props.run
  const meta = RUN_META[runMeta(run)] || RUN_META.success
  return h(
    'button',
    {
      type: 'button',
      className: 'run-item',
      'aria-current': props.active ? 'true' : 'false',
      onClick: props.onClick,
      title: run.name + ' · ' + fmtClockSec(run.startTime),
    },
    h(
      'span',
      { className: 'run-top' },
      h(
        'span',
        { className: 'pill ' + meta.pill },
        h(Icon, { name: meta.icon, size: 11 }),
        h('span', null, meta.short),
      ),
      h('span', { className: 'run-time' }, fmtClock(run.startTime)),
    ),
    h('span', { className: 'run-title' }, run.name || tr('history.unknownSkill')),
    h('span', { className: 'run-meta' }, runMetaText(run)),
  )
}

function HistoryPanel(props) {
  const runs = props.runs
  const filters = [
    { id: 'all', label: tr('history.all'), count: runs.length },
    { id: 'success', label: tr('history.success'), count: runs.filter((r) => r.status === 'success').length },
    { id: 'loaded', label: tr('history.loaded'), count: runs.filter((r) => r.status === 'loaded').length },
    {
      id: 'attention',
      label: tr('history.attention'),
      count: runs.filter((r) => r.status === 'failed' || r.status === 'interrupted' || r.status === 'degraded').length,
    },
  ]
  const visible = runs.filter((run) => {
    if (props.filter === 'success') return run.status === 'success'
    if (props.filter === 'loaded') return run.status === 'loaded'
    if (props.filter === 'attention')
      return run.status === 'failed' || run.status === 'interrupted' || run.status === 'degraded'
    return true
  })
  const groups = []
  for (const run of visible) {
    const label = dayLabel(run.startTime, props.now)
    let group = groups[groups.length - 1]
    if (!group || group.label !== label) {
      group = { label, runs: [] }
      groups.push(group)
    }
    group.runs.push(run)
  }

  return h(
    'aside',
    { className: 'sidebar' },
    h(
      'div',
      { className: 'brand' },
      h('div', { className: 'brand-logo' }, h(Icon, { name: 'graph', size: 18 })),
      h(
        'div',
        { className: 'brand-text' },
        h('span', { className: 'brand-name' }, 'Skill Tracer'),
        h('span', { className: 'brand-sub' }, tr('history.brandSub')),
      ),
    ),
    h(
      'section',
      { className: 'skill-card' },
      h('span', { className: 'skill-mark' }, h(Icon, { name: 'route', size: 16 })),
      h(
        'div',
        { className: 'skill-info' },
        h('span', { className: 'eyebrow' }, tr('history.observing')),
        h('strong', null, tr('history.skillTitle')),
        h('span', { className: 'skill-ver' }, tr('history.readOnly', { session: props.sessionLabel || 'session' })),
      ),
    ),
    h(
      'div',
      { className: 'history-head' },
      h(
        'div',
        { className: 'history-title' },
        h('span', { className: 'eyebrow' }, tr('history.headEyebrow')),
        h('h2', null, tr('history.headTitle')),
      ),
      h('span', { className: 'count-badge' }, tr('history.runs', { n: runs.length })),
    ),
    h(
      'div',
      { className: 'history-filters' },
      filters.map((item) =>
        h(
          'button',
          {
            key: item.id,
            type: 'button',
            className: 'filter-chip',
            'aria-pressed': props.filter === item.id ? 'true' : 'false',
            onClick: () => props.onFilter(item.id),
          },
          item.label + ' ',
          h('span', null, String(item.count)),
        ),
      ),
    ),
    h(
      'div',
      { className: 'history-scroll od-scroll' },
      groups.length === 0
        ? h(EmptyHint, {
            icon: 'route',
            title: tr('history.emptyTitle'),
            text: props.runs.length === 0
              ? tr('history.emptyText')
              : tr('history.emptyFiltered'),
          })
        : groups.map((group) =>
            h(
              'div',
              { key: group.label, className: 'history-group' },
              h('div', { className: 'history-group-label' }, group.label),
              h(
                'div',
                { className: 'history-group-list' },
                group.runs.map((run) =>
                  h(RunItem, {
                    key: run.id,
                    run,
                    active: run.id === props.activeId,
                    onClick: () => props.onSelect(run.id),
                  }),
                ),
              ),
            ),
          ),
    ),
    h('div', { className: 'sidebar-foot' }, tr('history.foot', { version: ST_VERSION })),
  )
}

function runMeta(run) {
  return RUN_META[run && run.status] ? run.status : 'success'
}

/* ---------------- 顶栏 ---------------- */

/* 宿主投影版本与客户端不一致：说明 DSH 主进程还没加载新版插件（D018）。
   只刷新页面不会重载宿主插件，必须退出后重新打开 DSH。 */
function staleChip(staleV) {
  if (!isNum(staleV) || staleV === VIEW_VERSION) return null
  return h(
    'span',
    {
      className: 'ver-chip ver-chip--warn',
      title: tr('topbar.staleTitle', { host: staleV, client: VIEW_VERSION }),
    },
    tr('topbar.staleLabel', { host: staleV }),
  )
}

function TopBar(props) {
  const run = props.run
  const meta = run ? RUN_META[runMeta(run)] : null
  const doc = run && run.doc
  const badge = doc ? (doc.mode === 'flow' ? tr('topbar.flowSkill') : tr('topbar.outlineSkill')) : tr('topbar.noSkillDoc')
  const direct = Boolean(run && run.trigger === 'direct')
  const runLine = run
    ? direct
      ? tr('topbar.startedAt', { time: fmtClockSec(run.startTime) }) + (run.endTime ? ' · ' + tr('topbar.endedAt', { time: fmtClockSec(run.endTime) }) : '')
      : 'T' + run.turn + ' · S' + run.step + ' · ' + tr('topbar.startedAt', { time: fmtClockSec(run.startTime) }) +
        (run.endTime ? ' · ' + tr('topbar.endedAt', { time: fmtClockSec(run.endTime) }) : '')
    : ''
  return h(
    'header',
    { className: 'topbar' },
    run
      ? h(
          'div',
          { className: 'tb-context' },
          h(
            'div',
            { className: 'tb-line' },
            h('span', { className: 'tb-skill' }, run.name || tr('history.unknownSkill')),
            h('span', { className: 'ver-chip' }, badge),
            direct
              ? h('span', { className: 'ver-chip' }, tr('topbar.directCall'))
              : run.source === 'ptc'
                ? h('span', { className: 'ver-chip' }, tr('topbar.ptcCall'))
                : null,
            staleChip(props.staleV),
          ),
          h('span', { className: 'tb-run' }, runLine),
        )
      : h('div', { className: 'tb-context' }, h('span', { className: 'tb-skill' }, tr('tab.label'))),
    h(
      'div',
      { className: 'tb-actions' },
      meta ? h(Pill, { meta, label: meta.label }) : null,
      props.onRefresh
        ? h(
            'button',
            {
              type: 'button',
              className: 'btn btn--ghost btn--small',
              disabled: Boolean(props.refreshing),
              onClick: props.onRefresh,
              title: tr('topbar.refreshTitle'),
            },
            h(Icon, { name: 'retry', size: 12, className: props.refreshing ? 'is-spinning' : null }),
            h('span', { className: 'btn-label' }, props.refreshing ? tr('topbar.refreshing') : tr('topbar.refresh')),
          )
        : null,
      run && props.onInspectRun
        ? h(
            'button',
            { type: 'button', className: 'btn btn--ghost btn--small', onClick: () => props.onInspectRun(run) },
            h(Icon, { name: 'link', size: 12 }),
            h('span', { className: 'btn-label' }, tr('topbar.inspectRun')),
          )
        : null,
      run
        ? h(CopyButton, { label: tr('topbar.copyJson'), text: props.jsonText, compact: true })
        : null,
    ),
  )
}

/* ---------------- 画布 ---------------- */

/* 失败时的可读解释：哪一步挂了、错误原文。画布空着是最糟的体验。 */
function failureDetail(run) {
  const steps = (run && run.steps) || []
  const step = steps.find((s) => s.error) || null
  let text = ''
  if (step) {
    const child = (step.children || []).find((c) => c.error && c.resultText)
    text = (child && child.resultText) || step.resultText || ''
  }
  if (!text && run && run.status === 'interrupted') {
    text = tr('failure.interrupted')
  }
  if (!text && run && run.result) text = String(run.result)
  if (!text && step) text = tr('failure.noBody')
  return {
    step,
    index: step ? step.idx : null,
    label: step ? step.label || step.name : '',
    // 错误原文完整给出（D017）；弹窗内容区自己滚动，不再按 420 字符砍
    text: String(text || ''),
  }
}

function RunFailureModal(props) {
  const run = props.run
  if (!run || props.dismissed || (run.status !== 'failed' && run.status !== 'interrupted')) return null
  const detail = failureDetail(run)
  const head = detail.step
    ? tr(run.status === 'interrupted' ? 'failure.headInterruptedStep' : 'failure.headFailedStep', {
        n: detail.index,
        label: detail.label || tr('failure.unknownStep'),
      })
    : run.status === 'interrupted'
      ? tr('failure.headInterrupted')
      : tr('failure.headFailed')
  return h(
    'div',
    { className: 'run-modal', role: 'alertdialog', 'aria-label': head },
    h(
      'div',
      { className: 'run-modal-head' },
      h(Icon, { name: 'alert', size: 16, className: 'run-modal-ico' }),
      h('strong', null, head),
      props.onClose
        ? h(IconButton, { className: 'run-modal-close', icon: 'x', size: 16, label: tr('failure.close'), onClick: props.onClose })
        : null,
    ),
    detail.text ? h('div', { className: 'run-modal-scroll od-scroll' }, h('pre', null, detail.text)) : null,
    h(
      'div',
      { className: 'run-modal-foot' },
      props.onLocate
        ? h(
            'button',
            { type: 'button', className: 'btn btn--ghost btn--small', onClick: props.onLocate },
            h(Icon, { name: 'link', size: 12 }),
            h('span', { className: 'btn-label' }, tr('failure.locate')),
          )
        : null,
      props.onClose
        ? h('button', { type: 'button', className: 'btn btn--small run-modal-ok', onClick: props.onClose }, tr('failure.ok'))
        : null,
    ),
  )
}

/* 跑完但途中有工具报错：技能本身没失败，只在画布顶部给一条可关闭的琥珀色提示，
   不弹居中红框、不自动把详情跳到出错步骤（那会让人误以为整轮挂了）。 */
function RunDegradedNotice(props) {
  const run = props.run
  if (!run || run.status !== 'degraded' || props.dismissed) return null
  const errorSteps = (run.steps || []).filter((s) => s.error)
  const count = run.errorCount > 0 ? run.errorCount : errorSteps.length
  if (!count) return null
  const detail = failureDetail(run)
  const head = tr('degraded.head', { n: count })
  return h(
    'div',
    { className: 'run-notice', role: 'status', 'aria-label': head },
    h('span', { className: 'run-notice-ico' }, h(Icon, { name: 'alert', size: 14 })),
    h(
      'div',
      { className: 'run-notice-body' },
      h('strong', null, head),
      h(
        'p',
        null,
        detail.step
          ? tr('degraded.bodyStep', { n: detail.index, label: detail.label || tr('failure.unknownStep') })
          : tr('degraded.body'),
      ),
      detail.text ? h('pre', { className: 'run-notice-pre od-scroll' }, clip(detail.text, 160)) : null,
    ),
    h(
      'div',
      { className: 'run-notice-foot' },
      props.onLocate
        ? h(
            'button',
            { type: 'button', className: 'btn btn--ghost btn--small', onClick: props.onLocate },
            h(Icon, { name: 'link', size: 12 }),
            h('span', { className: 'btn-label' }, tr('degraded.locate')),
          )
        : null,
      props.onClose
        ? h(IconButton, { className: 'run-notice-close', icon: 'x', size: 15, label: tr('degraded.close'), onClick: props.onClose })
        : null,
    ),
  )
}

function Legend() {
  return h(
    'div',
    { className: 'canvas-legend', 'aria-hidden': 'true' },
    h('span', { className: 'legend-item' }, h('i', { className: 'legend-dot legend-dot--success' }), tr('legend.done')),
    h('span', { className: 'legend-item' }, h('i', { className: 'legend-dot legend-dot--retry' }), tr('legend.live')),
    h('span', { className: 'legend-item' }, h('i', { className: 'legend-dot legend-dot--skip' }), tr('legend.skipped')),
    h('span', { className: 'legend-item' }, h('i', { className: 'legend-dot legend-dot--failed' }), tr('legend.failed')),
    h('span', { className: 'legend-item' }, h('i', { className: 'legend-dot legend-dot--degraded' }), tr('legend.degraded')),
    h('span', { className: 'legend-item' }, h('i', { className: 'legend-dot legend-dot--info' }), tr('legend.info')),
  )
}

function nodeClassOf(item, selected, dim) {
  const cls = ['node']
  if (item.kind === 'start') cls.push('node--start')
  if (item.kind === 'end') cls.push('node--end')
  if (item.tone === 'skipped') cls.push('node--skipped')
  if (item.tone === 'failed') cls.push('node--failed')
  if (item.tone === 'retry') cls.push('node--retry')
  if (item.tone === 'live') cls.push('is-live')
  if (item.tone === 'pending') cls.push('is-pending')
  if (item.tone === 'info') cls.push('node--info')
  if (dim) cls.push('is-dim')
  if (selected) cls.push('is-selected')
  return cls.join(' ')
}

const NODE_TONE_KEY = {
  done: 'legend.done',
  live: 'legend.live',
  skipped: 'legend.skipped',
  failed: 'legend.failed',
  retry: 'legend.degraded',
  info: 'legend.info',
}

function NodeView(props) {
  const item = props.item
  const onPick = () => props.onSelect(item)
  const toneKey = NODE_TONE_KEY[item.tone] || 'stage.pending'
  const aria =
    (item.stage ? tr('node.stagePrefix', { n: item.stage.i + 1 }) : '') +
    item.title +
    tr('node.stateSep') +
    tr(toneKey) +
    (item.meta ? tr('node.metaSep', { meta: item.meta }) : '')
  return h(
    'button',
    {
      type: 'button',
      className: nodeClassOf(item, props.selected, props.dim),
      style: { left: item.x + 'px', top: item.y + 'px', width: item.w + 'px', height: item.h + 'px' },
      'aria-pressed': props.selected ? 'true' : 'false',
      'aria-label': aria,
      onClick: onPick,
      title: item.stage && item.stage.excerpt ? item.stage.excerpt : item.title,
    },
    h(
      'span',
      { className: 'node-content' },
      h(
        'span',
        { className: 'node-top' },
        item.index ? h('span', { className: 'node-index' }, item.index) : null,
        h(
          'span',
          { className: 'node-state' },
          h(Icon, {
            name:
              item.tone === 'info'
                ? 'box'
                : item.tone === 'skipped' || item.tone === 'pending'
                  ? 'skip'
                  : item.tone === 'live'
                    ? 'clock'
                    : item.tone === 'failed'
                      ? 'alert'
                      : item.tone === 'retry'
                        ? 'alert'
                        : 'check',
            size: 12,
          }),
        ),
      ),
      h('span', { className: 'node-title' }, item.title),
      h('span', { className: 'node-meta' }, item.meta || ''),
    ),
  )
}

function GraphView(props) {
  const ctl = props.controller
  const wrapRef = React.useRef(null)
  const stageRef = React.useRef(null)
  const blankRef = React.useRef(props.onBlank)
  blankRef.current = props.onBlank
  const useIso = React.useLayoutEffect || React.useEffect
  /* 舞台尺寸固定（设计宽度 STAGE_W），显示大小全部交给缩放/平移 —— 与 demo 的定尺寸舞台一致 */
  /* 语言切换后 layoutRun 生成的节点标题 / meta 要重算：t 引用稳定，靠 locale revision 触发 */
  const graph = React.useMemo(() => layoutRun(props.run, STAGE_W), [props.run, props.t, props.localeRev])

  useIso(() => {
    ctl.viewport = wrapRef.current
    ctl.stage = stageRef.current
    ctl.size = { w: graph.width, h: graph.height }
    ctl.apply()
    return () => {
      ctl.viewport = null
      ctl.stage = null
    }
  }, [ctl, graph.width, graph.height])

  /* 换 run / 图尺寸变了：回到「适应窗口」 */
  React.useEffect(() => {
    ctl.reset()
  }, [ctl, props.run && props.run.id, graph.width, graph.height])

  /* 画布可用区域变化：没手动调过就重新适应，调过就只夹住越界的平移 */
  React.useEffect(() => {
    const node = wrapRef.current
    if (!node || typeof ResizeObserver === 'undefined') return undefined
    let raf = 0
    const measure = () => {
      let box = node.getBoundingClientRect()
      /* 兜底：宿主布局把画布压扁时，自己给一个可用高度，保证步骤图永远可见 */
      if (box.width > 0 && box.height < 180) {
        node.style.height = Math.round(Math.max(280, Math.min(560, window.innerHeight * 0.44))) + 'px'
        box = node.getBoundingClientRect()
      }
      if (!box.width || !box.height) return
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => ctl.refitOrKeep())
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
    }
  }, [ctl])

  /* 拖动平移 / 双指缩放 / 滚轮缩放 / 键盘 */
  React.useEffect(() => {
    const node = wrapRef.current
    if (!node) return undefined
    const pointers = new Map()
    let pinch = null
    let drag = null
    let suppressClick = false
    const suppressNextClick = () => {
      suppressClick = true
      window.setTimeout(() => {
        suppressClick = false
      }, 0)
    }
    const onPointerDown = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (pointers.size === 1) {
        pinch = null
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY, panX: ctl.state.panX, panY: ctl.state.panY, moved: false }
      } else if (pointers.size === 2) {
        const pts = Array.from(pointers.values())
        pinch = {
          dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1,
          cx: (pts[0].x + pts[1].x) / 2,
          cy: (pts[0].y + pts[1].y) / 2,
          zoom: ctl.state.zoom,
          panX: ctl.state.panX,
          panY: ctl.state.panY,
        }
        if (drag && drag.moved) suppressNextClick()
        drag = null
        node.classList.remove('is-dragging')
      }
    }
    const onPointerMove = (e) => {
      if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (pinch && pointers.size >= 2) {
        const pts = Array.from(pointers.values())
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1
        const cx = (pts[0].x + pts[1].x) / 2
        const cy = (pts[0].y + pts[1].y) / 2
        const rect = node.getBoundingClientRect()
        const vcX = rect.left + rect.width / 2
        const vcY = rect.top + rect.height / 2
        const next = clampNum(pinch.zoom * (dist / pinch.dist), ZOOM_MIN, ZOOM_MAX)
        const k = next / pinch.zoom
        ctl.state.zoom = next
        ctl.state.panX = (pinch.cx - vcX) - (pinch.cx - vcX - pinch.panX) * k + (cx - pinch.cx)
        ctl.state.panY = (pinch.cy - vcY) - (pinch.cy - vcY - pinch.panY) * k + (cy - pinch.cy)
        ctl.state.userAdjusted = true
        ctl.clampPan()
        ctl.apply()
        return
      }
      if (!drag || e.pointerId !== drag.id) return
      const dx = e.clientX - drag.x
      const dy = e.clientY - drag.y
      if (!drag.moved) {
        if (Math.abs(dx) + Math.abs(dy) < 5) return
        drag.moved = true
        node.classList.add('is-dragging')
      }
      ctl.state.panX = drag.panX + dx
      ctl.state.panY = drag.panY + dy
      ctl.state.userAdjusted = true
      ctl.clampPan()
      ctl.apply()
    }
    const endDrag = (e) => {
      pointers.delete(e.pointerId)
      if (pinch) {
        suppressNextClick()
        if (pointers.size < 2) pinch = null
        if (pointers.size === 1) {
          const rest = Array.from(pointers.entries())[0]
          drag = { id: rest[0], x: rest[1].x, y: rest[1].y, panX: ctl.state.panX, panY: ctl.state.panY, moved: true }
          return
        }
      }
      if (!drag || e.pointerId !== drag.id) return
      const moved = drag.moved
      drag = null
      node.classList.remove('is-dragging')
      if (moved) suppressNextClick()
    }
    const onClickCapture = (e) => {
      if (suppressClick) {
        e.stopPropagation()
        e.preventDefault()
        suppressClick = false
      }
    }
    const onClick = (e) => {
      if (e.target && e.target.closest && e.target.closest('.node')) return
      if (blankRef.current) blankRef.current()
    }
    const onWheel = (e) => {
      e.preventDefault()
      const unit = e.deltaMode === 1 ? 16 : 1
      const dy = e.deltaY * unit
      const factor = clampNum(e.ctrlKey ? -dy * 0.012 : -dy * 0.0016, -0.6, 0.6)
      ctl.setZoom(ctl.state.zoom * Math.exp(factor), { x: e.clientX, y: e.clientY })
    }
    const onKeyDown = (e) => {
      if (e.target !== node) return
      const step = e.shiftKey ? 96 : 40
      if (e.key === 'ArrowLeft') ctl.state.panX -= step
      else if (e.key === 'ArrowRight') ctl.state.panX += step
      else if (e.key === 'ArrowUp') ctl.state.panY -= step
      else if (e.key === 'ArrowDown') ctl.state.panY += step
      else if (e.key === '+' || e.key === '=') {
        e.preventDefault()
        ctl.zoomIn()
        return
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault()
        ctl.zoomOut()
        return
      } else if (e.key === '0') {
        e.preventDefault()
        ctl.fit()
        return
      } else return
      e.preventDefault()
      ctl.state.userAdjusted = true
      ctl.clampPan()
      ctl.apply()
    }
    const onBlur = () => {
      pointers.clear()
      pinch = null
      drag = null
      node.classList.remove('is-dragging')
    }
    node.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', endDrag)
    window.addEventListener('pointercancel', endDrag)
    node.addEventListener('click', onClickCapture, true)
    node.addEventListener('click', onClick)
    node.addEventListener('wheel', onWheel, { passive: false })
    node.addEventListener('keydown', onKeyDown)
    window.addEventListener('blur', onBlur)
    return () => {
      node.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', endDrag)
      window.removeEventListener('pointercancel', endDrag)
      node.removeEventListener('click', onClickCapture, true)
      node.removeEventListener('click', onClick)
      node.removeEventListener('wheel', onWheel)
      node.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('blur', onBlur)
      node.classList.remove('is-dragging')
    }
  }, [ctl])

  const selectedIndex = props.selectedKey
    ? graph.items.findIndex((item) => item.id === selectionNodeId(props.selectedKey))
    : -1
  const focus = props.focusOnly && selectedIndex >= 0 ? focusSet(graph, selectedIndex) : null

  return h(
    'div',
    {
      className: 'flow-viewport od-scroll',
      ref: wrapRef,
      tabIndex: 0,
      role: 'group',
      'aria-label': tr('canvas.aria'),
      'data-gw': graph.width,
      'data-gh': graph.height,
    },
    h(
      'div',
      { className: 'stage-wrap' },
      h(
        'div',
        {
          className: 'flow-stage',
          ref: stageRef,
          style: { width: graph.width + 'px', height: graph.height + 'px' },
        },
        h(
          'svg',
          {
            className: 'edge-layer',
            width: graph.width,
            height: graph.height,
            viewBox: '0 0 ' + graph.width + ' ' + graph.height,
            'aria-hidden': 'true',
          },
          h(ArrowDefs),
          h(
            'g',
            { className: 'edge-lines' },
            graph.edges.map((edge) => {
              const hot = focus !== null && edge.from.id === selectionNodeId(props.selectedKey)
              const dim = focus !== null && !(focus.has(edge.from.id) && focus.has(edge.to.id))
              return h('path', {
                key: edge.id,
                className: cx('edge', 'edge--' + edge.tone, hot && 'is-hot', dim && 'is-dim'),
                d: edgePath(edge.from, edge.to),
              })
            }),
          ),
          h(
            'g',
            { className: 'edge-flows' },
            graph.edges.map((edge) =>
              edge.tone === 'skip'
                ? null
                : h('path', {
                    key: edge.id + 'f',
                    className: cx(
                      'edge-flow',
                      'edge-flow--' +
                        (edge.tone === 'fail'
                          ? 'fail'
                          : edge.tone === 'retry'
                            ? 'retry'
                            : edge.tone === 'active'
                              ? 'active'
                              : 'main'),
                      focus !== null && !(focus.has(edge.from.id) && focus.has(edge.to.id)) && 'is-dim',
                    ),
                    d: edgePath(edge.from, edge.to),
                  }),
            ),
          ),
        ),
        h(
          'div',
          { className: 'node-layer' },
          graph.items.map((item) =>
            h(NodeView, {
              key: item.id,
              item,
              selected: props.selectedKey === itemSelectionKey(item),
              dim: focus !== null && !focus.has(item.id),
              onSelect: props.onSelect,
            }),
          ),
        ),
      ),
    ),
    h(Legend),
    h('div', { className: 'pan-hint' }, tr('canvas.panHint')),
  )
}

function itemSelectionKey(item) {
  if (item.kind === 'stage') return 'stage:' + item.stage.i
  if (item.kind === 'step') return 'step:' + item.step.id
  if (item.kind === 'chapter') return 'chapter:' + item.stage.i
  return 'node:' + item.id
}

function selectionNodeId(key) {
  if (!key) return null
  const parts = String(key).split(':')
  if (parts[0] === 'stage') return 'stage-' + parts[1]
  if (parts[0] === 'step') return 'step-' + parts.slice(1).join(':')
  if (parts[0] === 'chapter') return 'chapter-' + parts[1]
  return key
}

function focusSet(graph, index) {
  const set = new Set()
  for (let i = 0; i <= index; i += 1) set.add(graph.items[i].id)
  for (let i = index; i < graph.items.length; i += 1) set.add(graph.items[i].id)
  return set
}

/* ---------------- 时间轴 ---------------- */

function Timeline(props) {
  const run = props.run
  const total = Math.max(1, run.durationMs || 1)
  const steps = run.steps || []
  const start = run.startTime || 0
  return h(
    'section',
    { className: 'timeline', 'aria-label': tr('timeline.aria') },
    h(
      'div',
      { className: 'tl-head' },
      h(
        'div',
        { className: 'tl-title' },
        h('span', { className: 'eyebrow' }, tr('timeline.title')),
        h(
          'h2',
          { className: 'tl-total' },
          tr('timeline.total', { dur: fmtDur(run.durationMs) }) +
            ' · ' +
            (run.callTotal && run.callTotal > steps.length
              ? tr('timeline.retained', { kept: steps.length, total: run.callTotal })
              : tr('timeline.steps', { n: steps.length })),
        ),
      ),
      h(
        'div',
        { className: 'tl-controls' },
        h('span', { className: 'tl-time' }, fmtClockSec(run.startTime) + ' → ' + (run.endTime ? fmtClockSec(run.endTime) : tr('timeline.running'))),
      ),
    ),
    h(
      'div',
      { className: 'tl-body' },
      h(
        'div',
        { className: 'tl-labels' },
        steps.map((step, stepIndex) =>
          h(
            'button',
            {
              key: step.id,
              type: 'button',
              className: cx('tl-label', props.selectedKey === 'step:' + step.id && 'is-active'),
              title:
                step.name +
                ' · ' +
                fmtDur(step.durationMs) +
                (step.modelStep ? ' · S' + step.modelStep : '') +
                (step.error ? (run.status === 'degraded' ? tr('timeline.error') : tr('timeline.failed')) : ''),
              onClick: () => props.onSelectStep(step),
            },
            String(step.idx || stepIndex + 1).padStart(2, '0') + ' ' + clip(step.label || step.name || tr('timeline.stepFallback'), 16),
          ),
        ),
      ),
      h(
        'div',
        { className: 'tl-tracks' },
        steps.map((step) => {
          const offset = Math.max(0, (step.startTime || start) - start)
          const dur = Math.max(step.durationMs || 0, total * 0.012)
          const failed = step.error === true || step.status === 'failed'
          /* 跑完但途中有报错的运行：报错步骤用琥珀色，不当成整轮失败 */
          const soft = failed && run.status === 'degraded'
          return h(
            'div',
            { key: step.id, className: 'tl-row' },
            h('button', {
              type: 'button',
              className: cx(
                'tl-bar',
                failed && (soft ? 'tl-bar--retry' : 'tl-bar--failed'),
                props.selectedKey === 'step:' + step.id && 'is-active',
              ),
              style: {
                left: (offset / total) * 100 + '%',
                width: (dur / total) * 100 + '%',
              },
              'aria-label': (step.name || tr('timeline.callFallback')) + tr('node.stateSep') + fmtDur(step.durationMs),
              onClick: () => props.onSelectStep(step),
            }),
          )
        }),
      ),
    ),
  )
}

/* ---------------- 详情抽屉 ---------------- */

function stageCallList(run, selection) {
  if (!selection) return []
  if (selection.kind === 'stage') {
    const item = (run.stages || []).find((s) => s.i === selection.i)
    return stageStats(run, item, selection.i).calls
  }
  if (selection.kind === 'step') {
    const step = (run.steps || []).find((s) => s.id === selection.stepId)
    return (step && step.calls) || []
  }
  return []
}

function CallsPanel(props) {
  const calls = props.calls
  if (!calls.length) {
    return h(EmptyHint, {
      icon: 'terminal',
      title: tr('panel.calls.emptyTitle'),
      text: props.emptyText || tr('panel.calls.emptyText'),
    })
  }
  return h(
    'div',
    { className: 'call-list' },
    calls.map((call) => {
      const kind = CALL_KIND[call.kind] || CALL_KIND.tool
      return h(
        'div',
        { key: call.callId, className: 'call-card' },
        h(
          'div',
          { className: 'call-head' },
          h('span', { className: 'call-kind ' + kind.cls }, h(Icon, { name: call.kind === 'tool' ? 'terminal' : call.kind === 'sub' ? 'branch' : 'box', size: 12 }), h('span', null, kind.label)),
          h(
            'span',
            { className: 'call-head-right' },
            h('span', { className: 'call-dur' }, fmtDur(call.durationMs)),
            call.error
              ? h('span', { className: 'call-status is-fail' }, 'FAIL')
              : h('span', { className: 'call-status' }, call.status === 'running' ? 'RUN' : 'OK'),
            props.onInspect ? h(IconButton, { icon: 'link', size: 13, label: tr('panel.inspectCall'), onClick: () => props.onInspect(call.callId) }) : null,
          ),
        ),
        h('code', { className: 'call-name' }, call.name || tr('panel.unnamedCall')),
        h(
          'div',
          { className: 'call-io' },
          h(
            'div',
            { className: 'call-io-head' },
            h('span', { className: 'call-io-label' }, tr('panel.input')),
            h(CopyButton, { text: call.argsText, label: tr('panel.copyInput') }),
          ),
          h(Code, { text: call.argsText, empty: tr('panel.noArgs') }),
        ),
        h(
          'div',
          { className: 'call-io' },
          h(
            'div',
            { className: 'call-io-head' },
            h('span', { className: 'call-io-label' }, tr('panel.output')),
            h(CopyButton, { text: call.resultText, label: tr('panel.copyOutput') }),
          ),
          h(Code, { text: call.resultText, error: call.error, empty: tr('panel.noOutput') }),
        ),
      )
    }),
  )
}

function OutputPanel(props) {
  const run = props.run
  const calls = props.calls
  const blocks = []
  if (calls.length) {
    for (const call of calls) {
      if (!call.resultText) continue
      blocks.push(
        h(
          'div',
          { key: call.callId, className: 'insp-block' },
          h(
            'div',
            { className: 'call-io-head' },
            h('span', { className: 'call-io-label' }, tr('panel.callOutput', { name: call.name })),
            h(CopyButton, { text: call.resultText }),
          ),
          h(Code, { text: call.resultText, error: call.error }),
        ),
      )
    }
  }
  if (props.selection && props.selection.kind === 'stage' && props.selection.isLast && run.result) {
    blocks.push(
      h(
        'div',
        { key: 'skill-result', className: 'insp-block' },
        h(
          'div',
          { className: 'call-io-head' },
          h('span', { className: 'call-io-label' }, tr('panel.skillResult')),
          h(CopyButton, { text: run.result.excerpt }),
        ),
        h(Code, { text: run.result.excerpt, error: run.result.error }),
      ),
    )
  }
  if (!blocks.length) {
    return h(EmptyHint, { icon: 'box', title: tr('panel.noOutputPreview'), text: tr('panel.noOutputYet') })
  }
  return h('div', { className: 'insp-blocks' }, blocks)
}

function InputsPanel(props) {
  const run = props.run
  const calls = props.calls
  const blocks = []
  if (props.selection && props.selection.kind === 'stage') {
    blocks.push(
      h(
        'div',
        { key: 'skill-args', className: 'insp-block' },
        h('div', { className: 'call-io-head' }, h('span', { className: 'call-io-label' }, tr('panel.skillArgs'))),
        h(Code, { text: run.argsText, empty: tr('panel.noArgs') }),
      ),
    )
  }
  for (const call of calls) {
    blocks.push(
      h(
        'div',
        { key: call.callId, className: 'insp-block' },
        h(
          'div',
          { className: 'call-io-head' },
          h('span', { className: 'call-io-label' }, tr('panel.callInput', { name: call.name })),
          h(CopyButton, { text: call.argsText }),
        ),
        h(Code, { text: call.argsText, empty: tr('panel.noArgs') }),
      ),
    )
  }
  return h('div', { className: 'insp-blocks' }, blocks)
}

function LogsPanel(props) {
  const run = props.run
  const calls = props.calls
  const lines = []
  if (props.selection && props.selection.kind === 'stage') {
    lines.push({ time: run.startTime, lvl: 'info', text: tr('panel.logSkillStart', { name: run.name || '?' }) })
  }
  for (const call of calls) {
    lines.push({
      time: call.startTime || run.startTime,
      lvl: call.error ? 'err' : 'info',
      text: '→ ' + (call.name || '?') + ' (' + call.kind + ')' + (call.durationMs ? ' · ' + fmtDur(call.durationMs) : ''),
    })
    if (call.error) {
      lines.push({
        time: call.endTime || run.startTime,
        lvl: 'err',
        /* 跑完但途中有报错的运行：说「报错」不说「失败」，免得被读成整轮失败 */
        text: tr(run.status === 'degraded' ? 'panel.logCallError' : 'panel.logCallFailed', { text: clip(call.resultText || '', 160) }),
      })
    }
  }
  if (run.result && run.result.error) {
    lines.push({ time: run.endTime || run.startTime, lvl: 'err', text: tr('panel.logRunFailed', { text: clip(run.result.excerpt || '', 200) }) })
  }
  if (!lines.length) {
    return h(EmptyHint, { icon: 'clock', title: tr('panel.noLogs'), text: tr('panel.noLogsText') })
  }
  return h(
    'div',
    { className: 'log-list' },
    lines.map((line, i) =>
      h(
        'div',
        { key: i, className: 'log-line' },
        h('span', { className: 'log-time' }, fmtClockSec(line.time)),
        h('span', { className: cx('log-lvl', line.lvl === 'err' ? 'lvl-err' : 'lvl-info') }, line.lvl === 'err' ? 'ERR' : 'INFO'),
        h('span', { className: 'log-text' }, line.text),
      ),
    ),
  )
}

function ArtifactsPanel(props) {
  const paths = artifactsOf(props.calls.map((call) => call.resultText))
  if (!paths.length) {
    return h(EmptyHint, {
      icon: 'file',
      title: tr('panel.noArtifacts'),
      text: tr('panel.noArtifactsText'),
    })
  }
  return h(
    'div',
    { className: 'artifact-list' },
    paths.map((path) =>
      h(
        'div',
        { key: path, className: 'artifact-row' },
        h(Icon, { name: 'file', size: 13 }),
        h('code', { className: 'artifact-path' }, path),
        h(CopyButton, { text: path, label: tr('panel.copyPath') }),
      ),
    ),
  )
}

function ChapterPanel(props) {
  const isOutlineDoc = props.mode === 'outline'
  const stage = props.stage
  if (!stage) return null
  return h(
    'div',
    { className: 'insp-blocks' },
    h(
      'div',
      { className: 'insp-block' },
      h('div', { className: 'call-io-head' }, h('span', { className: 'call-io-label' }, tr('panel.sectionSummary'))),
      h(Code, { text: stage.excerpt, empty: tr('panel.sectionEmpty') }),
    ),
    h(
      'div',
      { className: 'insp-block' },
      h('div', { className: 'call-io-head' }, h('span', { className: 'call-io-label' }, tr('panel.sectionInfo'))),
      h(
        'dl',
        { className: 'kv-list' },
        h('div', { className: 'kv' }, h('dt', null, tr('panel.sectionChars')), h('dd', null, String(stage.chars))),
        h('div', { className: 'kv' }, h('dt', null, tr('panel.numberedSection')), h('dd', null, stage.numbered ? tr('panel.yes') : tr('panel.no'))),
        h('div', { className: 'kv' }, h('dt', null, tr('panel.role')), h('dd', null, stage.role === 'reference' ? tr('panel.roleReference') : tr('panel.roleStep'))),
      ),
    ),
    stage.keywords && stage.keywords.length && !isOutlineDoc
      ? h(
          'div',
          { className: 'insp-block' },
          h('div', { className: 'call-io-head' }, h('span', { className: 'call-io-label' }, tr('panel.keywords'))),
          h(
            'div',
            { className: 'chip-row' },
            chapterKeywords(stage.keywords).map((kw) => h('span', { key: kw, className: 'filter-chip is-static' }, kw)),
          ),
        )
      : null,
    h('p', { className: 'insp-note' }, tr('panel.outlineNote')),
  )
}

/* 详情抽屉左侧把手：拖动改宽度（直接写 DOM，松开才回写状态），双击 / Home 复位 */
function InspResize(props) {
  const ref = React.useRef(null)
  const cb = React.useRef(props)
  cb.current = props
  React.useEffect(() => {
    const handle = ref.current
    const aside = props.asideRef && props.asideRef.current
    if (!handle || !aside) return undefined
    let drag = null
    const clampW = (w) => Math.round(clampNum(w, props.minW || 320, props.maxW || 1200))
    const onDown = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return
      e.preventDefault()
      drag = { id: e.pointerId, x: e.clientX, w: aside.getBoundingClientRect().width }
      try {
        handle.setPointerCapture(e.pointerId)
      } catch (err) {
        /* 某些宿主环境不支持指针捕获，忽略即可 */
      }
      handle.classList.add('is-active')
      document.body.classList.add('is-resizing')
    }
    const onMove = (e) => {
      if (!drag || e.pointerId !== drag.id) return
      const next = clampW(drag.w + (drag.x - e.clientX))
      aside.style.width = next + 'px'
      handle.setAttribute('aria-valuenow', String(next))
    }
    const onUp = (e) => {
      if (!drag || e.pointerId !== drag.id) return
      drag = null
      handle.classList.remove('is-active')
      document.body.classList.remove('is-resizing')
      try {
        handle.releasePointerCapture(e.pointerId)
      } catch (err) {
        /* 同上 */
      }
      const cur = Math.round(aside.getBoundingClientRect().width)
      if (cb.current.onCommit) cb.current.onCommit(cur)
    }
    const onDbl = () => {
      if (cb.current.onReset) cb.current.onReset()
    }
    const onKey = (e) => {
      const cur = aside.getBoundingClientRect().width
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        if (cb.current.onCommit) cb.current.onCommit(clampW(cur + 24))
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        if (cb.current.onCommit) cb.current.onCommit(clampW(cur - 24))
      } else if (e.key === 'Home') {
        e.preventDefault()
        if (cb.current.onReset) cb.current.onReset()
      }
    }
    handle.addEventListener('pointerdown', onDown)
    handle.addEventListener('pointermove', onMove)
    handle.addEventListener('pointerup', onUp)
    handle.addEventListener('pointercancel', onUp)
    handle.addEventListener('dblclick', onDbl)
    handle.addEventListener('keydown', onKey)
    return () => {
      handle.removeEventListener('pointerdown', onDown)
      handle.removeEventListener('pointermove', onMove)
      handle.removeEventListener('pointerup', onUp)
      handle.removeEventListener('pointercancel', onUp)
      handle.removeEventListener('dblclick', onDbl)
      handle.removeEventListener('keydown', onKey)
      handle.classList.remove('is-active')
      document.body.classList.remove('is-resizing')
    }
  }, [props.minW, props.maxW])
  return h('div', {
    ref,
    className: 'insp-resize',
    role: 'separator',
    tabIndex: 0,
    'aria-orientation': 'vertical',
    'aria-label': tr('inspector.resizeAria'),
    'aria-valuemin': props.minW,
    'aria-valuemax': props.maxW,
    'aria-valuenow': props.width,
  })
}
function Inspector(props) {
  const run = props.run
  const selection = props.selection
  const asideRef = React.useRef(null)
  const resizeProps = {
    asideRef,
    minW: props.minW,
    maxW: props.maxW,
    width: props.width,
    onCommit: props.onCommitWidth,
    onReset: props.onResetWidth,
  }
  const widthStyle = props.width ? { width: props.width + 'px' } : undefined
  const tabState = React.useState('calls')
  const tab = tabState[0]
  const setTab = tabState[1]
  React.useEffect(() => {
    setTab('calls')
  }, [props.selectionKey])

  if (!run || !selection) {
    return h(
      'aside',
      {
        className: 'inspector' + (props.open ? ' is-open' : ''),
        'aria-label': tr('inspector.title'),
        ref: asideRef,
        style: widthStyle,
      },
      h(InspResize, resizeProps),
      h(
        'div',
        { className: 'insp-head' },
        h('span', { className: 'eyebrow' }, tr('inspector.title')),
        h(IconButton, { className: 'insp-close', icon: 'x', size: 18, label: tr('inspector.close'), onClick: props.onClose }),
      ),
      h('div', { className: 'insp-scroll od-scroll' }, h(EmptyHint, { icon: 'eye', title: tr('inspector.emptyTitle'), text: tr('inspector.emptyText') })),
    )
  }

  const calls = stageCallList(run, selection)
  const isChapter = selection.kind === 'chapter'
  const stage = isChapter ? (run.doc.stages || []).find((s) => s.i === selection.i) : null
  const stageMap = selection.kind === 'stage' ? (run.stages || []).find((s) => s.i === selection.i) : null
  const step = selection.kind === 'step' ? (run.steps || []).find((s) => s.id === selection.stepId) : null

  let tone = 'done'
  let label = ''
  let title = ''
  let summary = ''
  let dur = 0
  let tokensIn = 0
  let tokensOut = 0

  if (selection.kind === 'stage') {
    const stats = stageStats(run, stageMap, selection.i)
    tone = stageTone(stageMap, run.status !== 'running')
    const inferred = Boolean(stageMap && stageMap.confidence === 'inferred')
    label =
      tr('inspector.stageLabel', {
        n: selection.i + 1,
        total: (run.doc.stages || []).filter((s) => s.role !== 'reference').length,
      }) + (inferred ? tr('inspector.inferred') : '')
    title = (stageMap && stageMap.title) || (stage && stage.title) || ''
    dur = stats.dur
    tokensIn = stats.tokensIn
    tokensOut = stats.tokensOut
    const bits = [
      (stage && stage.excerpt) ||
        (tone === 'skipped' ? tr('inspector.stageSkipped') : tr('inspector.stageEvidence')),
    ]
    if (stats.calls.length) bits.push(tr('inspector.evidenceCalls', { n: stats.calls.length }))
    if (inferred) bits.push(tr('inspector.inferredNote'))
    summary = bits.join(tr('common.listSep'))
  } else if (selection.kind === 'step') {
    tone = step.status === 'done' ? 'done' : step.status === 'running' ? 'live' : 'failed'
    const kind = (CALL_KIND[step.kind] || CALL_KIND.tool).label
    label = tr('inspector.stepLabel', { n: step.idx, total: (run.steps || []).length })
    title = step.label || step.name
    dur = step.durationMs || 0
    tokensIn = (step.tokens && step.tokens.input) || 0
    tokensOut = (step.tokens && step.tokens.output) || 0
    summary =
      kind +
      (step.modelStep ? ' · S' + step.modelStep : '') +
      tr('inspector.stepDuration', { dur: fmtDur(step.durationMs) }) +
      (step.error ? (run.status === 'degraded' ? tr('inspector.stepError') : tr('inspector.stepFailed')) : '')
  } else {
    tone = 'info'
    label = tr('inspector.chapterLabel', { n: selection.i + 1 })
    title = (stage && stage.title) || ''
    // 摘要已在 ChapterPanel 的「章节摘要」里展示，避免头部重复
    summary = ''
  }

  const meta = STAGE_META[tone] || STAGE_META.done
  const counts = isChapter
    ? {}
    : {
        calls: calls.length,
        output: calls.filter((c) => c.resultText).length,
        inputs: calls.filter((c) => c.argsText).length + (selection.kind === 'stage' ? 1 : 0),
        logs: calls.length + (run.result && run.result.error ? 1 : 0),
        artifacts: artifactsOf(calls.map((c) => c.resultText)).length,
      }

  const content =
    isChapter
      ? h(ChapterPanel, { stage, mode: run.doc && run.doc.mode })
      : tab === 'calls'
        ? h(CallsPanel, { calls, onInspect: props.onInspectCall, emptyText: selection.kind === 'stage' ? undefined : tr('panel.calls.emptyStep') })
        : tab === 'output'
          ? h(OutputPanel, {
              run,
              calls,
              selection: selection.kind === 'stage' ? { kind: 'stage', isLast: selection.isLast } : selection,
            })
          : tab === 'inputs'
            ? h(InputsPanel, { run, calls, selection })
            : tab === 'logs'
              ? h(LogsPanel, { run, calls, selection })
              : h(ArtifactsPanel, { calls })

  return h(
    'aside',
    {
      className: 'inspector' + (props.open ? ' is-open' : ''),
      'aria-label': tr('inspector.title'),
      ref: asideRef,
      style: widthStyle,
    },
    h(InspResize, resizeProps),
    h(
      'div',
      { className: 'insp-head' },
      h('span', { className: 'eyebrow' }, tr('inspector.title')),
      h(IconButton, { className: 'insp-close', icon: 'x', size: 18, label: tr('inspector.close'), onClick: props.onClose }),
    ),
    h(
      'div',
      { className: 'insp-scroll od-scroll' },
      h(
        'div',
        { className: 'insp-title-row' },
        h(
          'div',
          null,
          h('div', { className: 'insp-stage' }, label),
          h('h2', { className: 'insp-title' }, title),
        ),
        h(Pill, { meta: { pill: meta.pill, icon: meta.icon, label: meta.label } }),
      ),
      h('p', { className: 'insp-summary' }, summary),
      isChapter
        ? null
        : h(
            'div',
            { className: 'insp-stats' },
            h('div', { className: 'insp-stat' }, h('span', { className: 'k' }, tr('inspector.duration')), h('span', { className: 'v' }, fmtDur(dur))),
            h('div', { className: 'insp-stat' }, h('span', { className: 'k' }, tr('inspector.tokensIn')), h('span', { className: 'v' }, fmtTok(tokensIn))),
            h('div', { className: 'insp-stat' }, h('span', { className: 'k' }, tr('inspector.tokensOut')), h('span', { className: 'v' }, fmtTok(tokensOut))),
          ),
      isChapter
        ? content
        : h(
            'div',
            null,
            h(
              'div',
              { className: 'insp-tabs', role: 'tablist', 'aria-label': tr('inspector.tabsAria') },
              TABS.map((item) =>
                h(
                  'button',
                  {
                    key: item.id,
                    type: 'button',
                    role: 'tab',
                    className: 'insp-tab',
                    'aria-selected': tab === item.id ? 'true' : 'false',
                    onClick: () => setTab(item.id),
                  },
                  tr(item.labelKey),
                  counts[item.id] ? h('span', { className: 'tab-count' }, String(counts[item.id])) : null,
                ),
              ),
            ),
            h('div', { className: 'insp-panel', role: 'tabpanel' }, content),
          ),
    ),
  )
}

/* ---------------- 主视图 ---------------- */

const INSP_MIN_W = 320
const INSP_DEFAULT_W = 672
const INSP_STORE_KEY = 'skill-tracer-insp-w'

function readInspWidth() {
  try {
    const raw = window.localStorage.getItem(INSP_STORE_KEY)
    const n = raw ? Number(raw) : NaN
    return Number.isFinite(n) && n > 0 ? Math.round(n) : null
  } catch (err) {
    return null
  }
}

function saveInspWidth(w) {
  try {
    if (w == null) window.localStorage.removeItem(INSP_STORE_KEY)
    else window.localStorage.setItem(INSP_STORE_KEY, String(Math.round(w)))
  } catch (err) {
    /* 宿主禁用 localStorage 时退化成「本次会话内有效」，不影响功能 */
  }
}

function SkillTracerView(props) {
  /* 槽位每次渲染都会传入最新的 t；同步到模块级，供各子组件直接 tr() */
  stSyncLocale(props.t)
  /* 切语言时订阅 locale revision，重渲染整棵树（tr() 在渲染期读当前语言） */
  const localeRev = useLocaleRevision()
  const theme = useHostTheme()
  const projection = props.useProjection ? props.useProjection('skillTracer') : undefined
  const view = normalizeView(projection)
  const runs = React.useMemo(() => (view ? sortRuns(view.runs) : []), [view])

  const [filter, setFilter] = React.useState('all')
  const [runId, setRunId] = React.useState(null)
  const [selectedKey, setSelectedKey] = React.useState(null)
  const [focusOnly, setFocusOnly] = React.useState(false)
  /* 详情是抽屉：默认收起，点节点 / 时间轴 / 步骤才滑出来 */
  const [inspOpen, setInspOpen] = React.useState(false)
  const [appW, setAppW] = React.useState(0)
  const [inspW, setInspW] = React.useState(readInspWidth)
  const [refreshing, setRefreshing] = React.useState(false)
  const [dismissedAlert, setDismissedAlert] = React.useState(null)
  const [dismissedNotice, setDismissedNotice] = React.useState(null)
  const appRef = React.useRef(null)
  const readoutRef = React.useRef(null)
  const canvasCtl = React.useMemo(() => createCanvasController(), [])
  const now = Date.now()

  /* 量容器宽度：窄容器（<900）下抽屉带遮罩，宽容器下抽屉浮在画布上、不挡操作 */
  React.useEffect(() => {
    const node = appRef.current
    if (!node || typeof ResizeObserver === 'undefined') return undefined
    const measure = () => {
      const w = Math.round(node.getBoundingClientRect().width)
      if (w > 0) setAppW((prev) => (prev === w ? prev : w))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  /* 缩放读数交给画布控制器（它直接写 textContent，拖动 / 滚轮时零重渲染） */
  React.useEffect(() => {
    canvasCtl.readout = readoutRef.current
    canvasCtl.apply()
    return () => {
      canvasCtl.readout = null
    }
  }, [canvasCtl])

  /* Esc 收起抽屉 */
  React.useEffect(() => {
    if (!inspOpen) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') setInspOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [inspOpen])

  /* 宿主标签页容器的高度是 auto 的：内容把容器撑高后再塌缩会把画布挤到视口外，
     这里显式补足到视口底部（宿主换成定高容器时这行只是无害的兜底）。 */
  React.useEffect(() => {
    const node = appRef.current
    if (!node) return undefined
    const fit = () => {
      const rect = node.getBoundingClientRect()
      const avail = Math.max(320, Math.round(window.innerHeight - rect.top))
      node.style.minHeight = avail + 'px'
      /* 兜底：即使详情面板内部内容异常撑高，也不让根容器超过一屏 */
      node.style.maxHeight = avail + 'px'
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])

  const activeRun = React.useMemo(() => {
    if (!runs.length) return null
    return runs.find((run) => run.id === runId) || runs[0]
  }, [runs, runId])

  /* 重新拉一次投影（宿主 CLI 的 refreshProjections；不重放、不重跑技能） */
  const onRefresh = React.useMemo(() => {
    if (typeof props.refresh !== 'function') return null
    return () => {
      setRefreshing(true)
      Promise.resolve()
        .then(() => props.refresh())
        .catch(() => {})
        .then(() => {
          window.setTimeout(() => setRefreshing(false), 520)
        })
    }
  }, [props.refresh])

  /* 失败时把详情直接定位到出错的那一步（只在用户还没选别的东西时） */
  React.useEffect(() => {
    if (!activeRun || activeRun.status !== 'failed') return
    const step = (activeRun.steps || []).find((s) => s.error)
    if (!step) return
    const key = 'step:' + step.id
    setSelectedKey((prev) => (prev === null || String(prev).startsWith('stage:') ? key : prev))
    setInspOpen(true)
  }, [activeRun && activeRun.id, activeRun && activeRun.status])

  const locateFailure = React.useCallback(() => {
    const run = activeRun
    if (!run) return
    const step = (run.steps || []).find((s) => s.error)
    if (step) {
      setSelectedKey('step:' + step.id)
      setInspOpen(true)
      return
    }
    const stage = (run.stages || []).find((s) => s.status === 'failed')
    if (stage) {
      setSelectedKey('stage:' + stage.i)
      setInspOpen(true)
    }
  }, [activeRun])

  /* 切换运行时，默认选中第一个已执行的阶段（或第一步） */
  React.useEffect(() => {
    if (!activeRun) {
      setSelectedKey(null)
      setInspOpen(false)
      return
    }
    const run = activeRun
    let key = null
    if (run.doc && run.doc.mode === 'flow' && run.stages && run.stages.length) {
      const firstDone = run.stages.find((s) => s.status === 'done')
      key = 'stage:' + (firstDone ? firstDone.i : run.stages[0].i)
    } else if (run.doc) {
      const first = (run.doc.stages || [])[0]
      key = first ? 'chapter:' + first.i : null
    } else if (run.steps && run.steps.length) {
      key = 'step:' + run.steps[run.steps.length - 1].id
    }
    setSelectedKey(key)
    setInspOpen(false)
  }, [activeRun && activeRun.id])

  const selection = React.useMemo(() => {
    if (!activeRun || !selectedKey) return null
    const parts = String(selectedKey).split(':')
    const kind = parts[0]
    if (kind === 'stage') {
      const i = Number(parts[1])
      const last = (activeRun.stages || []).slice().sort((a, b) => b.i - a.i)[0]
      return { kind, i, isLast: !!last && last.i === i }
    }
    if (kind === 'chapter') return { kind, i: Number(parts[1]) }
    if (kind === 'step') return { kind, stepId: parts.slice(1).join(':') }
    return null
  }, [activeRun, selectedKey])

  const onSelectItem = (item) => {
    setSelectedKey(itemSelectionKey(item))
    setInspOpen(true)
  }
  const onSelectStep = (step) => {
    setSelectedKey('step:' + step.id)
    setInspOpen(true)
  }

  /* 抽屉宽度：默认 672，可拖把手改；夹在 [min, max] 内并记住 */
  const inspMax = Math.max(INSP_MIN_W, (appW || 1280) - 48)
  const inspMin = Math.min(INSP_MIN_W, inspMax)
  const inspWidth = Math.round(clampNum(inspW == null ? INSP_DEFAULT_W : inspW, inspMin, inspMax))
  const narrow = appW > 0 && appW < 900
  const showScrim = inspOpen && narrow
  const commitInspWidth = (w) => {
    const next = Math.round(clampNum(w, inspMin, inspMax))
    setInspW(next)
    saveInspWidth(next)
  }
  const resetInspWidth = () => {
    setInspW(null)
    saveInspWidth(null)
  }

  const inspectRun = activeRun && props.inspectRequest
    ? () => props.inspectRequest(activeRun.turn, activeRun.step)
    : null
  const inspectCall = props.inspectCall
    ? (callId) => props.inspectCall(callId)
    : null

  const canvasHead = h(
    'div',
    { className: 'canvas-head' },
    h(
      'div',
      { className: 'ch-title' },
      h('span', { className: 'ch-icon' }, h(Icon, { name: activeRun && activeRun.doc && activeRun.doc.mode === 'flow' ? 'graph' : 'route', size: 16 })),
      h(
        'div',
        null,
        h('h1', null, activeRun && activeRun.doc && activeRun.doc.mode === 'flow' ? tr('canvas.flowTitle') : activeRun && activeRun.doc ? tr('canvas.sectionsTitle') : tr('canvas.sequenceTitle')),
        h(
          'p',
          null,
          activeRun && activeRun.doc && activeRun.doc.mode === 'flow'
            ? tr('canvas.flowSubtitle', {
                done: (activeRun.stages || []).filter((s) => s.status === 'done').length,
                total: (activeRun.doc.stages || []).filter((s) => s.role !== 'reference').length,
                skipped: (activeRun.stages || []).filter((s) => s.status === 'skipped').length,
              })
            : activeRun && activeRun.doc
              ? tr('canvas.outlineSubtitle', { n: activeRun.doc.stages.length })
              : tr('canvas.sequenceSubtitle'),
        ),
      ),
    ),
    h(
      'div',
      { className: 'ch-controls' },
      h(
        'button',
        {
          type: 'button',
          className: 'toggle-btn',
          'aria-pressed': focusOnly ? 'true' : 'false',
          onClick: () => setFocusOnly(!focusOnly),
          disabled: !activeRun || !activeRun.doc || activeRun.doc.mode !== 'flow',
        },
        h(Icon, { name: 'route', size: 13 }),
        h('span', null, tr('canvas.focus')),
      ),
      h(
        'div',
        { className: 'zoom-group', role: 'group', 'aria-label': tr('canvas.zoomGroup') },
        h(
          'button',
          { type: 'button', className: 'tool-btn', title: tr('canvas.zoomOut'), 'aria-label': tr('canvas.zoomOut'), onClick: () => canvasCtl.zoomOut() },
          h(Icon, { name: 'minus', size: 14 }),
        ),
        h('span', { className: 'zoom-readout', ref: readoutRef }, '100%'),
        h(
          'button',
          { type: 'button', className: 'tool-btn', title: tr('canvas.zoomIn'), 'aria-label': tr('canvas.zoomIn'), onClick: () => canvasCtl.zoomIn() },
          h(Icon, { name: 'plus', size: 14 }),
        ),
        h(
          'button',
          { type: 'button', className: 'tool-btn tool-btn--fit', title: tr('canvas.fit'), 'aria-label': tr('canvas.fit'), onClick: () => canvasCtl.reset() },
          h(Icon, { name: 'fit', size: 14 }),
        ),
      ),
    ),
  )

  if (!view) {
    return h(
      'div',
      {
      className: 'st-app' + (narrow ? ' is-narrow' : ''),
      'data-theme': theme,
      ref: appRef,
    },
      h(
        'div',
        { className: 'app' },
        h('div', { className: 'loading-state' }, h(Icon, { name: 'graph', size: 22 }), h('p', null, tr('app.loading'))),
      ),
    )
  }

  return h(
    'div',
    {
      className: 'st-app' + (narrow ? ' is-narrow' : ''),
      'data-theme': theme,
      ref: appRef,
    },
    h(
      'div',
      { className: 'app' },
      h(HistoryPanel, {
        runs,
        filter,
        onFilter: setFilter,
        activeId: activeRun && activeRun.id,
        onSelect: (id) => {
          setRunId(id)
          setInspOpen(false)
        },
        now,
        sessionLabel: props.sessionId ? String(props.sessionId).slice(0, 12) : '',
      }),
      h(TopBar, {
        run: activeRun,
        onInspectRun: inspectRun,
        onRefresh,
        refreshing,
        staleV: view ? view.v : null,
        jsonText: activeRun ? JSON.stringify(plainRun(activeRun), null, 2) : '',
      }),
      h(
        'main',
        { className: 'workspace' },
        h(
          'section',
          { className: 'canvas-panel' },
          canvasHead,
          activeRun
            ? h(GraphView, {
                run: activeRun,
                t: props.t,
                localeRev,
                selectedKey,
                onSelect: onSelectItem,
                focusOnly,
                controller: canvasCtl,
                onBlank: () => setInspOpen(false),
              })
            : null,
          h(RunFailureModal, {
            run: activeRun,
            dismissed: dismissedAlert === (activeRun && activeRun.id),
            onLocate: () => {
              locateFailure()
              setDismissedAlert(activeRun ? activeRun.id : null)
            },
            onClose: () => setDismissedAlert(activeRun ? activeRun.id : null),
          }),
          h(RunDegradedNotice, {
            run: activeRun,
            dismissed: dismissedNotice === (activeRun && activeRun.id),
            onLocate: () => locateFailure(),
            onClose: () => setDismissedNotice(activeRun ? activeRun.id : null),
          }),
        ),
        activeRun ? h(Timeline, { run: activeRun, selectedKey, onSelectStep }) : null,
      ),
    ),
    h('div', {
      className: 'scrim scrim--inspector',
      hidden: !showScrim,
      onClick: () => setInspOpen(false),
    }),
    h(Inspector, {
      run: activeRun,
      selection,
      selectionKey: selectedKey,
      open: inspOpen,
      width: inspWidth,
      minW: inspMin,
      maxW: inspMax,
      onCommitWidth: commitInspWidth,
      onResetWidth: resetInspWidth,
      onClose: () => setInspOpen(false),
      onInspectCall: inspectCall,
    }),
  )
}
