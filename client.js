/**
 * Skill Tracer — Client 半（浏览器）。
 * 由 scripts/build-client.mjs 生成，请修改 client.src/*.js、client.src/locales/*.json 与 src/ui/*.css 后重新生成。
 */

window.__ModuleLoader__.load({
  id: '@local/dsh-skill-tracer',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const CSS_TEXT = "/* 由 scripts/build-ui-css.mjs 从 demo/skill-tracer-demo.html 生成，请勿手改。\n * 全部规则锁在 .st-app 作用域内；令牌用 .st-app 自身承载（& = .st-app）。\n * 重新生成：node scripts/build-ui-css.mjs\n */\n\n/* ---- 插件外壳：占满会话视图的可用空间 ---- */\n.st-app {\n  position: relative;\n  height: 100%;\n  min-height: 0;\n  overflow: hidden;\n  background: var(--bg);\n  color: var(--text);\n  font-family: var(--font-sans);\n  -webkit-font-smoothing: antialiased;\n}\n.st-app *, .st-app *::before, .st-app *::after { box-sizing: border-box; }\n/* 会话视图是自带滚动容器的宿主，这里只让本组件滚自己的区域 */\n.st-app .od-scroll { scrollbar-width: thin; }\n\n.st-app {\n  :where(.od-stack,.od-row,.od-row-top,.od-cluster,.od-grid,.od-field,.od-stat,.od-cell,.od-tile) > :where(*) { min-width: 0; }\n  .od-stack { display: flex; flex-direction: column; gap: var(--od-gap, 8px); }\n  .od-row { display: flex; align-items: center; gap: var(--od-gap, 8px); }\n  .od-row-top { display: flex; align-items: flex-start; gap: var(--od-gap, 8px); }\n  .od-cluster { display: flex; flex-wrap: wrap; align-items: center; gap: var(--od-gap, 8px); }\n  .od-fill { flex: 1 1 0; min-width: 0; }\n  .od-fixed { flex: none; }\n  .od-grid { display: grid; gap: var(--od-gap, 12px); grid-template-columns: repeat(var(--od-cols, 3), minmax(0, 1fr)); }\n  .od-stat, .od-field, .od-cell { display: grid; gap: var(--od-gap, 2px); }\n  :where(.od-stat,.od-field,.od-cell) > :where(*) { display: block; }\n  .od-tile { display: grid; grid-template-rows: auto 1fr; }\n  :where(.od-tile) > :where(*) { display: block; }\n  .od-media { display: block; width: 100%; height: auto; aspect-ratio: var(--od-ratio, auto); }\n  .od-media-cover { object-fit: cover; }\n  .od-icon { display: inline-block; inline-size: var(--od-icon-size, 1em); block-size: var(--od-icon-size, 1em); flex: none; }\n  .od-truncate { display: block; max-width: 100%; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }\n  .od-clamp-2, .od-clamp-3 { display: -webkit-box; -webkit-box-orient: vertical; overflow: hidden; overflow-wrap: anywhere; }\n  .od-clamp-2 { -webkit-line-clamp: 2; }\n  .od-clamp-3 { -webkit-line-clamp: 3; }\n  .od-lines-2 { min-height: calc(2 * 1.4em); }\n  .od-nowrap { white-space: nowrap; }\n  .od-keep { word-break: keep-all; overflow-wrap: anywhere; }\n  .od-screen { display: grid; grid-template-rows: auto minmax(0, 1fr) auto; height: 100%; }\n  .od-scroll { overflow-y: auto; overscroll-behavior: contain; min-height: 0; }\n  .od-rail {\n    display: flex; gap: var(--od-gap, 8px); overflow-x: auto; scroll-snap-type: x proximity; scrollbar-width: none;\n    padding-inline: var(--od-rail-pad, 16px); scroll-padding-inline: var(--od-rail-pad, 16px);\n  }\n  .od-rail::-webkit-scrollbar { display: none; }\n  :where(.od-rail) > :where(*) { flex: none; scroll-snap-align: start; }\n  :where(.od-rail) > :where(:last-child) { margin-inline-end: var(--od-rail-pad, 16px); }\n  .od-spacer { flex: none; visibility: hidden; pointer-events: none; }\n  .od-touch { min-width: 44px; min-height: 44px; }\n  & {\n    color-scheme: dark;\n    --bg-deep: #070B10;\n    --bg: #0A1017;\n    --bg-canvas: #090F15;\n    --panel: #0D141C;\n    --panel-2: #121B25;\n    --panel-3: #182431;\n    --line: rgba(184, 205, 228, .11);\n    --line-strong: rgba(184, 205, 228, .20);\n    --text: #EEEBE2;\n    --text-2: #B4C0CC;\n    --text-3: #8797A8;\n    --text-strong: #FFFFFF;\n    --amber-fg: #F2B45C;\n    --amber: #F2B45C;\n    --amber-strong: #FFD18A;\n    --amber-soft: rgba(242, 180, 92, .12);\n    --amber-line: rgba(242, 180, 92, .32);\n    --amber-line-soft: rgba(242, 180, 92, .26);\n    --amber-hover: rgba(242, 180, 92, .18);\n    --amber-focus: rgba(242, 180, 92, .55);\n    --on-amber: #1A1205;\n    --mint: #69D3B2;\n    --mint-soft: rgba(105, 211, 178, .11);\n    --mint-line: rgba(105, 211, 178, .22);\n    --coral: #FF8171;\n    --coral-soft: rgba(255, 129, 113, .11);\n    --coral-line: rgba(255, 129, 113, .26);\n    --sky: #78B8EE;\n    --sky-soft: rgba(120, 184, 238, .11);\n    --sky-line: rgba(120, 184, 238, .3);\n    --call-bg: #0B131B;\n    --card-bg: #0B1118;\n    --overlay-1: rgba(148, 173, 198, .05);\n    --overlay-2: rgba(148, 173, 198, .055);\n    --overlay-3: rgba(148, 173, 198, .07);\n    --row-hover: #0E1620;\n    --row-active: #0F1822;\n    --row-active-hover: #101A25;\n    --row-active-border: rgba(242, 180, 92, .26);\n    --field-focus-bg: #0F1822;\n    --pop-bg: #0F1822;\n    --dot: rgba(163, 189, 216, .14);\n    --edge-main: #7E93A8;\n    --edge-skip: #728496;\n    --edge-skip-hot: #C8D6E4;\n    --edge-label-bg: #0C141D;\n    --edge-label-border: rgba(179, 203, 227, .2);\n    --edge-label-text: #B4C0CC;\n    --edge-label-hot-border: rgba(242, 180, 92, .42);\n    --flow-main: #DCE8F4;\n    --flow-active: #FFD28C;\n    --flow-retry: #FFD28C;\n    --flow-fail: #FFA999;\n    --lane-guide: rgba(160, 185, 212, .10);\n    --legend-bg: rgba(9, 15, 21, .94);\n    --node-bg: #101A24;\n    --node-border: rgba(192, 214, 238, .46);\n    --node-hover-bg: #13202C;\n    --node-hover-border: rgba(220, 235, 250, .78);\n    --node-shadow: 0 6px 16px rgba(0, 0, 0, .24);\n    --node-retry-bg: #181F25;\n    --node-retry-border: rgba(242, 180, 92, .66);\n    --node-retry-meta: #C7A26D;\n    --node-failed-bg: #1B181D;\n    --node-failed-border: rgba(255, 129, 113, .68);\n    --node-failed-meta: #E0A49B;\n    --node-skipped-bg: rgba(12, 19, 27, .78);\n    --node-skipped-border: rgba(164, 184, 206, .38);\n    --node-skipped-hover-bg: rgba(16, 25, 35, .9);\n    --node-skipped-hover-border: rgba(196, 216, 237, .66);\n    --node-selected-bg: #15212D;\n    --node-selected-shadow: 0 0 0 1px rgba(242, 180, 92, .32), 0 12px 26px rgba(0, 0, 0, .4);\n    --node-selected-glow: rgba(242, 180, 92, .5);\n    --node-live-bg: #17232F;\n    --timeline-bg: #080D13;\n    --range-track: #223140;\n    --tl-row-bg: rgba(148, 173, 198, .055);\n    --tl-success: #49A98E;\n    --insp-stat-bg: #0B1219;\n    --artifact-bg: #0B1219;\n    --artifact-hover-bg: #101A24;\n    --branch-text: #E8D7BD;\n    --empty-bg: rgba(11, 18, 25, .55);\n    --skip-bg: rgba(10, 16, 23, .55);\n    --code-bg: #080E14;\n    --code-text: #CAD8E5;\n    --code-err-bg: #140F12;\n    --code-err-text: #FFC3BB;\n    --code-err-border: rgba(255, 129, 113, .26);\n    --log-text: #BDCCDA;\n    --log-divider: rgba(184, 205, 228, .06);\n    --preview-bg: #080E14;\n    --svg-frame-border: rgba(255, 255, 255, .09);\n    --backdrop: rgba(3, 7, 11, .76);\n    --scrim: rgba(3, 7, 11, .66);\n    --drawer-shadow: -18px 0 48px rgba(0, 0, 0, .45);\n    --drawer-shadow-left: 18px 0 48px rgba(0, 0, 0, .45);\n    --toast-bg: #1A2632;\n    --toast-text: #EEEBE2;\n    --focus-strong: #FFFFFF;\n    --focus-ring: #F2B45C;\n    --selection-bg: rgba(242, 180, 92, .30);\n    --selection-text: #FFFFFF;\n    --scroll-thumb: rgba(168, 191, 216, .22);\n    --scroll-rail: rgba(168, 191, 216, .28);\n    --radius-sm: 6px;\n    --radius: 9px;\n    --radius-lg: 12px;\n    --font-sans: \"Manrope\", \"Noto Sans SC\", \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei\", sans-serif;\n    --font-mono: \"JetBrains Mono\", \"SF Mono\", \"Cascadia Mono\", \"Menlo\", monospace;\n    --shadow: 0 20px 56px rgba(0, 0, 0, .46);\n    --ease: cubic-bezier(.2, .7, .2, 1);\n  }\n  &[data-theme=\"light\"] {\n    color-scheme: light;\n    --bg-deep: #EFEBE2;\n    --bg: #F5F3ED;\n    --bg-canvas: #F7F5EF;\n    --panel: #FBFAF6;\n    --panel-2: #F1EEE6;\n    --panel-3: #E8E4DA;\n    --line: rgba(42, 52, 64, .12);\n    --line-strong: rgba(42, 52, 64, .22);\n    --text: #18222C;\n    --text-2: #3E4C5A;\n    --text-3: #5F6C7A;\n    --text-strong: #0F171F;\n    --amber-fg: #8C5209;\n    --amber: #DD9426;\n    --amber-strong: #EAA83E;\n    --amber-soft: rgba(200, 128, 22, .13);\n    --amber-line: rgba(178, 108, 14, .38);\n    --amber-line-soft: rgba(178, 108, 14, .30);\n    --amber-hover: rgba(200, 128, 22, .20);\n    --amber-focus: rgba(178, 108, 14, .62);\n    --on-amber: #1A1205;\n    --mint: #157260;\n    --mint-soft: rgba(21, 114, 96, .11);\n    --mint-line: rgba(21, 114, 96, .28);\n    --coral: #B63C28;\n    --coral-soft: rgba(182, 60, 40, .10);\n    --coral-line: rgba(182, 60, 40, .30);\n    --sky: #2A6BA3;\n    --sky-soft: rgba(42, 107, 163, .10);\n    --sky-line: rgba(42, 107, 163, .3);\n    --call-bg: #FBF9F4;\n    --card-bg: #F8F6F0;\n    --overlay-1: rgba(60, 70, 82, .05);\n    --overlay-2: rgba(60, 70, 82, .06);\n    --overlay-3: rgba(60, 70, 82, .08);\n    --row-hover: #ECE9E0;\n    --row-active: #FBF8F0;\n    --row-active-hover: #FCFAF4;\n    --row-active-border: rgba(178, 108, 14, .34);\n    --field-focus-bg: #FFFFFF;\n    --pop-bg: #FFFEFA;\n    --dot: rgba(70, 78, 90, .17);\n    --edge-main: #7B8794;\n    --edge-skip: #8A96A3;\n    --edge-skip-hot: #4F5B68;\n    --edge-label-bg: #FAF8F2;\n    --edge-label-border: rgba(60, 72, 86, .24);\n    --edge-label-text: #3E4C5A;\n    --edge-label-hot-border: rgba(140, 82, 9, .5);\n    --flow-main: #3D4B59;\n    --flow-active: #A8640A;\n    --flow-retry: #A8640A;\n    --flow-fail: #B23A26;\n    --lane-guide: rgba(70, 82, 96, .10);\n    --legend-bg: rgba(250, 248, 243, .94);\n    --node-bg: #FFFFFF;\n    --node-border: rgba(42, 54, 68, .18);\n    --node-hover-bg: #FFFDF8;\n    --node-hover-border: rgba(42, 54, 68, .42);\n    --node-shadow: 0 4px 12px rgba(40, 46, 56, .10);\n    --node-retry-bg: #FFF8EC;\n    --node-retry-border: rgba(178, 108, 14, .46);\n    --node-retry-meta: #8C5209;\n    --node-failed-bg: #FDF1EE;\n    --node-failed-border: rgba(182, 60, 40, .44);\n    --node-failed-meta: #9A3222;\n    --node-skipped-bg: rgba(240, 237, 229, .72);\n    --node-skipped-border: rgba(70, 82, 96, .30);\n    --node-skipped-hover-bg: rgba(246, 243, 236, .95);\n    --node-skipped-hover-border: rgba(70, 82, 96, .5);\n    --node-selected-bg: #FFFDF6;\n    --node-selected-shadow: 0 0 0 1px rgba(178, 108, 14, .30), 0 10px 22px rgba(40, 46, 56, .16);\n    --node-selected-glow: rgba(178, 108, 14, .38);\n    --node-live-bg: #FFFBEF;\n    --timeline-bg: #F0EDE5;\n    --range-track: #D8D3C7;\n    --tl-row-bg: rgba(60, 70, 82, .06);\n    --tl-success: #2A9A80;\n    --insp-stat-bg: #F4F1EA;\n    --artifact-bg: #F7F5EF;\n    --artifact-hover-bg: #FDFBF5;\n    --branch-text: #5A4423;\n    --empty-bg: rgba(240, 237, 229, .6);\n    --skip-bg: rgba(240, 237, 229, .6);\n    --code-bg: #F2EFE8;\n    --code-text: #26333F;\n    --code-err-bg: #FBEDEA;\n    --code-err-text: #8F2E1F;\n    --code-err-border: rgba(182, 60, 40, .34);\n    --log-text: #33414E;\n    --log-divider: rgba(42, 54, 68, .08);\n    --preview-bg: #E7E3D8;\n    --svg-frame-border: rgba(42, 54, 68, .12);\n    --backdrop: rgba(30, 34, 40, .42);\n    --scrim: rgba(30, 34, 40, .38);\n    --drawer-shadow: -14px 0 36px rgba(40, 46, 56, .18);\n    --drawer-shadow-left: 14px 0 36px rgba(40, 46, 56, .18);\n    --toast-bg: #1F2A35;\n    --toast-text: #F6F3EC;\n    --focus-strong: #18222C;\n    --focus-ring: #8C5209;\n    --selection-bg: rgba(200, 128, 22, .24);\n    --selection-text: #18222C;\n    --scroll-thumb: rgba(60, 72, 86, .26);\n    --scroll-rail: rgba(60, 72, 86, .36);\n    --shadow: 0 20px 48px rgba(40, 46, 56, .18);\n  }\n  *, *::before, *::after { box-sizing: border-box; }\n  button, input { font: inherit; color: inherit; }\n  button { background: none; border: 0; padding: 0; cursor: pointer; }\n  button:disabled { cursor: not-allowed; }\n  a { color: inherit; }\n  h1, h2, h3, p, dl, dd, dt { margin: 0; }\n  ::selection { background: var(--selection-bg); color: var(--selection-text); }\n  :focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; border-radius: 5px; }\n  .od-scroll { scrollbar-width: thin; scrollbar-color: var(--scroll-rail) transparent; }\n  .od-scroll::-webkit-scrollbar { width: 8px; height: 8px; }\n  .od-scroll::-webkit-scrollbar-thumb { background: var(--scroll-thumb); border-radius: 8px; border: 2px solid transparent; background-clip: padding-box; }\n  .od-scroll::-webkit-scrollbar-track { background: transparent; }\n  .ico { display: inline-flex; align-items: center; justify-content: center; flex: none; line-height: 0; }\n  .eyebrow {\n    display: block;\n    font: 500 10.5px/1.3 var(--font-mono);\n    letter-spacing: .13em;\n    text-transform: uppercase;\n    color: var(--text-3);\n  }\n  .app {\n    position: relative;\n    display: grid;\n    grid-template-columns: 244px minmax(0, 1fr);\n    grid-template-rows: 60px minmax(0, 1fr);\n    width: 100%;\n    height: 100%;\n    min-height: 0;\n    overflow: hidden;\n    background: var(--bg);\n  }\n  .sidebar {\n    grid-column: 1; grid-row: 1 / 3;\n    display: flex; flex-direction: column;\n    min-width: 0; min-height: 0;\n    background: var(--bg-deep);\n    border-right: 1px solid var(--line);\n    position: relative; z-index: 20;\n  }\n  .brand {\n    display: flex; align-items: center; gap: 10px;\n    padding: calc(17px + env(safe-area-inset-top)) 16px 14px 18px;\n    flex: none;\n  }\n  .brand-logo { width: 34px; height: 34px; flex: none; display: block; }\n  .brand-text { display: grid; gap: 2px; min-width: 0; }\n  .brand-name { display: block; font-size: 19px; font-weight: 700; line-height: 1.1; letter-spacing: .10em; color: var(--text); }\n  .brand-sub { display: block; font: 600 9px/1.2 var(--font-mono); letter-spacing: .20em; color: var(--text-3); }\n  .sidebar-close { display: none; margin-left: auto; }\n  .agent-card, .skill-card {\n    flex: none;\n    margin: 0 12px;\n    padding: 11px 12px;\n    border: 1px solid var(--line);\n    border-radius: var(--radius);\n    background: var(--card-bg);\n  }\n  .agent-card { margin-top: 2px; }\n  .skill-card { margin-top: 8px; display: flex; align-items: flex-start; gap: 10px; }\n  .eyebrow-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; }\n  .demo-tag {\n    font: 500 9.5px/1.2 var(--font-mono); letter-spacing: .04em;\n    color: var(--text-3); padding: 2px 5px; border-radius: 4px;\n    border: 1px solid var(--line); background: var(--overlay-1); white-space: nowrap;\n  }\n  .agent-row { display: flex; align-items: center; gap: 9px; min-width: 0; }\n  .agent-avatar {\n    width: 30px; height: 30px; flex: none;\n    display: inline-flex; align-items: center; justify-content: center;\n    border-radius: 8px; background: var(--amber-soft); border: 1px solid var(--amber-line);\n    color: var(--amber-fg); font: 700 12.5px/1 var(--font-mono);\n  }\n  .agent-info { flex: 1; min-width: 0; display: grid; gap: 1px; }\n  .agent-info strong { display: block; font-size: 13px; font-weight: 650; line-height: 1.3; color: var(--text); }\n  .agent-info span { display: block; font-size: 11px; line-height: 1.35; color: var(--text-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n  .agent-state { display: inline-flex; align-items: center; gap: 5px; flex: none; font-size: 10.5px; font-weight: 600; color: var(--mint); white-space: nowrap; }\n  .live-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--mint); box-shadow: 0 0 0 3px var(--mint-soft); }\n  .skill-mark {\n    width: 34px; height: 34px; flex: none;\n    display: inline-flex; align-items: center; justify-content: center;\n    border-radius: 8px; background: var(--panel-2); border: 1px solid var(--line);\n    color: var(--amber-fg);\n  }\n  .skill-info { flex: 1; min-width: 0; display: grid; gap: 2px; }\n  .skill-info strong { display: block; font-size: 14px; font-weight: 650; line-height: 1.35; color: var(--text); }\n  .skill-ver { display: block; font: 400 10.5px/1.45 var(--font-mono); color: var(--text-3); overflow-wrap: anywhere; }\n  .history-head {\n    flex: none;\n    display: flex; align-items: flex-end; justify-content: space-between; gap: 8px;\n    padding: 18px 16px 10px 18px;\n  }\n  .history-title { min-width: 0; }\n  .history-title h2 { margin-top: 3px; font-size: 14.5px; font-weight: 650; line-height: 1.35; color: var(--text); letter-spacing: .01em; }\n  .count-badge {\n    flex: none; font: 500 10.5px/1.2 var(--font-mono); color: var(--text-2);\n    padding: 3px 7px; border-radius: 999px; border: 1px solid var(--line); background: var(--panel);\n    white-space: nowrap;\n  }\n  /* 英文筛选标签明显更长：允许换行，避免最后一项被侧栏裁掉 */\n  .history-filters { flex: none; display: flex; flex-wrap: wrap; align-items: center; gap: 5px; row-gap: 4px; padding: 0 12px 10px; }\n  .filter-chip {\n    display: inline-flex; align-items: center; gap: 5px;\n    min-height: 28px; padding: 4px 9px; border-radius: 999px;\n    border: 1px solid transparent; background: transparent;\n    font-size: 12px; font-weight: 600; line-height: 1.2; color: var(--text-2); white-space: nowrap;\n    transition: background .18s, color .18s, border-color .18s;\n  }\n  .filter-chip span { font: 500 10px/1 var(--font-mono); color: var(--text-3); }\n  .filter-chip[aria-pressed=\"true\"] { background: var(--amber-soft); border-color: var(--amber-line); color: var(--amber-fg); }\n  .filter-chip[aria-pressed=\"true\"] span { color: var(--amber-fg); opacity: .85; }\n  .history-scroll { flex: 1; min-height: 0; padding: 0 8px 12px 10px; overflow-y: auto; }\n  .history-group + .history-group { margin-top: 8px; }\n  .history-group-label {\n    padding: 6px 8px 6px 10px;\n    font: 500 10px/1.3 var(--font-mono); letter-spacing: .08em; color: var(--text-3);\n  }\n  .history-group-list { display: flex; flex-direction: column; gap: 4px; }\n  .run-item {\n    position: relative;\n    width: 100%;\n    display: flex; flex-direction: column; gap: 4px;\n    padding: 10px 10px 10px 12px;\n    text-align: left;\n    border: 1px solid transparent;\n    border-radius: var(--radius);\n    transition: background .18s, border-color .18s;\n  }\n  .run-item[aria-current=\"true\"] { background: var(--row-active); border-color: var(--row-active-border); }\n  .run-item[aria-current=\"true\"]::before {\n    content: \"\"; position: absolute; left: 0; top: 13px; bottom: 13px; width: 2px;\n    border-radius: 0 2px 2px 0; background: var(--amber);\n  }\n  .run-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }\n  .run-time { font: 500 10px/1.2 var(--font-mono); color: var(--text-3); letter-spacing: .03em; }\n  .run-title { display: block; font-size: 13px; font-weight: 600; line-height: 1.45; color: var(--text); overflow-wrap: anywhere; }\n  .run-meta { display: block; font: 400 10px/1.35 var(--font-mono); color: var(--text-3); font-variant-numeric: tabular-nums; }\n  .run-item[aria-current=\"true\"] .run-title { color: var(--text-strong); }\n  .history-empty { padding: 28px 14px 20px; text-align: center; }\n  .history-empty strong { display: block; font-size: 13.5px; font-weight: 650; color: var(--text); }\n  .history-empty p { margin: 5px 0 12px; font-size: 12.5px; line-height: 1.6; color: var(--text-2); }\n  .sidebar-foot {\n    flex: none; display: flex; align-items: flex-start; gap: 7px;\n    padding: 11px 16px calc(13px + env(safe-area-inset-bottom)) 18px;\n    border-top: 1px solid var(--line);\n    font-size: 11px; line-height: 1.55; color: var(--text-3);\n  }\n  .sf-ico { margin-top: 2px; }\n  .pill {\n    display: inline-flex; align-items: center; gap: 4px; flex: none;\n    padding: 3px 7px; border-radius: 999px; border: 1px solid transparent;\n    font-size: 10.5px; font-weight: 650; line-height: 1.25; letter-spacing: .01em; white-space: nowrap;\n  }\n  .pill--success { color: var(--mint); background: var(--mint-soft); border-color: var(--mint-line); }\n  .pill--amber { color: var(--amber-fg); background: var(--amber-soft); border-color: var(--amber-line); }\n  .pill--coral { color: var(--coral); background: var(--coral-soft); border-color: var(--coral-line); }\n  .pill--skipped { color: var(--text-2); background: var(--overlay-3); border-color: var(--line); }\n  .pill--sky { color: var(--sky); background: var(--sky-soft); border-color: var(--sky-line); }\n  .icon-btn {\n    width: 34px; height: 34px; flex: none;\n    display: inline-flex; align-items: center; justify-content: center;\n    border-radius: 8px; border: 1px solid transparent; color: var(--text-2);\n    transition: background .18s, color .18s, border-color .18s;\n  }\n  .btn {\n    display: inline-flex; align-items: center; justify-content: center; gap: 7px;\n    height: 34px; padding: 0 12px;\n    border-radius: 8px; border: 1px solid transparent;\n    font-size: 12.5px; font-weight: 700; line-height: 1; letter-spacing: .01em; white-space: nowrap;\n    transition: background .18s, color .18s, border-color .18s, transform .12s;\n  }\n  .btn:active { transform: translateY(1px); }\n  .btn--primary { background: var(--amber); color: var(--on-amber); }\n  .btn--ghost { background: var(--panel-2); border-color: var(--line); color: var(--text); }\n  .btn--small { height: 30px; padding: 0 10px; font-size: 11.5px; border-radius: 7px; }\n  .btn--primary:focus-visible { outline-color: var(--focus-strong); }\n  .topbar {\n    grid-column: 2; grid-row: 1;\n    position: relative; z-index: 30;\n    display: flex; align-items: center; gap: 12px;\n    min-width: 0;\n    padding: 0 16px 0 18px;\n    background: var(--bg);\n    border-bottom: 1px solid var(--line);\n  }\n  .menu-btn { display: none; }\n  .tb-context { display: flex; flex-direction: column; gap: 1px; min-width: 0; flex: 0 1 auto; }\n  .tb-line { display: flex; align-items: center; gap: 7px; min-width: 0; }\n  .tb-skill { font-size: 14px; font-weight: 700; line-height: 1.25; color: var(--text); white-space: nowrap; }\n  .ver-chip {\n    flex: none; padding: 2px 6px; border-radius: 5px;\n    border: 1px solid var(--line); background: var(--panel-2);\n    font: 500 9.5px/1.3 var(--font-mono); color: var(--text-2); white-space: nowrap;\n  }\n  .tb-run { display: block; font-size: 11.5px; line-height: 1.4; color: var(--text-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }\n  .tb-actions { display: flex; align-items: center; gap: 8px; margin-left: auto; flex: none; }\n  #topStatus { min-height: 24px; }\n  .workspace {\n    grid-column: 2; grid-row: 2;\n    display: grid; grid-template-rows: minmax(0, 1fr) auto;\n    min-width: 0; min-height: 0;\n    background: var(--bg);\n    position: relative;\n  }\n  .canvas-panel {\n    display: grid; grid-template-rows: auto minmax(0, 1fr);\n    min-width: 0; min-height: 0;\n    background: var(--bg);\n  }\n  .canvas-head {\n    display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px;\n    min-height: 52px; padding: 9px 14px 9px 18px;\n    border-bottom: 1px solid var(--line);\n    background: var(--bg);\n  }\n  .ch-title { display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1 1 140px; }\n  .ch-icon {\n    width: 30px; height: 30px; flex: none;\n    display: inline-flex; align-items: center; justify-content: center;\n    border-radius: 8px; border: 1px solid var(--line); background: var(--panel-2); color: var(--text-2);\n  }\n  .ch-title h1 { font-size: 13.5px; font-weight: 700; line-height: 1.3; color: var(--text); }\n  .ch-title p { margin-top: 1px; font: 400 10px/1.35 var(--font-mono); color: var(--text-3); font-variant-numeric: tabular-nums; }\n  .ch-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; margin-left: auto; }\n  .toggle-btn {\n    display: inline-flex; align-items: center; gap: 6px;\n    height: 30px; padding: 0 9px;\n    border-radius: 7px; border: 1px solid transparent;\n    font-size: 11.5px; font-weight: 600; line-height: 1; color: var(--text-2); white-space: nowrap;\n    transition: background .18s, color .18s, border-color .18s;\n  }\n  .toggle-btn[aria-pressed=\"true\"] { background: var(--amber-soft); border-color: var(--amber-line-soft); color: var(--amber-fg); }\n  .zoom-group {\n    display: flex; align-items: center; height: 30px; margin-left: 2px;\n    border: 1px solid var(--line); border-radius: 7px; background: var(--panel); overflow: hidden;\n  }\n  .tool-btn { width: 29px; height: 30px; display: inline-flex; align-items: center; justify-content: center; color: var(--text-2); transition: background .18s, color .18s; }\n  .tool-btn--fit { width: 31px; border-left: 1px solid var(--line); }\n  .zoom-readout { min-width: 40px; text-align: center; font: 500 10px/1 var(--font-mono); color: var(--text-2); font-variant-numeric: tabular-nums; }\n  .flow-viewport {\n    position: relative; min-height: 0; overflow: hidden;\n    background-color: var(--bg-canvas);\n    background-image: radial-gradient(circle at 1px 1px, var(--dot) 1px, transparent 1.3px);\n    background-size: 20px 20px;\n    touch-action: none; cursor: grab;\n    -webkit-user-select: none; user-select: none;\n  }\n  .flow-viewport.is-dragging { cursor: grabbing; }\n  .flow-viewport:focus-visible { outline-offset: -3px; }\n  .stage-wrap { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; overflow: hidden; pointer-events: none; }\n  .flow-stage {\n    position: relative; width: 1068px; height: 528px; flex: none;\n    pointer-events: auto; transform-origin: center center; will-change: transform;\n  }\n  .edge-layer { position: absolute; inset: 0; width: 1068px; height: 528px; overflow: visible; pointer-events: none; }\n  .node-layer { position: absolute; inset: 0; }\n  .edge { fill: none; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; opacity: .62; transition: opacity .2s, stroke .2s, stroke-width .2s; }\n  .edge--main { stroke: var(--edge-main); marker-end: url(#arrow-main); }\n  .edge--active { stroke: var(--amber); marker-end: url(#arrow-active); stroke-width: 1.7; opacity: .92; }\n  .edge--skip { stroke: var(--edge-skip); stroke-dasharray: 4 5; marker-end: url(#arrow-skip); opacity: .62; }\n  .edge--retry { stroke: var(--amber); stroke-dasharray: 5 4; marker-end: url(#arrow-retry); stroke-width: 1.6; opacity: .92; }\n  .edge--fail { stroke: var(--coral); stroke-dasharray: 4 4; marker-end: url(#arrow-fail); stroke-width: 1.6; opacity: .88; }\n  .edge.is-dim { opacity: .14; }\n  .edge--main.is-hot, .edge--active.is-hot, .edge--retry.is-hot { stroke: var(--amber); stroke-width: 1.9; opacity: 1; marker-end: url(#arrow-hot); }\n  .edge--skip.is-hot { stroke: var(--edge-skip-hot); stroke-width: 1.8; opacity: .95; marker-end: url(#arrow-skip-hot); }\n  .edge--fail.is-hot { stroke: var(--coral); stroke-width: 1.9; opacity: 1; marker-end: url(#arrow-fail); }\n  .edge.is-edge-pending { opacity: .10; }\n  .edge.is-edge-live { stroke: var(--amber); stroke-dasharray: 5 5; opacity: 1; marker-end: url(#arrow-hot); animation: dashFlow .9s linear infinite; }\n  .edge--skip.is-edge-live, .edge--skip.is-edge-pending { stroke-dasharray: 4 5; }\n  .edge-flow {\n    fill: none; stroke-width: 4.4; stroke-linecap: round;\n    stroke-dasharray: 2.6 15.4; stroke-dashoffset: 0;\n    pointer-events: none; opacity: 0;\n    transition: opacity .25s;\n    animation: edgeFlow 1.4s linear infinite;\n  }\n  .edge-flow--main { stroke: var(--flow-main); opacity: .95; }\n  .edge-flow--active, .edge-flow--retry { stroke: var(--flow-active); animation-duration: 1s; opacity: 1; }\n  .edge-flow--fail { stroke: var(--flow-fail); animation-duration: 1.05s; opacity: .95; }\n  .edge-flow--skip { display: none; }\n  .edge-flow.is-flow-pending { opacity: 0; }\n  .edge-flow.is-flow-live { opacity: 1; stroke-width: 5.6; }\n  .edge-flow.is-hot { opacity: 1; }\n  .edge-flow.is-dim { opacity: .10; }\n  .edge-label { pointer-events: none; transition: opacity .2s; }\n  .edge-label rect { fill: var(--edge-label-bg); stroke: var(--edge-label-border); stroke-width: 1; }\n  .edge-label text { fill: var(--edge-label-text); font-family: var(--font-mono); font-size: 10.5px; font-weight: 500; letter-spacing: .01em; }\n  .edge-label.is-dim { opacity: .2; }\n  .edge-label.is-hot rect { stroke: var(--edge-label-hot-border); }\n  .edge-label.is-hot text { fill: var(--amber-fg); }\n  .edge-label.is-pending { opacity: .16; }\n  .lane-guide { stroke: var(--lane-guide); stroke-width: 1; stroke-dasharray: 2 7; }\n  @keyframes dashFlow { to { stroke-dashoffset: -20; } }\n  @keyframes edgeFlow { to { stroke-dashoffset: -18; } }\n  @keyframes legendFlow { from { transform: translateX(-6px); } to { transform: translateX(15px); } }\n  .node {\n    position: absolute; width: 132px; height: 68px;\n    display: flex; flex-direction: column; align-items: flex-start;\n    padding: 8px 9px 8px 11px;\n    border: 1px solid var(--node-border); border-radius: var(--radius);\n    background: var(--node-bg); color: var(--text); text-align: left;\n    box-shadow: var(--node-shadow);\n    transition: border-color .18s, background .18s, opacity .2s, box-shadow .18s;\n    overflow: hidden;\n  }\n  .node-content { display: flex; flex-direction: column; min-width: 0; width: 100%; }\n  .node-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; width: 100%; height: 12px; line-height: 1; }\n  .node-index { display: block; font: 500 9px/1 var(--font-mono); letter-spacing: .05em; color: var(--text-3); }\n  .node-state { display: inline-flex; align-items: center; justify-content: center; flex: none; color: var(--mint); }\n  .node-title { display: block; margin-top: 4px; max-width: 100%; overflow: hidden; text-overflow: ellipsis; font-size: 14.5px; font-weight: 650; line-height: 1.25; letter-spacing: .005em; color: var(--text); white-space: nowrap; }\n  .node-meta { display: block; margin-top: 3px; max-width: 100%; font: 400 9px/1.25 var(--font-mono); color: var(--text-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-variant-numeric: tabular-nums; }\n  .node--retry { border-color: var(--node-retry-border); background: var(--node-retry-bg); }\n  .node--retry .node-state { color: var(--amber-fg); }\n  .node--retry .node-meta { color: var(--node-retry-meta); }\n  .node--failed { border-color: var(--node-failed-border); background: var(--node-failed-bg); }\n  .node--failed .node-state { color: var(--coral); }\n  .node--failed .node-meta { color: var(--node-failed-meta); }\n  .node--skipped { border-style: dashed; border-color: var(--node-skipped-border); background: var(--node-skipped-bg); box-shadow: none; }\n  .node--skipped .node-title { color: var(--text-2); font-weight: 550; }\n  .node--skipped .node-state { color: var(--text-3); }\n  .node.is-selected {\n    z-index: 5; border-color: var(--amber); background: var(--node-selected-bg);\n    box-shadow: var(--node-selected-shadow);\n  }\n  .node.is-selected .node-index { color: var(--amber); }\n  .node.is-dim { opacity: .38; }\n  .node.is-pending { opacity: .2; }\n  .node.is-live { opacity: 1; border-color: var(--amber); background: var(--node-live-bg); z-index: 4; }\n  .node.is-live .node-state { color: var(--amber-fg); }\n  .node.is-live::after {\n    content: \"\"; position: absolute; inset: -1px; border-radius: var(--radius);\n    border: 1px solid var(--amber); pointer-events: none;\n    animation: livePulse 1.35s ease-out infinite;\n  }\n  .flow-stage.is-replaying .node--skipped { opacity: .34; }\n  .flow-stage.is-replaying .edge--skip { opacity: .28; }\n  .flow-stage.is-replaying .edge-label:not(.is-hot) { opacity: .5; }\n  .node:focus-visible { outline: 2px solid var(--focus-strong); outline-offset: 2px; }\n  @keyframes livePulse {\n    0% { transform: scale(1); opacity: .72; }\n    70% { transform: scale(1.045); opacity: 0; }\n    100% { transform: scale(1.045); opacity: 0; }\n  }\n  .node--start, .node--end { border-radius: 34px; padding: 8px 12px 8px 16px; }\n  .node--start .node-title, .node--end .node-title { font-size: 14px; }\n  .node--start.is-live::after, .node--end.is-live::after { border-radius: 34px; }\n  .node--decision {\n    width: 168px; height: 104px; padding: 0; border: 0; border-radius: 0;\n    align-items: center; justify-content: center; text-align: center;\n    background: transparent; box-shadow: none;\n  }\n  .node.node--decision, .node.node--decision:hover, .node.node--decision.node--retry, .node.node--decision.node--failed,\n.node.node--decision.node--skipped, .node.node--decision.is-selected, .node.node--decision.is-live, .node.node--decision.is-dim { background: transparent; border-color: transparent; box-shadow: none; }\n  .node-diamond { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; transition: filter .18s; }\n  .node-diamond polygon { transition: fill .18s, stroke .18s, stroke-width .18s; }\n  .node-diamond .diamond-body { fill: var(--node-bg); stroke: var(--node-border); stroke-width: 1.5; stroke-linejoin: round; }\n  .node-diamond .diamond-halo { fill: none; stroke: var(--amber); stroke-width: 1.5; opacity: 0; pointer-events: none; }\n  .node--decision.node--retry .diamond-body { fill: var(--node-retry-bg); stroke: var(--node-retry-border); }\n  .node--decision.node--failed .diamond-body { fill: var(--node-failed-bg); stroke: var(--node-failed-border); }\n  .node--decision.node--skipped .diamond-body { fill: var(--node-skipped-bg); stroke: var(--node-skipped-border); stroke-dasharray: 4 5; }\n  .node--decision.is-selected .diamond-body { fill: var(--node-selected-bg); stroke: var(--amber); stroke-width: 2; }\n  .node--decision.is-selected .node-diamond { filter: drop-shadow(0 0 6px var(--node-selected-glow)); }\n  .node--decision.is-live .diamond-body { fill: var(--node-live-bg); stroke: var(--amber); stroke-width: 1.8; }\n  .node--decision.is-live::after { display: none; }\n  .node--decision.is-live .diamond-halo { animation: diamondPulse 1.35s ease-out infinite; }\n  .node--decision:focus-visible { outline: none; }\n  .node--decision:focus-visible .diamond-body { stroke: var(--focus-ring); stroke-width: 2.4; }\n  .node--decision:focus-visible .node-diamond { filter: drop-shadow(0 0 5px var(--focus-ring)); }\n  .node--decision .node-content {\n    position: relative; z-index: 1; display: flex; flex-direction: column; align-items: center;\n    width: 84px; text-align: center;\n  }\n  .node--decision .node-top { height: 11px; }\n  .node--decision .node-title { margin-top: 3px; font-size: 13.5px; max-width: none; white-space: nowrap; }\n  .node--decision .node-meta { margin-top: 2px; font-size: 8.5px; max-width: none; overflow: visible; }\n  @keyframes diamondPulse {\n    0% { opacity: .8; stroke-width: 1.3; }\n    70% { opacity: 0; stroke-width: 5.5; }\n    100% { opacity: 0; stroke-width: 5.5; }\n  }\n  .canvas-legend {\n    position: absolute; left: 12px; bottom: 10px; z-index: 6;\n    display: flex; flex-wrap: wrap; align-items: center; gap: 5px 11px;\n    max-width: calc(100% - 24px); padding: 6px 9px;\n    border: 1px solid var(--line); border-radius: 8px;\n    background: var(--legend-bg);\n    font-size: 10.5px; line-height: 1.2; color: var(--text-2);\n    pointer-events: none;\n  }\n  .legend-item { display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; }\n  .legend-dot { width: 7px; height: 7px; border-radius: 50%; flex: none; }\n  .legend-dot--success { background: var(--mint); }\n  .legend-dot--retry { background: var(--amber); }\n  .legend-dot--failed { background: var(--coral); }\n  .legend-dot--skip { background: transparent; border: 1px dashed var(--edge-skip); width: 8px; height: 8px; }\n  .legend-dot--info { background: var(--sky); }\n  .node--info { border-color: var(--sky-line); background: var(--sky-soft); }\n  .node--info .node-state { color: var(--sky); }\n  .node--info .node-meta { color: var(--text-3); }\n  .legend-glyph { width: 11px; height: 8px; flex: none; border: 1.3px solid var(--text-2); border-radius: 1px; }\n  .legend-glyph--decision { width: 8px; height: 8px; margin: 0 1.5px; border-radius: 1.5px; transform: rotate(45deg); }\n  .legend-glyph--terminal { border-radius: 5px; }\n  .legend-line { width: 15px; height: 0; flex: none; border-top: 1.5px solid var(--edge-main); }\n  .legend-line--active { border-color: var(--amber); }\n  .legend-line--skip { border-top-style: dashed; border-color: var(--edge-skip); }\n  .legend-line--flow { position: relative; overflow: visible; }\n  .legend-line--flow::after {\n    content: ''; position: absolute; top: -1.8px; left: 0; width: 6px; height: 4.4px; border-radius: 2.4px;\n    background: var(--flow-main); animation: legendFlow 1.4s linear infinite;\n  }\n  .pan-hint {\n    position: absolute; right: 14px; bottom: 13px; z-index: 5;\n    display: inline-flex; align-items: center; gap: 5px;\n    font: 400 10px/1.2 var(--font-mono); color: var(--text-3);\n    pointer-events: none;\n  }\n  .timeline {\n    display: flex; flex-direction: column; gap: 8px;\n    min-width: 0; min-height: 0; padding: 9px 14px 11px 18px;\n    border-top: 1px solid var(--line); background: var(--timeline-bg);\n  }\n  .tl-head { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; min-width: 0; }\n  .tl-title { display: flex; align-items: baseline; gap: 9px; min-width: 0; }\n  .tl-total { font: 400 10px/1.3 var(--font-mono); color: var(--text-3); white-space: nowrap; font-variant-numeric: tabular-nums; }\n  .tl-controls { display: flex; align-items: center; gap: 8px; flex: 1 1 220px; min-width: 0; margin-left: auto; }\n  .tl-play { width: 30px; height: 30px; padding: 0; flex: none; }\n  .tl-range {\n    -webkit-appearance: none; appearance: none;\n    flex: 1; min-width: 70px; height: 22px; margin: 0; background: transparent; cursor: pointer;\n  }\n  .tl-range::-webkit-slider-runnable-track {\n    height: 4px; border-radius: 4px;\n    background: linear-gradient(to right, var(--amber) 0, var(--amber) var(--fill, 100%), var(--range-track) var(--fill, 100%), var(--range-track) 100%);\n  }\n  .tl-range::-webkit-slider-thumb {\n    -webkit-appearance: none; width: 12px; height: 12px; margin-top: -4px;\n    border-radius: 50%; background: var(--amber); border: 2px solid var(--timeline-bg);\n    box-shadow: 0 0 0 1px var(--amber);\n  }\n  .tl-range::-moz-range-track { height: 4px; border-radius: 4px; background: var(--range-track); }\n  .tl-range::-moz-range-progress { height: 4px; border-radius: 4px; background: var(--amber); }\n  .tl-range::-moz-range-thumb { width: 9px; height: 9px; border-radius: 50%; background: var(--amber); border: 2px solid var(--timeline-bg); }\n  .tl-time { flex: none; min-width: 88px; text-align: right; font: 500 10px/1.3 var(--font-mono); color: var(--text-2); white-space: nowrap; font-variant-numeric: tabular-nums; }\n  .speed-btn {\n    flex: none; min-width: 38px; height: 26px; padding: 0 7px;\n    border: 1px solid var(--line); border-radius: 6px; background: var(--panel);\n    font: 500 10.5px/1 var(--font-mono); color: var(--text-2); white-space: nowrap;\n    transition: border-color .18s, color .18s, background .18s;\n  }\n  .tl-body {\n    display: grid; grid-template-columns: 96px minmax(0, 1fr); column-gap: 10px; align-items: start;\n    min-width: 0; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding-right: 4px;\n    max-height: min(300px, 32vh);\n  }\n  .tl-body::-webkit-scrollbar { width: 8px; }\n  .tl-labels, .tl-tracks { overflow: visible; }\n  .tl-labels, .tl-tracks { display: flex; flex-direction: column; gap: 3px; min-width: 0; }\n  .tl-label {\n    display: block; width: 100%; height: 14px; padding: 0;\n    font-size: 11px; line-height: 14px; text-align: left; color: var(--text-2);\n    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;\n    transition: color .18s;\n  }\n  .tl-label.is-active { color: var(--amber-fg); }\n  .tl-row { position: relative; height: 14px; border-radius: 4px; background: var(--tl-row-bg); }\n  .tl-bar {\n    position: absolute; top: 3px; height: 8px; min-width: 5px; padding: 0;\n    border-radius: 999px; background: var(--tl-success);\n    transition: opacity .18s, filter .18s;\n  }\n  .tl-bar--retry { background: var(--amber); }\n  .tl-bar--failed { background: var(--coral); }\n  .tl-bar.is-active { outline: 1.5px solid var(--focus-strong); outline-offset: 1px; }\n  .tl-bar.is-pending { opacity: .22; }\n  .tl-bar.is-live { background: var(--amber); opacity: 1; animation: barBlink 1s ease-in-out infinite; }\n  .tl-bar:focus-visible { outline: 2px solid var(--focus-strong); outline-offset: 2px; }\n  .tl-label.is-pending { opacity: .35; }\n  @keyframes barBlink { 0%, 100% { opacity: 1; } 50% { opacity: .55; } }\n  .st-app.is-push { display: grid; grid-template-columns: minmax(0, 1fr) min(540px, 40%); }\n  .st-app.is-push > .app { height: 100%; }\n  .st-app.is-push > .inspector {\n    position: relative; top: auto; right: auto; bottom: auto; left: auto;\n    width: auto; transform: none; visibility: visible; box-shadow: none;\n    grid-column: 2; grid-row: 1; z-index: 1;\n  }\n  .inspector {\n    position: fixed; top: 60px; right: 0; bottom: 0; z-index: 70;\n    width: min(672px, calc(100vw - 72px));\n    display: grid; grid-template-rows: auto minmax(0, 1fr);\n    min-width: 0; min-height: 0;\n    background: var(--panel); border-left: 1px solid var(--line-strong);\n    box-shadow: var(--drawer-shadow);\n    transform: translateX(103%); visibility: hidden;\n    transition: transform .28s var(--ease), visibility 0s linear .28s;\n    will-change: transform;\n  }\n  .inspector.is-open { transform: translateX(0); visibility: visible; transition: transform .28s var(--ease), visibility 0s linear 0s; }\n  .insp-resize {\n    position: absolute; top: 0; bottom: 0; left: -1px; width: 13px; z-index: 6;\n    display: flex; align-items: center; justify-content: center;\n    cursor: col-resize; touch-action: none; outline: none;\n  }\n  .insp-resize::before {\n    content: ''; width: 3px; height: 44px; border-radius: 3px;\n    background: var(--line-strong); opacity: .6;\n    transition: opacity .16s, background-color .16s, height .16s;\n  }\n  .insp-resize:hover::before, .insp-resize.is-active::before, .insp-resize:focus-visible::before { opacity: 1; height: 64px; background: var(--amber); }\n  .insp-resize:focus-visible::before { box-shadow: 0 0 0 3px var(--amber-soft); }\n  .insp-head {\n    display: flex; align-items: center; justify-content: space-between; gap: 8px;\n    padding: calc(13px + env(safe-area-inset-top)) 14px 7px 24px;\n  }\n  .insp-close { display: inline-flex; }\n  .insp-scroll { min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding-bottom: env(safe-area-inset-bottom); }\n  #inspBody { padding: 0 24px 28px; }\n  .insp-title-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }\n  .insp-title-row > div { min-width: 0; }\n  .insp-stage { margin-bottom: 4px; font: 500 10px/1.3 var(--font-mono); letter-spacing: .07em; color: var(--amber-fg); }\n  .insp-title { font-size: 22px; font-weight: 700; line-height: 1.25; letter-spacing: -.01em; color: var(--text); overflow-wrap: anywhere; }\n  .insp-summary { margin-top: 9px; font-size: 13.5px; line-height: 1.7; color: var(--text-2); }\n  .insp-stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; margin-top: 13px; }\n  .insp-stat { min-width: 0; padding: 8px 9px; border: 1px solid var(--line); border-radius: 8px; background: var(--insp-stat-bg); }\n  .insp-stat .k { display: block; font: 400 9px/1.3 var(--font-mono); letter-spacing: .05em; color: var(--text-3); white-space: nowrap; }\n  .insp-stat .v { display: block; margin-top: 3px; font: 600 12px/1.3 var(--font-mono); color: var(--text); white-space: nowrap; font-variant-numeric: tabular-nums; }\n  .branch-note {\n    display: flex; align-items: flex-start; gap: 8px;\n    margin-top: 11px; padding: 9px 10px;\n    border: 1px solid var(--amber-line-soft); border-radius: 8px; background: var(--amber-soft);\n  }\n  .branch-note .ico { margin-top: 2px; color: var(--amber-fg); }\n  .branch-note p { font-size: 12px; line-height: 1.6; color: var(--branch-text); overflow-wrap: anywhere; }\n  .branch-note strong { font-weight: 700; color: var(--amber-fg); }\n  .branch-note--muted { border-color: var(--line); background: var(--overlay-2); }\n  .branch-note--muted .ico { color: var(--text-3); }\n  .branch-note--muted p { color: var(--text-2); }\n  .branch-note--muted strong { color: var(--text); }\n  .insp-tabs { display: flex; align-items: stretch; gap: 1px; margin-top: 15px; border-bottom: 1px solid var(--line); overflow-x: auto; scrollbar-width: none; }\n  .insp-tabs::-webkit-scrollbar { display: none; }\n  .insp-tab {\n    position: relative; flex: none;\n    display: inline-flex; align-items: center; gap: 4px;\n    padding: 8px 8px 9px; border-radius: 6px 6px 0 0;\n    font-size: 12.5px; font-weight: 600; line-height: 1.25; color: var(--text-3); white-space: nowrap;\n    transition: color .18s, background .18s;\n  }\n  .insp-tab[aria-selected=\"true\"] { color: var(--amber-fg); }\n  .insp-tab[aria-selected=\"true\"]::after {\n    content: \"\"; position: absolute; left: 8px; right: 8px; bottom: -1px; height: 2px;\n    border-radius: 2px 2px 0 0; background: var(--amber);\n  }\n  .tab-count { padding: 1px 4px; border-radius: 4px; background: var(--panel-2); font: 500 9px/1.35 var(--font-mono); color: var(--text-3); }\n  .insp-tab[aria-selected=\"true\"] .tab-count { background: var(--amber-soft); color: var(--amber-fg); }\n  .insp-panel { padding-top: 13px; }\n  .panel-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; min-width: 0; }\n  .panel-label { font-size: 11px; font-weight: 600; line-height: 1.4; letter-spacing: .02em; color: var(--text-2); }\n  .copy-btn {\n    display: inline-flex; align-items: center; gap: 5px; flex: none;\n    height: 26px; padding: 0 7px; border: 1px solid var(--line); border-radius: 6px;\n    background: var(--panel-2); font-size: 10.5px; font-weight: 600; line-height: 1; color: var(--text-2); white-space: nowrap;\n    transition: border-color .18s, color .18s, background .18s;\n  }\n  .copy-btn.is-copied { color: var(--mint); border-color: var(--mint-line); }\n  .attempt-tabs { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 11px; }\n  .attempt-btn {\n    display: inline-flex; align-items: center; gap: 5px;\n    min-height: 28px; padding: 5px 8px;\n    border: 1px solid var(--line); border-radius: 6px; background: var(--panel-2);\n    font-size: 11px; font-weight: 600; line-height: 1.25; color: var(--text-2); white-space: nowrap;\n    transition: border-color .18s, color .18s, background .18s;\n  }\n  .attempt-btn[aria-pressed=\"true\"] { border-color: var(--amber-line); background: var(--amber-soft); color: var(--amber-fg); }\n  .code-block {\n    margin: 0; padding: 11px 12px; max-height: 360px; overflow: auto;\n    border: 1px solid var(--line); border-radius: 8px; background: var(--code-bg);\n    font: 400 12px/1.68 var(--font-mono); color: var(--code-text); white-space: pre; tab-size: 2;\n    scrollbar-width: thin; scrollbar-color: var(--scroll-rail) transparent;\n  }\n  .code-block code { font: inherit; }\n  .code-block--error { border-color: var(--code-err-border); background: var(--code-err-bg); color: var(--code-err-text); }\n  .output-text {\n    padding: 11px 12px; border: 1px solid var(--line); border-radius: 8px; background: var(--code-bg);\n    font-size: 12.5px; line-height: 1.72; color: var(--code-text); white-space: pre-wrap; overflow-wrap: anywhere;\n  }\n  .insp-note { margin-top: 9px; font-size: 11.5px; line-height: 1.65; color: var(--text-3); }\n  .call-summary { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; flex-wrap: wrap; margin-bottom: 9px; }\n  .call-summary-meta { font-size: 10.5px; color: var(--text-3); }\n  .call-list { display: flex; flex-direction: column; gap: 10px; }\n  .call-attempt { display: inline-flex; align-items: center; gap: 6px; margin-top: 2px; font-size: 11px; font-weight: 700; letter-spacing: .02em; color: var(--text-2); }\n  .call-attempt-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--mint); flex: none; }\n  .call-attempt.is-fail { color: var(--coral); }\n  .call-attempt.is-fail .call-attempt-dot { background: var(--coral); }\n  .call-card { min-width: 0; padding: 10px 11px 11px; border: 1px solid var(--line); border-radius: 10px; background: var(--call-bg); }\n  .call-head { display: flex; align-items: center; justify-content: space-between; gap: 6px 8px; flex-wrap: wrap; }\n  .call-kind {\n    display: inline-flex; align-items: center; gap: 5px; height: 22px; padding: 0 7px;\n    border: 1px solid var(--line); border-radius: 6px;\n    font-size: 10.5px; font-weight: 700; line-height: 1; white-space: nowrap;\n  }\n  .call-kind--amber { color: var(--amber-fg); background: var(--amber-soft); border-color: var(--amber-line-soft); }\n  .call-kind--sky { color: var(--sky); background: var(--sky-soft); border-color: var(--sky-line); }\n  .call-kind--mint { color: var(--mint); background: var(--mint-soft); border-color: var(--mint-line); }\n  .call-kind--coral { color: var(--coral); background: var(--coral-soft); border-color: var(--coral-line); }\n  .call-kind--neutral { color: var(--text-2); background: var(--overlay-2); border-color: var(--line); }\n  .call-head-right { display: inline-flex; align-items: center; gap: 6px; margin-left: auto; font: 400 10px/1.2 var(--font-mono); color: var(--text-3); white-space: nowrap; }\n  .call-dur { color: var(--text-2); font-variant-numeric: tabular-nums; }\n  .call-status { padding: 2px 5px; border-radius: 4px; font: 600 9px/1.25 var(--font-mono); letter-spacing: .02em; }\n  .call-status.is-fail { color: var(--coral); background: var(--coral-soft); }\n  .call-status.is-wait { color: var(--amber-fg); background: var(--amber-soft); }\n  .call-name { display: block; margin-top: 8px; font: 500 11.5px/1.55 var(--font-mono); color: var(--text); overflow-wrap: anywhere; word-break: break-word; }\n  .call-io { margin-top: 10px; }\n  .call-io-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px; }\n  .call-io-label { font-size: 10.5px; font-weight: 600; letter-spacing: .02em; color: var(--text-2); }\n  .call-code { max-height: none; padding: 10px 11px; font-size: 11.5px; line-height: 1.62; white-space: pre-wrap; overflow-wrap: anywhere; }\n  .kv-list { border-top: 1px solid var(--line); }\n  .kv { padding: 10px 0 11px; border-bottom: 1px solid var(--line); }\n  .kv dt { margin-bottom: 4px; font: 500 9.5px/1.4 var(--font-mono); letter-spacing: .06em; color: var(--text-3); }\n  .kv dd { font-size: 13px; line-height: 1.68; color: var(--text); overflow-wrap: anywhere; white-space: pre-wrap; }\n  .kv dd.is-mono { font: 400 11.5px/1.65 var(--font-mono); color: var(--code-text); }\n  .log-list { list-style: none; margin: 0; padding: 0; overflow: hidden; border: 1px solid var(--line); border-radius: 8px; background: var(--code-bg); }\n  .log-line { display: flex; align-items: flex-start; gap: 7px; padding: 7px 9px; border-bottom: 1px solid var(--log-divider); font: 400 11.5px/1.55 var(--font-mono); }\n  .log-line:last-child { border-bottom: 0; }\n  .log-time { flex: none; color: var(--text-3); white-space: nowrap; font-variant-numeric: tabular-nums; }\n  .log-lvl { flex: none; min-width: 30px; margin-top: 1px; padding: 1px 3px; border-radius: 3px; font-size: 8.5px; font-weight: 600; line-height: 1.5; letter-spacing: .04em; text-align: center; }\n  .lvl-ok { color: var(--mint); background: var(--mint-soft); }\n  .lvl-info { color: var(--sky); background: var(--sky-soft); }\n  .lvl-warn { color: var(--amber); background: var(--amber-soft); }\n  .lvl-err { color: var(--coral); background: var(--coral-soft); }\n  .log-text { flex: 1; min-width: 0; color: var(--log-text); overflow-wrap: anywhere; }\n  .empty-state { padding: 24px 14px; text-align: center; border: 1px dashed var(--line-strong); border-radius: 9px; background: var(--empty-bg); }\n  .empty-icon { width: 36px; height: 36px; margin: 0 auto 9px; display: flex; align-items: center; justify-content: center; border: 1px solid var(--line); border-radius: 9px; background: var(--panel-2); color: var(--text-3); }\n  .empty-state strong { display: block; font-size: 13px; font-weight: 650; color: var(--text); }\n  .empty-state p { margin-top: 4px; font-size: 12px; line-height: 1.65; color: var(--text-2); }\n  .skip-state { margin-top: 13px; padding: 18px 14px; text-align: center; border: 1px dashed var(--line-strong); border-radius: 9px; background: var(--skip-bg); }\n  .skip-state .empty-icon { color: var(--text-2); }\n  .skip-state strong { display: block; font-size: 13.5px; font-weight: 650; color: var(--text); }\n  .skip-state p { margin-top: 5px; font-size: 12.5px; line-height: 1.7; color: var(--text-2); }\n  .theme-toggle .theme-ico--moon { display: none; }\n  &[data-theme=\"light\"] .theme-toggle .theme-ico--sun { display: none; }\n  &[data-theme=\"light\"] .theme-toggle .theme-ico--moon { display: inline-flex; }\n  @media (hover: hover) {\n    .icon-btn:hover { background: var(--panel-2); color: var(--text); }\n    .filter-chip:hover { background: var(--panel-2); color: var(--text); }\n    .filter-chip[aria-pressed=\"true\"]:hover { background: var(--amber-hover); color: var(--amber-fg); }\n    .run-item:hover { background: var(--row-hover); }\n    .run-item[aria-current=\"true\"]:hover { background: var(--row-active-hover); }\n    .btn--primary:hover { background: var(--amber-strong); }\n    .btn--ghost:hover { background: var(--panel-3); border-color: var(--line-strong); }\n    .toggle-btn:hover { background: var(--panel); color: var(--text); }\n    .toggle-btn[aria-pressed=\"true\"]:hover { background: var(--amber-hover); color: var(--amber-fg); }\n    .tool-btn:hover { background: var(--panel-3); color: var(--text); }\n    .node:hover { border-color: var(--node-hover-border); background: var(--node-hover-bg); z-index: 3; }\n    .node--skipped:hover { border-color: var(--node-skipped-hover-border); background: var(--node-skipped-hover-bg); }\n    .node.node--decision:not(.is-selected):hover .diamond-body { fill: var(--node-hover-bg); stroke: var(--node-hover-border); }\n    .node.node--decision.node--skipped:not(.is-selected):hover .diamond-body { fill: var(--node-skipped-hover-bg); stroke: var(--node-skipped-hover-border); }\n    .node.is-dim:hover { opacity: .82; }\n    .node.is-selected:hover { border-color: var(--amber); }\n    .tl-label:hover { color: var(--text); }\n    .tl-bar:hover { filter: brightness(1.14); }\n    .speed-btn:hover { border-color: var(--line-strong); color: var(--text); background: var(--panel-2); }\n    .search-box:hover { border-color: var(--line-strong); }\n    .search-result:hover { background: var(--panel-3); }\n    .search-result:hover .sr-go { color: var(--amber-fg); }\n    .insp-tab:hover { color: var(--text); background: var(--overlay-1); }\n    .copy-btn:hover { border-color: var(--line-strong); color: var(--text); background: var(--panel-3); }\n    .attempt-btn:hover { border-color: var(--line-strong); color: var(--text); }\n    .artifact:hover { border-color: var(--amber-line); background: var(--artifact-hover-bg); }\n    .artifact:hover .artifact-open { color: var(--amber-fg); }\n    .artifact:hover .artifact-icon { color: var(--amber-fg); border-color: var(--amber-line-soft); }\n    .preview-head .icon-btn:hover { background: var(--panel-2); }\n  }\n  @media (max-width: 1320px) {\n    .app { grid-template-columns: 236px minmax(0, 1fr); }\n    .topbar { grid-column: 2; }\n    .workspace { grid-column: 2; }\n    .pan-hint { display: none; }\n  }\n  @media (max-width: 860px) {\n    .app { grid-template-columns: minmax(0, 1fr); grid-template-rows: 56px minmax(0, 1fr); }\n    .topbar { grid-column: 1; grid-row: 1; gap: 8px; padding: 0 12px; }\n    .workspace { grid-column: 1; grid-row: 2; }\n    .menu-btn { display: inline-flex; }\n    .inspector { top: 56px; width: min(672px, calc(100vw - 16px)); }\n    .insp-head { padding-left: 18px; padding-right: 10px; }\n    #inspBody { padding-left: 18px; padding-right: 18px; }\n    .sidebar {\n      position: fixed; top: 0; left: 0; bottom: 0; z-index: 60;\n      width: min(304px, calc(100vw - 44px));\n      border-right: 1px solid var(--line-strong);\n      box-shadow: var(--drawer-shadow-left);\n      transform: translateX(-103%); visibility: hidden;\n      transition: transform .28s var(--ease), visibility 0s linear .28s;\n    }\n    .sidebar.is-open { transform: translateX(0); visibility: visible; transition: transform .28s var(--ease), visibility 0s linear 0s; }\n    .sidebar-close { display: inline-flex; }\n    .search-toggle { display: inline-flex; }\n    .search-box {\n      display: none; position: fixed; top: 66px; left: 12px; right: 12px; z-index: 95;\n      width: auto; height: 38px;\n      background: var(--pop-bg); box-shadow: var(--shadow);\n    }\n    .search-wrap.is-open .search-box { display: flex; }\n    .search-dropdown { position: fixed; top: 112px; left: 12px; right: 12px; width: auto; max-width: none; max-height: min(360px, 56vh); }\n    .tb-context { flex: 1 1 0; }\n    .canvas-head { padding-left: 14px; padding-right: 12px; }\n    .timeline { padding-left: 14px; padding-right: 12px; }\n  }\n  @media (max-width: 760px) {\n    #topStatus { display: none; }\n    .ver-chip { display: none; }\n    .tb-skill { font-size: 13.5px; }\n  }\n  @media (max-width: 620px) {\n    .legend-edge, .legend-shape { display: none; }\n    .tl-body { grid-template-columns: 78px minmax(0, 1fr); column-gap: 8px; }\n    .tl-label { font-size: 10.5px; }\n    .tl-controls { flex-basis: 100%; }\n    .tl-time { min-width: 82px; }\n    .canvas-legend { left: 10px; bottom: 9px; gap: 4px 9px; padding: 5px 8px; max-width: calc(100% - 20px); }\n    .ch-controls { width: 100%; margin-left: 0; }\n    .toggle-btn { flex: 1 1 auto; justify-content: center; }\n    .zoom-group { margin-left: auto; }\n    #inspBody { padding-left: 16px; padding-right: 16px; }\n    .preview-head { padding: 13px 12px 10px 14px; }\n    .preview-body { padding: 12px; }\n    .preview-foot { padding: 10px 14px; }\n    .preview-foot .btn { width: 100%; }\n    .insp-title { font-size: 20px; }\n    .btn { padding: 0 10px; }\n    .ch-icon { display: none; }\n  }\n  @media (max-width: 400px) {\n    .topbar { gap: 6px; padding: 0 10px; }\n    .tb-run { display: none; }\n    .tb-skill { font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }\n    .tb-actions { gap: 6px; }\n    .btn--primary { padding: 0 9px; gap: 5px; }\n    .timeline { padding-left: 12px; padding-right: 10px; }\n    .tl-title { gap: 7px; }\n    .ch-controls { gap: 4px; }\n  }\n  @media (prefers-reduced-motion: reduce) {\n    *, *::before, *::after {\n      animation-duration: .001ms !important;\n      animation-iteration-count: 1 !important;\n      transition-duration: .001ms !important;\n      scroll-behavior: auto !important;\n    }\n    .edge-flow, .legend-line--flow::after { display: none !important; }\n  }\n}\n\n/* ------------------------------------------------------------------ *\n * Skill Tracer · 宿主嵌入层\n * demo 是整页应用（100vh / fixed 抽屉 / fixed scrim），搬进会话标签页后\n * 必须收回容器内；另外补几个 demo 用 JS 拼出来、原本没有独立 class 的块。\n * ------------------------------------------------------------------ */\n\n.st-app {\n  position: relative;\n  display: flex;\n  flex-direction: row;\n  align-items: stretch;\n  height: 100%;\n  min-height: 0;\n  overflow: hidden;\n  font-family: var(--font-sans, inherit);\n}\n.st-app .app { flex: 1 1 auto; width: auto; min-width: 0; height: 100%; }\n.st-app .workspace { min-height: 0; }\n.st-app .main { min-height: 0; }\n.st-app .flow-viewport { min-height: 0; }\n.st-app .stage-wrap { min-height: 0; }\n.st-app .sidebar { min-height: 0; }\n.st-app .workspace { min-height: 0; }\n/* 详情 = 右侧抽屉（与 demo 同款）：从画布右侧滑出，浮在画布之上，\n   不占栅格、不推挤画布；关闭时整体滑出并隐藏。宽度由组件内联 style 决定（默认 672，可拖把手改）。 */\n.st-app .inspector {\n  position: absolute;\n  top: 60px;\n  right: 0;\n  bottom: 0;\n  z-index: 70;\n  width: min(672px, calc(100% - 72px));\n  max-width: 100%;\n  height: auto;\n  transform: translateX(103%);\n  visibility: hidden;\n  transition: transform .28s var(--ease), visibility 0s linear .28s;\n  box-shadow: var(--drawer-shadow);\n}\n.st-app .inspector.is-open {\n  transform: translateX(0);\n  visibility: visible;\n  transition: transform .28s var(--ease), visibility 0s linear 0s;\n}\n/* 顶栏在窄容器里收缩：文字按钮退化成图标 */\n.st-app .topbar { min-width: 0; gap: 8px; }\n.st-app .tb-context { min-width: 0; overflow: hidden; }\n.st-app .tb-line { min-width: 0; overflow: hidden; }\n.st-app .tb-skill { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.st-app .tb-run { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.st-app .tb-actions { flex: none; }\n.st-app .canvas-panel.is-hidden { display: none; }\n/* 窄容器（< 900px，由组件测量挂 is-narrow）：抽屉带遮罩、顶栏文字按钮退化成图标 */\n.st-app.is-narrow .btn-label { display: none; }\n.st-app.is-narrow .tb-run { display: none; }\n.st-app.is-narrow .btn.is-compact { padding-left: 8px; padding-right: 8px; }\n.st-app.is-narrow .inspector { top: 56px; width: min(672px, calc(100% - 16px)); }\n/* 抽屉遮罩：demo 里是 fixed 全屏，这里收回宿主容器内 */\n.st-app .scrim {\n  position: absolute;\n  inset: 0;\n  z-index: 65;\n  background: var(--scrim);\n}\n.st-app .scrim[hidden] { display: none; }\n/* 拖把手改宽度时，全局禁选、鼠标统一成 col-resize */\nbody.is-resizing, body.is-resizing * { cursor: col-resize !important; -webkit-user-select: none !important; user-select: none !important; }\n.st-app .flow-viewport { outline: none; }\n.st-app .insp-scroll { max-height: none; padding: 0 24px 28px; }\n/* 步骤详情的输入 / 输出（D017）：文字完整渲染、不截断，可视高度封在 10 行，\n   超出的部分在框内滚动。10 行 = 行高 1.62em × 10 + 上下 padding 20 + 边框 2，\n   与 .call-code 的 11.5px / 1.62 排版对齐。 */\n.st-app .code-wrap { min-width: 0 }\n.st-app .code-wrap .call-code {\n  max-height: calc(1.62em * 10 + 22px);\n  overflow: auto;\n  overscroll-behavior: contain;\n  scrollbar-width: thin;\n  scrollbar-color: var(--scroll-rail) transparent;\n}\n.st-app .code-wrap .call-code:focus-visible { outline: 2px solid var(--sky); outline-offset: 1px }\n/* 「展开全部」只临时放高限高，不改变「默认 10 行」的规则 */\n.st-app .code-wrap.is-open .call-code { max-height: min(56vh, 560px) }\n.st-app .code-more {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  margin-top: 6px;\n  height: 22px;\n  padding: 0 7px;\n  border: 1px solid var(--line);\n  border-radius: 6px;\n  background: var(--panel-2);\n  color: var(--text-2);\n  font-size: 10.5px;\n  font-weight: 600;\n  line-height: 1;\n  cursor: pointer;\n  transition: color .18s, border-color .18s;\n}\n.st-app .code-more:hover { color: var(--text); border-color: var(--line-strong) }\n.st-app .code-more-ico { transform: rotate(90deg); transition: transform .18s }\n.st-app .code-more-ico.is-open { transform: rotate(-90deg) }\n/* demo 把画布 SVG 写死成 1068×528，而图是动态尺寸：交给 viewBox 自己缩放 */\n.st-app .edge-layer { width: 100%; height: 100%; }\n.st-app .tl-bar { min-width: 4px; }\n.st-app .edge { opacity: .82; }\n/* 连线上流动的珠子：接近 demo 的 .95 / 4.4（之前降到 .5/3.2 是为了压住一版「不动的虚线」） */\n.st-app .edge-flow { opacity: .9; stroke-width: 4.2; }\n.st-app .timeline { flex: 0 0 auto; }\n@media (max-width: 860px) { .st-app .insp-scroll { padding-left: 18px; padding-right: 18px; } }\n\n/* 内联补充块 */\n.legend { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; }\n.legend-item {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  font-size: 10.5px;\n  color: var(--text-3);\n  white-space: nowrap;\n}\n.insp-blocks { display: flex; flex-direction: column; gap: 16px; min-width: 0; }\n.insp-block { display: flex; flex-direction: column; gap: 7px; min-width: 0; }\n.chip-row { display: flex; flex-wrap: wrap; gap: 6px; }\n.filter-chip.is-static { cursor: default; }\n.filter-chip.is-static:hover { border-color: var(--line); color: var(--text-2); background: var(--panel-2); }\n.loading-state {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  gap: 10px;\n  width: 100%;\n  height: 100%;\n  color: var(--text-3);\n  font-size: 12px;\n}\n.loading-state p { margin: 0; }\n.artifact-list { display: flex; flex-direction: column; gap: 8px; }\n.artifact-row {\n  display: flex;\n  align-items: center;\n  gap: 9px;\n  padding: 8px 10px;\n  border: 1px solid var(--line);\n  border-radius: 9px;\n  background: var(--call-bg);\n  color: var(--text-2);\n}\n.artifact-row .ico { flex: none; color: var(--text-3); }\n.artifact-path {\n  flex: 1 1 auto;\n  min-width: 0;\n  font: 500 11.5px/1.5 var(--font-mono);\n  color: var(--text);\n  overflow-wrap: anywhere;\n}\n.artifact-row .btn { flex: none; }\n.node-layer .node { text-align: left; }\n.node-title {\n  display: -webkit-box;\n  -webkit-line-clamp: 2;\n  -webkit-box-orient: vertical;\n  overflow: hidden;\n}\n.node--start .node-title,\n.node--end .node-title { -webkit-line-clamp: 1; }\n\n/* 画布：真失败（failed / interrupted）仍用居中红框浮窗，可关闭、不占画布高度；\n   同时给画布行一个下限，避免任何宿主布局把步骤图压成 0 高 */\n/* 三行：标题 / 可选的「完成（有报错）」提示条 / 流程图。\n   提示条不渲染时第二行塌成 0，流程图仍然占满剩下的高度。 */\n.st-app .canvas-panel {\n  position: relative;\n  grid-template-rows: auto auto minmax(240px, 1fr);\n}\n.st-app .canvas-panel > .flow-viewport {\n  grid-row: 3;\n  min-height: 240px;\n  height: auto;\n}\n.st-app .run-modal {\n  position: absolute;\n  left: 50%;\n  top: 50%;\n  transform: translate(-50%, -50%);\n  z-index: 8;\n  width: min(580px, calc(100% - 56px));\n  display: flex;\n  flex-direction: column;\n  border: 2px solid var(--coral);\n  border-radius: 12px;\n  background: var(--panel);\n  box-shadow: 0 22px 56px -16px rgba(0, 0, 0, .62), 0 0 0 1px rgba(0, 0, 0, .25);\n  overflow: hidden;\n}\n.st-app .run-modal-head {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 10px 10px 9px 14px;\n  border-bottom: 1px solid var(--coral-line);\n  background: var(--coral-soft);\n}\n.st-app .run-modal-ico { flex: none; color: var(--coral); }\n.st-app .run-modal-head strong {\n  flex: 1 1 auto;\n  min-width: 0;\n  font-size: 12.5px;\n  font-weight: 700;\n  line-height: 1.45;\n  color: var(--coral);\n}\n.st-app .run-modal-close { flex: none; }\n.st-app .run-modal-scroll { max-height: min(300px, 34vh); overflow: auto; padding: 10px 14px; }\n.st-app .run-modal-scroll pre {\n  margin: 0;\n  font: 400 11.5px/1.6 var(--font-mono);\n  color: var(--text-2);\n  white-space: pre-wrap;\n  overflow-wrap: anywhere;\n}\n.st-app .run-modal-foot {\n  display: flex;\n  justify-content: flex-end;\n  gap: 8px;\n  padding: 10px 12px;\n  border-top: 1px solid var(--line);\n  background: var(--panel-2);\n}\n.st-app .run-modal-ok { background: var(--coral); color: #fff; }\n.st-app .run-modal-ok:hover { background: var(--coral); filter: brightness(1.06); }\n/* 完成但途中有报错：标题下方的一条琥珀色提示（不弹红框、不盖住流程图节点） */\n.st-app .run-notice {\n  display: flex;\n  align-items: flex-start;\n  gap: 9px;\n  margin: 8px 12px 0;\n  padding: 8px 10px 8px 12px;\n  border: 1px solid var(--amber-line);\n  border-radius: 10px;\n  background: var(--amber-soft);\n  cursor: default;\n  -webkit-user-select: text;\n  user-select: text;\n}\n.st-app .run-notice-ico { flex: none; margin-top: 1px; color: var(--amber-fg); }\n.st-app .run-notice-body { flex: 1 1 auto; min-width: 0; }\n.st-app .run-notice-body strong {\n  display: block;\n  font-size: 12px;\n  font-weight: 700;\n  line-height: 1.45;\n  color: var(--amber-fg);\n}\n.st-app .run-notice-body p {\n  margin: 2px 0 0;\n  font-size: 11px;\n  line-height: 1.5;\n  color: var(--text-2);\n}\n.st-app .run-notice-pre {\n  margin: 6px 0 0;\n  padding: 6px 8px;\n  max-height: 46px;\n  overflow: auto;\n  border: 1px solid var(--line);\n  border-radius: 7px;\n  background: var(--panel);\n  font: 400 10.5px/1.55 var(--font-mono);\n  color: var(--text-2);\n  white-space: pre-wrap;\n  overflow-wrap: anywhere;\n}\n.st-app .run-notice-foot { flex: none; display: flex; align-items: center; gap: 6px; }\n.st-app .run-notice-close { flex: none; }\n/* 图例里「完成（有报错）」用琥珀色空心圈，和「进行中」的实心点区分开 */\n.st-app .legend-dot--degraded {\n  width: 8px;\n  height: 8px;\n  background: var(--amber-soft);\n  border: 1.5px solid var(--amber);\n}\n.st-app .is-spinning { animation: st-spin .9s linear infinite; }\n@keyframes st-spin { to { transform: rotate(360deg); } }\n/* 版本不一致提示（D018）：宿主主进程还跑着旧版投影时，顶栏亮一颗琥珀色小标，\n   鼠标悬停说明「为什么还是截断的」以及该怎么修。 */\n.st-app .ver-chip--warn {\n  border-color: var(--amber-line);\n  background: var(--amber-soft);\n  color: var(--amber-fg);\n  font-weight: 600;\n  cursor: help;\n}\n\n/* 字号整体放大（D019）：ui.css 由 demo 生成、不能手改，放大口径全部收敛在这里。\n   前缀写成 .st-app.st-app 是为了压过 ui.css 里 .st-app 下嵌套选择器的优先级（同优先级靠顺序也能赢，\n   但抽屉/时间轴里有更深的一层嵌套，这里统一抬高一级，避免以后生成 ui.css 时顺序变化翻车）。 */\n\n/* ---- 侧栏 ---- */\n.st-app.st-app .brand-name { font-size: 21px; }\n.st-app.st-app .brand-sub { font-size: 10px; }\n.st-app.st-app .eyebrow { font-size: 11.5px; }\n.st-app.st-app .demo-tag { font-size: 10.5px; }\n.st-app.st-app .agent-info strong { font-size: 14.5px; }\n.st-app.st-app .agent-info span { font-size: 12.5px; }\n.st-app.st-app .agent-state { font-size: 12px; }\n.st-app.st-app .skill-info strong { font-size: 15.5px; }\n.st-app.st-app .history-title h2 { font-size: 16px; }\n.st-app.st-app .filter-chip { font-size: 13px; }\n.st-app.st-app .run-title { font-size: 14.5px; }\n.st-app.st-app .run-meta { font-size: 11px; }\n.st-app.st-app .run-time { font-size: 11px; }\n.st-app.st-app .history-empty strong { font-size: 15px; }\n.st-app.st-app .history-empty p { font-size: 13.5px; }\n.st-app.st-app .sidebar-foot { font-size: 12px; }\n.st-app.st-app .brand-logo { width: 38px; height: 38px; }\n\n/* ---- 顶栏 ---- */\n.st-app.st-app .pill { font-size: 11.5px; }\n.st-app.st-app .btn { font-size: 13.5px; }\n.st-app.st-app .btn--small { font-size: 12.5px; }\n.st-app.st-app .tb-skill { font-size: 15.5px; }\n.st-app.st-app .tb-run { font-size: 12.5px; }\n.st-app.st-app .ver-chip { font-size: 10.5px; }\n.st-app.st-app .ch-title h1 { font-size: 15px; }\n.st-app.st-app .ch-title p { font-size: 11px; }\n.st-app.st-app .toggle-btn { font-size: 12.5px; }\n\n/* ---- 画布 ---- */\n.st-app.st-app .edge-label text { font-size: 11.5px; }\n.st-app.st-app .node-index { font-size: 10px; }\n.st-app.st-app .node-title { font-size: 15.5px; }\n.st-app.st-app .node-meta { font-size: 10px; }\n.st-app.st-app .node--start .node-title,\n.st-app.st-app .node--end .node-title { font-size: 15px; }\n.st-app.st-app .node--decision .node-title { font-size: 14px; }\n.st-app.st-app .node--decision .node-meta { font-size: 9.5px; }\n.st-app.st-app .canvas-legend { font-size: 11.5px; }\n\n/* ---- 时间轴：行高一起抬，否则放大后字会顶到相邻行 ---- */\n.st-app.st-app .tl-body { grid-template-columns: 102px minmax(0, 1fr); }\n.st-app.st-app .tl-label { height: 16px; line-height: 16px; font-size: 12.5px; }\n.st-app.st-app .tl-row { height: 16px; }\n.st-app.st-app .tl-bar { top: 4px; height: 8px; }\n\n/* ---- 右栏抽屉 ---- */\n.st-app.st-app .insp-stage { font-size: 11px; }\n.st-app.st-app .insp-title { font-size: 24px; }\n.st-app.st-app .insp-summary { font-size: 15px; }\n.st-app.st-app .insp-stat .k { font-size: 10px; }\n.st-app.st-app .insp-stat .v { font-size: 13.5px; }\n.st-app.st-app .branch-note p { font-size: 13px; }\n.st-app.st-app .insp-tab { font-size: 14px; }\n.st-app.st-app .tab-count { font-size: 10px; }\n.st-app.st-app .panel-label { font-size: 12px; }\n.st-app.st-app .copy-btn { font-size: 11.5px; }\n.st-app.st-app .attempt-btn { font-size: 12px; }\n.st-app.st-app .code-block { font-size: 13px; }\n.st-app.st-app .call-code { font-size: 12.5px; }\n.st-app.st-app .output-text { font-size: 14px; }\n.st-app.st-app .insp-note { font-size: 13px; }\n.st-app.st-app .call-summary-meta { font-size: 11.5px; }\n.st-app.st-app .call-attempt { font-size: 12px; }\n.st-app.st-app .call-attempt-dot { width: 8px; height: 8px; }\n.st-app.st-app .call-kind { height: 24px; font-size: 11.5px; }\n.st-app.st-app .call-head-right { font-size: 11px; }\n.st-app.st-app .call-status { font-size: 10px; }\n.st-app.st-app .call-name { font-size: 12.5px; }\n.st-app.st-app .call-io-label { font-size: 11.5px; }\n.st-app.st-app .kv dt { font-size: 10.5px; }\n.st-app.st-app .kv dd { font-size: 14.5px; }\n.st-app.st-app .kv dd.is-mono { font-size: 12.5px; }\n.st-app.st-app .log-line { font-size: 12.5px; }\n.st-app.st-app .log-lvl { min-width: 32px; font-size: 9.5px; }\n.st-app.st-app .empty-state strong { font-size: 15px; }\n.st-app.st-app .empty-state p { font-size: 13.5px; }\n.st-app.st-app .code-more { font-size: 11.5px; }\n.st-app.st-app .legend-item { font-size: 11.5px; }\n\n/* ---- embed 层自有文案 ---- */\n.st-app .loading-state { font-size: 13px; }\n.st-app .artifact-path { font-size: 12.5px; }\n.st-app .run-modal-head strong { font-size: 13.5px; }\n.st-app .run-modal-scroll pre { font-size: 12.5px; }\n.st-app .run-notice-body strong { font-size: 13px; }\n.st-app .run-notice-body p { font-size: 12px; }\n.st-app .run-notice-pre { font-size: 11.5px; }\n\n/* ---- 关键帧必须放在顶层（D020）----\n * ui.css 是生成文件，把整份 demo CSS 包进了 `.st-app { ... }`。CSS 嵌套只允许条件组规则\n * （@media / @supports），**嵌套的 @keyframes 会被浏览器整块丢弃**：名字能写、动画不跑。\n * 表现就是「方框之间的连线不流动、进行中的节点不呼吸、活动时间轴不闪」。\n * scripts/build-ui-css.mjs 已修成把 keyframes 提到顶层；在 ui.css 重新生成之前，\n * 这里补一份顶层定义兜底（内容与 ui.css 里那几块一致，重复定义无害）。 */\n@keyframes dashFlow { to { stroke-dashoffset: -20; } }\n@keyframes edgeFlow { to { stroke-dashoffset: -18; } }\n@keyframes legendFlow { from { transform: translateX(-6px); } to { transform: translateX(15px); } }\n@keyframes livePulse {\n  0% { transform: scale(1); opacity: .72; }\n  70% { transform: scale(1.045); opacity: 0; }\n  100% { transform: scale(1.045); opacity: 0; }\n}\n@keyframes diamondPulse {\n  0% { opacity: .8; stroke-width: 1.3; }\n  70% { opacity: 0; stroke-width: 5.5; }\n  100% { opacity: 0; stroke-width: 5.5; }\n}\n@keyframes barBlink {\n  0%, 100% { opacity: 1; }\n  50% { opacity: .55; }\n}\n"
    const ST_STRINGS = {"en":{"tab.label":"Skill Tracer","run.running.label":"Running","run.running.short":"Running","run.success.label":"Succeeded","run.success.short":"Success","run.loaded.label":"Skill loaded","run.loaded.short":"Loaded","run.degraded.label":"Done with errors","run.degraded.short":"Errors","run.failed.label":"Failed","run.failed.short":"Failed","run.interrupted.label":"Interrupted","run.interrupted.short":"Stopped","stage.done":"Completed","stage.live":"Running","stage.skipped":"Not matched","stage.pending":"Pending","stage.failed":"Failed","stage.info":"Section","call.kind.skill":"Skill","call.kind.tool":"Tool","call.kind.sub":"Subcall","time.unknown":"Unknown time","time.today":"Today","time.yesterday":"Yesterday","time.daysAgo":"{n} days ago","time.date":"{month} {day}","run.loadedOnly":"Loaded only · no tools run","run.stages":"{done}/{total} stages","run.calls":"{n} calls","run.calls.one":"{n} call","run.errors":"{n} errors","run.errors.one":"{n} error","graph.start":"Start","graph.running":"Running","graph.notRun":"Not run","graph.end":"End","graph.waiting":"Waiting for next step","graph.noSteps":"No steps yet","graph.referenceSection":"Reference section","graph.sectionMeta":"{chars} chars · section","common.empty":"(empty)","common.copy":"Copy","common.copied":"Copied","common.nothing":"Nothing here","common.listSep":"; ","code.expand":"Expand all","code.collapse":"Collapse (back to 10 lines)","history.all":"All","history.success":"Success","history.loaded":"Loaded","history.attention":"Needs attention","history.runs":"{n} runs","history.runs.one":"{n} run","history.brandSub":"Session skill tracing","history.observing":"Observing session","history.skillTitle":"Skill calls in this session","history.readOnly":"{session} · read-only","history.headEyebrow":"Call history","history.headTitle":"Skill runs in this session","history.emptyTitle":"No skill runs yet","history.emptyText":"No skill has been called in this session yet. Trigger one (for example, load a skill) and a run will appear here.","history.emptyFiltered":"No records match this filter. Try another one.","history.foot":"Skill calls in this session only · data from session logs · v{version}","history.unknownSkill":"(unknown skill)","topbar.flowSkill":"Flow skill","topbar.outlineSkill":"Outline skill","topbar.noSkillDoc":"No SKILL.md","topbar.directCall":"Direct call","topbar.ptcCall":"PTC subcall","topbar.startedAt":"Started {time}","topbar.endedAt":"Ended {time}","topbar.refreshTitle":"Reload this session projection (does not replay the skill)","topbar.refreshing":"Refreshing","topbar.refresh":"Refresh","topbar.inspectRun":"View in native view","topbar.copyJson":"Copy run JSON","topbar.staleTitle":"Host projection is v{host}, client is v{client}: input and output are still truncated by the old rules. Quit DSH completely and reopen it (refreshing the page is not enough).","topbar.staleLabel":"Host projection v{host} · restart DSH","failure.interrupted":"The session ended or was cancelled while the skill was running, so no skill result was recorded.","failure.noBody":"This step returned an error status, but the session log has no error text.","failure.unknownStep":"unknown step","failure.headInterruptedStep":"Run interrupted · step {n} “{label}”","failure.headFailedStep":"Run failed · step {n} “{label}”","failure.headInterrupted":"Run interrupted","failure.headFailed":"Run failed","failure.close":"Close failure notice","failure.locate":"Go to failed step","failure.ok":"Got it","degraded.head":"This run finished with {n} tool errors","degraded.head.one":"This run finished with {n} tool error","degraded.bodyStep":"Calls such as step {n} “{label}” returned errors; later steps retried and finished, and the skill itself did not fail.","degraded.body":"Some calls returned errors; later steps finished, and the skill itself did not fail.","degraded.locate":"Go to error step","degraded.close":"Close notice","legend.done":"Completed","legend.live":"Running","legend.skipped":"Not matched","legend.failed":"Failed","legend.degraded":"Done with errors","legend.info":"Section (outline)","node.stagePrefix":"Stage {n}: ","node.stateSep":", ","node.metaSep":", {meta}","canvas.aria":"Flow canvas: arrow keys pan, plus and minus zoom, 0 fits the window","canvas.panHint":"Drag to pan · scroll to zoom · click a node for details","timeline.aria":"Execution timeline","timeline.title":"Execution timeline","timeline.total":"Total {dur}","timeline.retained":"kept {kept} of {total} calls","timeline.steps":"{n} steps","timeline.steps.one":"{n} step","timeline.running":"running","timeline.stepFallback":"Step","timeline.callFallback":"Call","timeline.error":" · error","timeline.failed":" · failed","panel.calls.emptyTitle":"No related calls","panel.calls.emptyText":"No tool calls matched this stage; the skill may only have reasoned without calling tools.","panel.calls.emptyStep":"This step has no recorded tool calls.","panel.inspectCall":"View this call in the native view","panel.unnamedCall":"(unnamed call)","panel.input":"Input","panel.output":"Output","panel.copyInput":"Copy input","panel.copyOutput":"Copy output","panel.noArgs":"(no arguments)","panel.noOutput":"(no output / still running)","panel.callOutput":"{name} · output","panel.callInput":"{name} · input","panel.skillResult":"skill result","panel.noOutputPreview":"No output preview","panel.noOutputYet":"This stage has not produced tool output yet.","panel.skillArgs":"skill arguments","panel.noLogs":"No log lines","panel.noLogsText":"No call timeline was recorded for this stage.","panel.logSkillStart":"skill call started: {name}","panel.logCallError":"Call errored (later steps retried and finished): {text}","panel.logCallFailed":"Call failed: {text}","panel.logRunFailed":"skill run failed: {text}","panel.noArtifacts":"No artifacts detected","panel.noArtifactsText":"Artifacts are inferred from file paths in tool output; no path appeared in this step output.","panel.copyPath":"Copy path","panel.sectionSummary":"Section summary","panel.sectionEmpty":"(this section has no summary line)","panel.sectionInfo":"Section info","panel.sectionChars":"Section length","panel.numberedSection":"Numbered section","panel.yes":"Yes","panel.no":"No","panel.role":"Role","panel.roleReference":"Reference","panel.roleStep":"Step","panel.keywords":"Keywords","panel.outlineNote":"Outline skills organize content by topic sections and do not declare a linear execution flow, so sections do not map to specific calls.","inspector.title":"Step details","inspector.close":"Close step details","inspector.emptyTitle":"Select a stage or step","inspector.emptyText":"Click the flow graph or the timeline to see the calls, input, output, logs, and artifacts of this step.","inspector.stageLabel":"Stage {n} / {total}","inspector.inferred":" · inferred","inspector.stageSkipped":"SKILL.md declares this stage, but this run matched no calls to it.","inspector.stageEvidence":"The execution evidence for this stage comes from the matched tool calls.","inspector.evidenceCalls":"based on {n} calls","inspector.evidenceCalls.one":"based on {n} call","inspector.inferredNote":"This stage had no keyword hits; its range was inferred between the two matched neighboring stages.","inspector.stepLabel":"Step {n} / {total}","inspector.stepDuration":" · lasted {dur}","inspector.stepError":" · errored (absorbed by later steps)","inspector.stepFailed":" · failed","inspector.chapterLabel":"Section {n}","inspector.resizeAria":"Resize the details panel (left and right arrows, double-click to reset)","inspector.duration":"Duration","inspector.tokensIn":"Tokens in","inspector.tokensOut":"Tokens out","inspector.tabsAria":"Step information","inspector.tab.calls":"Calls","inspector.tab.output":"Output","inspector.tab.inputs":"Input","inspector.tab.logs":"Logs","inspector.tab.artifacts":"Artifacts","app.loading":"Reading session projection…","canvas.flowTitle":"SKILL.md flow","canvas.sectionsTitle":"Skill sections","canvas.sequenceTitle":"Call sequence","canvas.flowSubtitle":"{done} of {total} stages done · {skipped} not matched","canvas.outlineSubtitle":"{n} sections · outline skill (organized by topic, not a flow)","canvas.sequenceSubtitle":"No SKILL.md found; showing the call chain from session steps","canvas.focus":"Focus chain","canvas.zoomGroup":"Canvas zoom","canvas.zoomOut":"Zoom out","canvas.zoomIn":"Zoom in","canvas.fit":"Fit to window"},"zh":{"tab.label":"Skill 追踪","run.running.label":"运行中","run.running.short":"运行中","run.success.label":"运行成功","run.success.short":"成功","run.loaded.label":"仅载入技能","run.loaded.short":"仅载入","run.degraded.label":"完成（有报错）","run.degraded.short":"有报错","run.failed.label":"运行失败","run.failed.short":"失败","run.interrupted.label":"已中断","run.interrupted.short":"中断","stage.done":"已完成","stage.live":"进行中","stage.skipped":"未命中","stage.pending":"待执行","stage.failed":"失败","stage.info":"章节","call.kind.skill":"技能","call.kind.tool":"工具","call.kind.sub":"子调用","time.unknown":"未知时间","time.today":"今天","time.yesterday":"昨天","time.daysAgo":"{n} 天前","time.date":"{month}{day}日","run.loadedOnly":"仅载入 · 未执行工具","run.stages":"{done}/{total} 阶段","run.calls":"{n} 次调用","run.calls.one":"{n} 次调用","run.errors":"{n} 次报错","run.errors.one":"{n} 次报错","graph.start":"开始","graph.running":"进行中","graph.notRun":"未执行","graph.end":"结束","graph.waiting":"等待下一步","graph.noSteps":"暂无步骤","graph.referenceSection":"参考章节","graph.sectionMeta":"{chars} 字 · 章节","common.empty":"（空）","common.copy":"复制","common.copied":"已复制","common.nothing":"暂无内容","common.listSep":"；","code.expand":"展开全部","code.collapse":"收起（回到 10 行）","history.all":"全部","history.success":"成功","history.loaded":"仅载入","history.attention":"需关注","history.runs":"{n} 次","history.runs.one":"{n} 次","history.brandSub":"本会话技能追踪","history.observing":"正在观测的会话","history.skillTitle":"本会话技能调用","history.readOnly":"{session} · 只读","history.headEyebrow":"调用历史","history.headTitle":"本会话的 skill 运行","history.emptyTitle":"还没有 skill 运行","history.emptyText":"本会话还没有调用过 skill。触发一次 skill（例如加载某个技能）后，这里会出现一次运行记录。","history.emptyFiltered":"当前筛选下没有记录，换个筛选条件看看。","history.foot":"仅展示本会话的 skill 调用 · 数据来自会话日志 · v{version}","history.unknownSkill":"（未知技能）","topbar.flowSkill":"流程型技能","topbar.outlineSkill":"大纲型技能","topbar.noSkillDoc":"未取得 SKILL.md","topbar.directCall":"直接调用","topbar.ptcCall":"PTC 子调用","topbar.startedAt":"开始于 {time}","topbar.endedAt":"结束于 {time}","topbar.refreshTitle":"重新读取本会话的投影（不重放技能）","topbar.refreshing":"刷新中","topbar.refresh":"刷新","topbar.inspectRun":"在原生视图中查看","topbar.copyJson":"复制运行 JSON","topbar.staleTitle":"宿主侧投影是 v{host}，客户端是 v{client}：输入 / 输出仍按旧规则截断。请完全退出 DSH 后重新打开（只刷新页面不够）。","topbar.staleLabel":"宿主投影 v{host} · 请重启 DSH","failure.interrupted":"会话在技能执行期间结束或被取消，没有拿到技能结果。","failure.noBody":"这一步返回了错误状态，但会话日志里没有记录错误正文。","failure.unknownStep":"未知步骤","failure.headInterruptedStep":"运行中断 · 第 {n} 步「{label}」","failure.headFailedStep":"运行失败 · 第 {n} 步「{label}」","failure.headInterrupted":"运行中断","failure.headFailed":"运行失败","failure.close":"关闭失败提示","failure.locate":"定位失败步骤","failure.ok":"知道了","degraded.head":"本次运行已完成，途中有 {n} 次工具报错","degraded.head.one":"本次运行已完成，途中有 {n} 次工具报错","degraded.bodyStep":"第 {n} 步「{label}」等调用返回了错误，后续步骤已重试并跑完；技能本身没有失败。","degraded.body":"部分调用返回了错误，后续步骤已跑完；技能本身没有失败。","degraded.locate":"定位报错步骤","degraded.close":"关闭提示","legend.done":"已完成","legend.live":"进行中","legend.skipped":"未命中","legend.failed":"失败","legend.degraded":"完成（有报错）","legend.info":"章节（大纲型）","node.stagePrefix":"阶段 {n}：","node.stateSep":"，","node.metaSep":"，{meta}","canvas.aria":"流程画布：方向键平移，加减号缩放，0 适应窗口","canvas.panHint":"拖动平移 · 滚轮缩放 · 点击节点查看详情","timeline.aria":"执行时间轴","timeline.title":"执行时间轴","timeline.total":"总耗时 {dur}","timeline.retained":"保留 {kept} / 共 {total} 次调用","timeline.steps":"{n} 个步骤","timeline.steps.one":"{n} 个步骤","timeline.running":"进行中","timeline.stepFallback":"步骤","timeline.callFallback":"调用","timeline.error":" · 报错","timeline.failed":" · 失败","panel.calls.emptyTitle":"没有关联调用","panel.calls.emptyText":"该阶段没有匹配到工具调用；也可能是技能只做了推理、没有落工具。","panel.calls.emptyStep":"该步骤没有记录到工具调用。","panel.inspectCall":"在原生视图中查看该调用","panel.unnamedCall":"（未命名调用）","panel.input":"输入","panel.output":"输出","panel.copyInput":"复制输入","panel.copyOutput":"复制输出","panel.noArgs":"（无参数）","panel.noOutput":"（无输出 / 仍在执行）","panel.callOutput":"{name} · 输出","panel.callInput":"{name} · 输入","panel.skillResult":"skill 调用结果","panel.noOutputPreview":"没有输出预览","panel.noOutputYet":"该阶段尚未产生工具输出。","panel.skillArgs":"skill 调用参数","panel.noLogs":"没有日志行","panel.noLogsText":"该阶段没有记录到调用时间线。","panel.logSkillStart":"skill 调用发起：{name}","panel.logCallError":"调用报错（后续步骤已重试跑完）：{text}","panel.logCallFailed":"调用失败：{text}","panel.logRunFailed":"skill 运行失败：{text}","panel.noArtifacts":"没有识别到产物","panel.noArtifactsText":"产物是从工具输出里按文件路径推断的；这一步的输出中没有出现路径。","panel.copyPath":"复制路径","panel.sectionSummary":"章节摘要","panel.sectionEmpty":"（该章节没有摘要行）","panel.sectionInfo":"章节信息","panel.sectionChars":"章节字数","panel.numberedSection":"编号章节","panel.yes":"是","panel.no":"否","panel.role":"角色","panel.roleReference":"参考","panel.roleStep":"步骤","panel.keywords":"关键词","panel.outlineNote":"大纲型技能按主题章节组织，不声明线性执行流程，因此章节不映射到具体调用。","inspector.title":"步骤详情","inspector.close":"关闭步骤详情","inspector.emptyTitle":"选择一个阶段或步骤","inspector.emptyText":"在左侧流程图或底部时间轴上点一下，就能看到这一步的调用、输入、输出、日志与产物。","inspector.stageLabel":"阶段 {n} / {total}","inspector.inferred":" · 区间推断","inspector.stageSkipped":"SKILL.md 声明了这一阶段，但本次运行没有匹配到对应调用。","inspector.stageEvidence":"该阶段的执行证据来自匹配到的工具调用。","inspector.evidenceCalls":"依据 {n} 次调用","inspector.evidenceCalls.one":"依据 {n} 次调用","inspector.inferredNote":"该阶段本身没有关键词命中，区间由前后两个已匹配阶段夹出，属于推断结果","inspector.stepLabel":"步骤 {n} / {total}","inspector.stepDuration":" · 持续 {dur}","inspector.stepError":" · 报错（已被后续步骤吸收）","inspector.stepFailed":" · 失败","inspector.chapterLabel":"章节 {n}","inspector.resizeAria":"调整详情面板宽度（左右方向键，双击复位）","inspector.duration":"耗时","inspector.tokensIn":"输入 Tokens","inspector.tokensOut":"输出 Tokens","inspector.tabsAria":"步骤信息","inspector.tab.calls":"调用","inspector.tab.output":"输出","inspector.tab.inputs":"输入","inspector.tab.logs":"日志","inspector.tab.artifacts":"产物","app.loading":"正在读取会话投影 …","canvas.flowTitle":"SKILL.md 驱动流程图","canvas.sectionsTitle":"技能章节","canvas.sequenceTitle":"调用序列","canvas.flowSubtitle":"已执行 {done} / {total} 个阶段 · {skipped} 个未命中","canvas.outlineSubtitle":"{n} 个章节 · 大纲型技能（按主题组织，非流程）","canvas.sequenceSubtitle":"未取到 SKILL.md，按会话步骤展示调用链","canvas.focus":"聚焦链路","canvas.zoomGroup":"画布缩放","canvas.zoomOut":"缩小","canvas.zoomIn":"放大","canvas.fit":"适应窗口"}}

/* ==== client.src/00-core.js ==== */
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
const ST_VERSION = '0.7.0'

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

/* ==== client.src/05-i18n.js ==== */
/* ------------------------------------------------------------------ *
 * Skill Tracer · i18n
 * 所有面向用户的文案都在这里取：字典来自 client.src/locales/{en,zh}.json，
 * 构建时由 scripts/build-client.mjs 注入成 ST_STRINGS。运行时把两份字典
 * 注册到 DSH 的 locale 服务（命名空间 'skill-tracer'），并跟随宿主的语言
 * 设置切换；未安装 locale 服务时（预览页 / 旧宿主）回落到英文。
 * ------------------------------------------------------------------ */

const ST_NS = 'skill-tracer'
const ST_FALLBACK_LOCALE = 'en'

/* 宿主 locale 服务（apply 时挂上）：读当前语言、拼本地化日期用 */
let ST_LOCALE_SERVICE = null
/* 当前翻译函数：用槽位注入的 t（每次语言切换会换一个新函数） */
let ST_TRANSLATE = null
let ST_LOCALE_ID = ST_FALLBACK_LOCALE

/* {name} 占位符替换：回退路径自己实现一份，和 locale 服务的语义一致 */
function stFormat(template, params) {
  const text = String(template)
  if (!params) return text
  return text.replace(/\{(\w+)\}/g, (match, key) =>
    Object.prototype.hasOwnProperty.call(params, key) ? String(params[key]) : match,
  )
}

/* 英文单复数：{n} 为 1 时优先用 <key>.one 变体；zh 两种键文案相同 */
function stVariantKey(key, params) {
  if (!params || typeof params.n !== 'number') return key
  let rule = 'other'
  try {
    rule = new Intl.PluralRules(ST_LOCALE_ID).select(params.n)
  } catch (err) {
    rule = params.n === 1 ? 'one' : 'other'
  }
  if (rule === 'other') return key
  const dict = (ST_STRINGS && ST_STRINGS[ST_FALLBACK_LOCALE]) || {}
  return Object.prototype.hasOwnProperty.call(dict, key + '.' + rule) ? key + '.' + rule : key
}

/* 取一条文案：优先走宿主翻译（带语言回退链），否则用英文兜底 */
function tr(key, params) {
  const name = stVariantKey(key, params)
  if (typeof ST_TRANSLATE === 'function') return ST_TRANSLATE(name, params)
  const dict = (ST_STRINGS && ST_STRINGS[ST_FALLBACK_LOCALE]) || {}
  const text = Object.prototype.hasOwnProperty.call(dict, name) ? dict[name] : name
  return stFormat(text, params)
}

function stUseTranslate(translate) {
  if (typeof translate === 'function') ST_TRANSLATE = translate
}

/* 当前生效的语言（BCP 47）：用于 Intl 的月份 / 日期格式化 */
function stActiveLocale() {
  try {
    const snap = ST_LOCALE_SERVICE && ST_LOCALE_SERVICE.getSnapshot ? ST_LOCALE_SERVICE.getSnapshot() : null
    if (snap && typeof snap.active === 'string' && snap.active) return snap.active
  } catch (err) {
    /* 宿主 locale 服务异常时按英文处理，不让界面挂掉 */
  }
  return ST_FALLBACK_LOCALE
}

/* 视图每次渲染时同步：t 是槽位给的，语言 id 从宿主快照读 */
function stSyncLocale(translate) {
  stUseTranslate(translate)
  ST_LOCALE_ID = stActiveLocale()
}

/* 语言快照版本：切语言时翻译函数引用不变（namespace 绑定是稳定的），
   视图靠 revision 判断「这次渲染要不要重算带文案的结果」 */
function stLocaleRevision() {
  try {
    const snap = ST_LOCALE_SERVICE && ST_LOCALE_SERVICE.getSnapshot ? ST_LOCALE_SERVICE.getSnapshot() : null
    return snap && typeof snap.revision === 'number' ? snap.revision : 0
  } catch (err) {
    return 0
  }
}

/* 注册字典并绑定命名空间；在 apply 里调用一次即可 */
function stRegisterLocale(ctx) {
  const locale = ctx.locale
  if (!locale) return null
  ST_LOCALE_SERVICE = locale
  const register = () => locale.register(ST_NS, {
    en: ST_STRINGS.en,
    zh: ST_STRINGS.zh,
  })
  if (typeof ctx.effect === 'function') ctx.effect(register, 'skill-tracer: UI dictionaries')
  else register()
  const translate = locale.bind(ST_NS)
  stUseTranslate(translate)
  return translate
}

function stMonthShort(monthIndex) {
  try {
    return new Intl.DateTimeFormat(ST_LOCALE_ID, { month: 'short' }).format(new Date(2020, monthIndex, 1))
  } catch (err) {
    return String(monthIndex + 1)
  }
}

/* ==== client.src/10-ui.js ==== */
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

/* ==== client.src/90-register.js ==== */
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

  },
})
