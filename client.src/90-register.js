/* ------------------------------------------------------------------ *
 * Skill Tracer · 注册
 * 注册 UI 字典（跟随宿主语言设置），并在 `conversation.view` 槽位注册
 * 「Skill 追踪」标签页（order 100 → 排在 chat(0) / trajectory(10) / stats(40) 之后）。
 * 标签文案用 thunk：每次读取都按当前语言解析，切换语言不需要重新注册。
 * ------------------------------------------------------------------ */

const STYLE_ID = 'skill-tracer-style'

function injectStyle() {
  if (typeof document === 'undefined') return
  /* 同一页面里插件可能被重载：样式必须用新 bundle 的内容覆盖，不能因为 id 已存在就跳过，
     否则新 JS 会跑在旧 CSS 上（`.canvas-body` 这类新布局会直接失效）。 */
  let el = document.getElementById(STYLE_ID)
  if (!el) {
    el = document.createElement('style')
    el.id = STYLE_ID
    document.head.appendChild(el)
  }
  el.setAttribute('data-version', ST_VERSION)
  if (el.textContent !== CSS_TEXT) el.textContent = CSS_TEXT
}

return {
  inject: ['slots', 'sessions', 'locale'],
  apply(ctx) {
    injectStyle()
    if (typeof console !== 'undefined' && console.info) {
      console.info('[skill-tracer] client v' + ST_VERSION + ' loaded')
    }
    /* 字典先注册：槽位声明 locale 后，渲染时会自动注入随语言切换的 t */
    stRegisterLocale(ctx)
    const sessions = ctx.sessions
    /* 把「重新拉投影」能力注进视图：刷新按钮用它，不重跑任何东西 */
    function SkillTracerViewLive(props) {
      const sessionId = props.sessionId
      const refresh = React.useMemo(
        () => () => {
          if (!sessionId || !sessions || typeof sessions.refreshProjections !== 'function') {
            return Promise.resolve()
          }
          return sessions.refreshProjections(sessionId)
        },
        [sessionId],
      )
      return h(SkillTracerView, Object.assign({}, props, { refresh }))
    }
    ctx.slots.inject('conversation.view', () =>
      ctx.slots.register(
        {
          name: 'conversation.view',
          id: 'skill-tracer',
          order: 100,
          label: () => tr('tab.label'),
          locale: ST_NS,
        },
        SkillTracerViewLive,
      ),
    )
  },
}
