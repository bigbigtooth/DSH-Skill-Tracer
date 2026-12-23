# Skill Tracer 决策记录

> 按编号记录 Skill Tracer 的重要设计与取舍（ADR）。编号在注释、提交与讨论中引用，例如 D004。
> 这些条目记录的是**当时的决策**；后续被取代的细节，以编号更大的条目和代码为准。
>
> 整理备注（2026-12）：`demo/` 与 `scripts/build-ui-css.mjs` 已移除，`src/ui/ui.css` 现为直接维护的源文件；下文提及它们的条目保留当时原貌。

## 索引

| 编号 | 主题 |
|---|---|
| D001 | M0 先用 passthrough schema 打通链路 |
| D002 | zod 用运行时自带的，不再 passthrough |
| D003 | 数据模型 v2：一次 skill 调用 = 一个 run |
| D004 | 阶段映射增加「区间推断」 |
| D005 | 详情面板：宽视口推挤、窄视口抽屉；时间轴自己滚动 |
| D006 | 裁剪保留第 1 步与总计数 |
| D007 | 大纲型文档不显示「关键词」 |
| D008 | 静态预览用于开发期回归 |
| D009 | 直接调用（slash / 点名）也要算一次运行 |
| D010 | PTC 子调用挂在父步骤的 children 上 |
| D011 | 宿主标签页高度是 auto：详情面板必须 contain，视图必须补足高度 |
| D012 | 刷新入口、失败报告与版本号（v0.3.2） |
| D013 | 失败浮窗 + 画布兜底 + 样式注入修正（v0.3.3） |
| D014 | 途中报错不再一刀切判「运行失败」：新增 degraded |
| D015 | 真正的步骤写在 H3 里：步骤式 H3 优先 + 强锚点 + DP 对齐 |
| D016 | 详情改抽屉 + 画布可平移缩放（v0.5） |
| D017 | 详情里的输入 / 输出不再截断，改 10 行限高滚动（v0.6） |
| D018 | 顶栏提示「宿主投影 v6 · 请重启 DSH」（v0.6.1） |
| D019 | 字号与图标整体放大（v0.6.2） |
| D020 | 连线流动动效恢复：@keyframes 必须放顶层（v0.6.3） |
| D021 | 采用 MIT + NO CLAUDE（MITNC-1.0）许可证 |

---

## D001 · M0 先用 passthrough schema 打通链路
- 计划里写「zod 是否可解析待验证」。为了不在 M0 就卡在依赖解析上，先用
  `{ parse: (v) => v }` 作为 stateSchema / viewSchema，先证明投影 → 客户端这条链路是通的；
  M1 再决定是否引入真实 schema（若 zod 可解析则换 zod，否则保留 passthrough 并在单测里补校验）。
- 影响：M0 阶段不做服务端校验；不影响后续。

## D002 · zod 用运行时自带的，不再 passthrough
- DSH 运行时 profile 的 `node_modules/zod` 可解析（3.25.76），Host 插件直接 `import { z } from 'zod'` 即可，
  不需要兜底 passthrough；`stateSchema` / `viewSchema` 都换成真实 schema（宽松对象 + passthrough，避免旧缓存整包丢弃）。
- 影响：wire 出参有结构校验；旧缓存通过 `stateVersion` 整包作废（v2 语义变更升到 2，章节摘录/重复摘要修复升到 4）。
- 现状（v0.7.0）：代码已回到无依赖的 passthrough 校验器，不再引用 zod；此条保留为历史记录。

## D003 · 数据模型 v2：一次 skill 调用 = 一个 run
- v1 把「同一 turn 内的连续 step」当成一个 run，结果 skill 自身 `tool/result` 一到达就关窗，
  只能看到 1 步（用户实测 `1 step · 19ms`）。
- v2 语义：
  - **run 起点** = `skill` 工具调用；**窗口** = 该调用开始 → 下一次 skill 调用或 `turn/end`；
  - 窗口内**每一次工具调用都是这个 run 的一个步骤**（skill 调用本身是 step 1，`kind: 'skill'`）；
  - run 状态：`success`（执行过工具且无失败）/ `loaded`（只载入技能）/ `failed`（窗口内有调用失败）/ `running` / `interrupted`（skill 结果没回来本轮就结束）。
- run 随窗口自动增长，客户端能看到「现在跑到第几步、这一步在干什么」。
- 影响：`stateVersion` 2；客户端 Timeline 行 = 步骤（工具调用），Inspector 的「调用」tab 在步骤选择下就是这一次调用。

## D004 · 阶段映射增加「区间推断」
- 关键词匹配会漏（例如「准备素材」章节里实际跑的是 `read_file brief.md`），全部标「未命中」不诚实也不可用。
- 已结束的 run 上：命中阶段作为锚点，**没有命中的阶段取前后两个锚点之间的调用区间**，标 `confidence: 'inferred'`，
  UI 在阶段标题后加「· 区间推断」并在摘要里说明来源。
- 运行中的 run 不做推断（保持「未命中/进行中」的真实观感）。

## D005 · 详情面板：宽视口推挤、窄视口抽屉；时间轴自己滚动
- demo 的抽屉是覆盖式；在 1300px 左右的会话面板里会盖住画布右半边，实测观感差。
- 规则：`st-app` 宽 ≥1260px 且详情打开 → `.is-push` 栅格（画布 60% / 详情 min(540px,40%)）；否则退回覆盖抽屉。
- 时间轴：`.tl-body` 自身 `max-height: min(300px, 32vh)` 内滚，避免 100+ 步把画布压成 0。
  （不要用父级百分比给 `.timeline` 设 max-height —— 会与 grid 的 auto 轨道形成循环，把画布挤成 0。）

## D006 · 裁剪保留第 1 步与总计数
- 单 run 的 calls 上限 80 条：裁剪时**永远保留第 1 条 skill 调用**（否则 skill 结果丢失、状态误判为 interrupted），
  另记 `callTotal` 记录真实调用数；UI 显示「保留 80 / 共 103 次调用」。

## D007 · 大纲型文档不显示「关键词」
- 大纲型（Part 1/2/3 那类）章节的关键词就是标题分词，噪音大；Inspector 直接不渲染关键词块，
  并保留「章节不映射到具体调用」的说明。流程型文档仍显示关键词。

## D008 · 静态预览用于开发期回归
- `scripts/make-fixture.mjs` 从真实会话导出 `preview/fixture-real.json`，并合成 `preview/fixture-v2.json`
  （failed 8 步 / loaded / running 三个 run）。
- `preview/app.html` + `preview/vendor`（React 18 UMD，仅预览用，不进 npm 包）可以在无 DSH 环境时回归 UI：
  `python3 -m http.server 8902` + headless Chrome/CDP 截图。真实 GUI 验证用临时 `DSH_HOME` + `dsh web`。

## D009 · 直接调用（slash / 点名）也要算一次运行
- 现象：用户 `/techmoreai-video-shot …` 启动技能，Skill Tracer 一片空白。
- 原因：这类调用不走 `skill` 工具，Harness 直接把技能正文以
  `user/message` 里的 `<skill_content name="X"><skill_instructions>…` 注入；只认 `tool/call` 的模型完全看不见。
- 方案：`applyEvent` 增加 `user/message` 分支，命中 `<skill_content name>` 就开一个 `trigger: 'direct'` 的 run，
  文段里的 `<skill_instructions>` 直接喂给 `parseSkillDoc`；窗口同样到下一次 skill / `turn/end`。
  run.argsText 取最近一条普通用户消息（如 `/techmoreai-video-shot 飞书….mp4`）。

## D010 · PTC 子调用挂在父步骤的 children 上
- code 模式下模型只调 `run_code`，真正的动作是 `tool/ptc-dispatch-start/dispatch`，
  且它们带 `parentCallId`/`rootCallId` 指向根调用。
- 若把子调用也当步骤，会出现「24 个 run_code 步骤 + 44 个子步骤」的半重复时间轴。
- 方案：`apply` 阶段把子调用收进父调用的 `children`（每步最多 24 条），时间轴只数根调用；
  步骤显示名用第一个子调用（`bash ×3`），详情面板把根调用 + 子调用平铺成调用列表。
- 子调用失败也算 run 失败（`closeRun` 会检查 children.error）。
- 版本号：state v5 / view v5（旧投影缓存整体作废重放）。

## D011 · 宿主标签页高度是 auto：详情面板必须 contain，视图必须补足高度
- 现象（v0.3.0 重启后）：主画布空白，侧栏与详情面板正常。用户截图里节点全部看不到。
- 原因链：宿主 `.wSkVaW_viewArea` 是 `display:flex` 且高度 auto；我们 `.st-app` 里 `.inspector`
  是 `grid-template-rows: auto minmax(0,1fr)`，在 auto 高度下 1fr 退化成内容高度，
  于是被长代码块撑到 8567px → 反向撑高 `.st-app` → `.flow-viewport` 8113px →
  `.stage-wrap{inset:0; align-items:center}` 把 390px 的 stage 垂直居中到 y≈4075（视口外）。
- 踩坑：`contain: size` 一开始写进了 `src/ui/ui.css` 的 `.st-app.is-push > .inspector`，
  该规则在 `&` 嵌套里编译成 `.st-app .st-app.is-push > .inspector`，**永远匹配不上**
  （is-push 的定位一直由 `src/ui/embed.css` 的 `.st-app .inspector` 兜着）。故无效。
- 方案：① `src/ui/embed.css` 的 `.st-app .inspector` 加 `contain: size`（内部滚动内容不再参与根容器尺寸）；
  ② 客户端按 `window.innerHeight - rect.top` 给 `.st-app` 一个 `minHeight` 兜底，
  宿主换成定高容器时也无害；③ 窄容器（< 1260px）仍是抽屉模式，不受影响。
- 回归脚本：`/tmp/verify.mjs`（CDP）断言 `.st-app` 高度 ≈ 视口可用高度、首个 `.node` 在视口内、
  时间轴 `.tl-label` 行数 = 步骤数。

## D012 · 刷新入口、失败报告与版本号（v0.3.2）

**背景**：v0.3.1 修掉画布空白后，用户贴回仍然空白的截图，并提 4 点：没有刷新按钮、主画布仍空、
右侧栏滚轮滚不动、失败运行没有失败报告。四点同源——页面还在跑旧 bundle（v0.3.0），
且旧 bundle 的根容器被详情面板撑到 8567px，导致画布节点在屏幕外、页面滚动而不是面板内滚动。

**决策**：
1. **刷新按钮走宿主 `refreshProjections(sessionId)`**，而不是 `location.reload()`：
   - 客户端 `ctx.sessions.refreshProjections` 是官方「重读投影」入口（不重放技能、不动会话日志）；
   - 整页 reload 会丢掉当前会话选中态，体验更差。
   - 客户端 `inject` 增加 `'sessions'`，注册时闭包注入 `refresh` prop；按钮有 `is-spinning` 态。
2. **失败必须有可读解释**：画布顶部 `RunAlert` 显示「第 N 步「label」」+ 错误正文（来自
   `step.resultText`，PTC 取 errors 子调用的 `resultText`），带「定位失败步骤」；运行失败时自动
   选中首个出错步骤并打开详情。
3. **版本号写进 client bundle**：`scripts/build-client.mjs` 把 `__ST_VERSION__` 替换成
   `package.json` 的 version，侧栏脚注显示 `· v0.3.2`。用户能一眼确认加载的是哪版，避免
   「修了但没生效」的来回。
4. **高度兜底双保险**：根容器同时设 `minHeight` 和 `maxHeight`（= `window.innerHeight - rect.top`），
   即使将来宿主布局变化让详情面板再次撑高，也不会把画布顶出视口。
5. 画布结构改成 `canvas-panel > canvasHead + .canvas-body`（alert + 流程图的纵向 flex），
   避免 `canvas-panel` 的 grid 行数被第三个子元素打乱。

## D013 · 失败浮窗 + 画布兜底 + 样式注入修正（v0.3.3）

**背景**：v0.3.2 把失败提示做成画布顶部的内联条，用户反馈「界面太丑」，且主画布依然空白。要求：
① 步骤图无论成功/失败都必须显示，没跑到的步骤给出提示，不能空着；② 错误提示改成**居中的红框浮窗、可关闭、不影响画布**。

**根因线索（重要）**：`injectStyle()` 里 `document.getElementById(STYLE_ID)` 命中就 return —— 当客户端插件在
**同一页面内被重载**（桌面端升级 bundle 但不整页刷新）时，新 JS 会跑在**旧 CSS** 上：`.canvas-body` 这类
新布局规则不存在 → `canvas-body` 退化成普通 block、里面的 `.flow-viewport` 只有绝对定位子元素 → 高度塌成 0
→ 画布空白（只留 `.canvas-panel` 的背景）。这与「顶栏出现 v0.3.2 版本号、但画布空」完全吻合。

**决策**：
1. **样式注入改为幂等覆盖**：命中元素就 `setAttribute('data-version', ST_VERSION)` 并比对 `textContent`
   后写新 CSS；`apply` 里打一条 `console.info('[skill-tracer] client vX loaded')` 便于排查。
2. **失败提示改为居中浮窗** `.run-modal`：`position:absolute; left/top 50% + translate(-50%,-50%)`、
   `2px solid var(--coral)` 红框、`min(580px, 100% - 56px)` 宽、错误正文 `pre` 可滚动（`max-height:min(300px,34vh)`）、
   右上 × 与「知道了」都能关、「定位失败步骤」定位后自动关闭。**不使用遮罩**，画布保持可见可点。
   关闭状态按 runId 记忆（`dismissedAlert`），切到别的运行再切回来仍可再次看到。
3. **画布绝不允许 0 高**：`.canvas-panel { grid-template-rows: auto minmax(240px, 1fr) }` +
   `.canvas-panel > .flow-viewport { min-height: 240px }`；`GraphView.fit()` 量到 `height < 180` 时
   自设 `innerHeight * 0.44`（280–560）高度再量一次；缩放下限从 0.62 降到 **0.4**，窄窗口整图装下不裁两侧。
4. 恢复 `canvas-panel > canvasHead + GraphView` 的两行结构（浮窗是绝对定位，不需要额外的 body 包裹），
   这样即使样式只更新了一半，画布也不会因为缺少 flex 规则而塌陷。
5. 流程型技能的步骤图始终包含 SKILL.md 的**全部阶段**（未执行的显示「未命中」），不会因为失败而少画。

**验证**：temp host + headless Chrome：2560 宽深色主题下 `.flow-viewport` 822px、12 个节点、浮窗 580×166
居中（`border 2px rgb(182,60,40)`、背景 `rgb(13,20,28)`）；点「知道了」后浮窗消失、节点仍 12 个；
`#skill-tracer-style[data-version="0.3.3"]`；控制台 `[skill-tracer] client v0.3.3 loaded`。

## D014 · 途中报错不再一刀切判「运行失败」：新增 degraded
- 现象：用户 `/techmoreai-video-shot …` 跑完 24 步、最后 `pipeline.mjs ship` 成功收尾，
  Skill Tracer 却弹红框「运行失败」。会话里 4 次 run_code 报错（读错路径
  `ToolCallError: cannot read …`）都在后续步骤里被重试吸收；skill 自身是成功的
  （注入走 `source.kind="skill-invocation"`）。
- 原因：`closeRun` 用 `anyError = calls.some(call.error || children.some(child.error))`，
  窗口内**任何一次**工具报错就把整个 run 判 `failed`。
- 口径（v0.4）：
  - skill 自身失败（`skillStatus === 'failed'`）→ `failed`；
  - skill 结果没回来本轮就结束 → `interrupted`；
  - **最后一次执行调用**自己报错 → `failed`（真的挂在最后一步）；
  - 途中有报错但末步成功 → 新状态 `degraded`（完成（有报错））；
  - 全程无报错 → `success` / `loaded`。
- 关键细节：判「末步是否失败」只看根调用自己的 `error`；children 的报错只在根调用
  `status === 'running'`（还没返回）时才算。否则「PTC 子调用中途报错、父调用最终成功」
  会被误判成 failed（第一次实现就踩了这个坑）。
- run 上新增 `errorCount`（根调用 + children 的报错总数）；counters 新增 `degraded`，
  `attention = failed + interrupted + degraded`。
- UI：`degraded` 不弹红框、不自动定位；改为画布标题下方一条可关闭的琥珀色横幅
  （`RunDegradedNotice`：「本次运行已完成，途中有 N 次工具报错」+「定位报错步骤」）；
  end 节点用 retry tone；时间轴报错段用 `tl-bar--retry`；History「需关注」纳入 degraded。
  真失败（failed / interrupted）仍是画布中央的红框浮窗。
- 版本号：state v6 / view v6（旧投影缓存整体作废重放）。

## D015 · 真正的步骤写在 H3 里：步骤式 H3 优先 + 强锚点 + DP 对齐
- 现象：`techmoreai-video-shot` 的 SKILL.md 有 10 个 H2（运行契约 / 步数预算 / 五条纪律 /
  工作流 / 命令参考 / 质量门 / 边界 / 自测 / 差异 / 最终回复），真正的 9 步是「工作流」章节里的
  `### Step 0…8`。旧解析只切 H2 → 10 个「阶段」没有一个是步骤；关键词又全是泛词
  （video / shots / ship / bash），顺序贪心游标被带到最后一个阶段，其余全「未命中」。
- 方案（v0.4）：
  - **步骤式 H3 优先**：`### Step N` / `### Phase N` / `### 第 N 步` 这类强形式 ≥2 个时，
    改用它们作 role=step 阶段（mode=flow），其余章节一律降 role=reference；没有步骤式 H3 时
    保持 v0.1 的 H2 行为（`computer-use` 那种 Part 式仍是 outline）。
  - **强锚点**：命令对 `pipeline.mjs auto`（W_PAIR=20，一次调用真跑了那条命令就是该阶段跑过）
    > 标题反引号/路径标识符（W_HEADING=6，封顶 CAP_HEADING=12）> 正文路径型标识符
    （W_BODY=2，封顶 CAP_BODY=6；正文只收路径/文件名，`run_code` / `next` 这类裸标识符没有归属能力）。
  - **去噪**：关键词去停用词 + 跨阶段文档频率过滤（出现阶段数 ≥ 半数的词丢弃）；
    打分期再做调用侧去噪（出现在半数以上调用里的 token 进 noise，不计分）。
  - **对齐**：顺序贪心 → 单调 DP（`dp[i][j] = max(跳过阶段, 跳过调用, dp[i-1][j-1] + score 当 score ≥ 2)`），
    避免早期误命中把游标带偏；未锚定阶段按相邻锚点之间的空档**顺序均分**（不再整段重复判给每个阶段）；
    整轮一个锚点都没有时不做推断（全部 skipped）。
  - **收尾回复**：run 结束后若又有 assistant 回复，最后一个阶段记 `status: 'done', confidence: 'reply'`
    （`Step 8 — 交付最终回复` 靠这条命中）。
- 实测回放（目标会话）：`techmoreai-video-shot` 9 个 Step 阶段全部 ✔（定输入与范围 inferred /
  auto / 定刀：recut / prep / 判读 / 写标注 / check / ship / 交付最终回复 reply）；
  两个 run 都从 failed 变 degraded。
- 回归：`test/skilldoc.test.js` 既有 11 条断言全部保持（Part 式 outline、code fence、
  `scoreStage('无关文本', stage) === 0`、mapStages 三条），新增 6 条覆盖 H3 步骤 / 破折号编号 /
  锚点权重 / 调用侧去噪 / 空档均分 / 收尾回复；`test/model.test.js` 新增 2 条 degraded 用例。
  合计 37 例全绿。

## D016 · 详情改抽屉 + 画布可平移缩放（v0.5）
- 现象：详情面板用 `.st-app.is-push` 推挤栅格（占 42% 宽），画布被压成一条；画布只会按容器宽度
  自动缩放，不能拖、不能滚轮缩放 —— 与 demo.html 的定尺寸舞台 + 抽屉交互不一致。
- 方案：
  - **抽屉**：`.inspector` 改 `position:absolute; top:60px; right:0; bottom:0; z-index:70`，
    默认 `translateX(103%) + visibility:hidden`，`is-open` 才滑出（transition transform .28s var(--ease)）；
    不再占栅格、不推挤画布。默认关闭，点节点 / 时间轴 / 步骤 / 「定位报错步骤」才打开；
    点画布空白、关闭按钮、Esc、换 run 都会收起。窄容器（<900px，`is-narrow`）加 `.scrim` 遮罩。
  - **把手改宽**：新增 `InspResize`（`.insp-resize`，role=separator），拖动直接写 `aside.style.width`，
    松手才回写状态并持久化到 localStorage `skill-tracer-insp-w`；双击 / Home 复位，
    左右方向键 ±24px；宽度夹在 [320, 容器宽 - 48]。
  - **画布控制器**：`createCanvasController()`（client.src/00-core.js）持有 zoom/panX/panY/userAdjusted，
    只写 `stage.style.transform = translate3d(panX,panY,0) scale(zoom)` 与缩放读数，拖动 / 滚轮零重渲染；
    公式照 demo：clampPan（四周留 140/110 可视余量）、fit（clamp 到 [0.3,1]）、setZoom(anchor)（以光标为锚）。
  - **定尺寸舞台**：布局固定按 `STAGE_W = 1116`（layoutMetrics → nodeW 168 / gapX 56 / cap 5，
    一行 5 个节点），显示大小全交给缩放；容器变化时未手动调过就 refit，调过只夹住越界平移。
  - **交互**：拖动平移（阈值 5px 才算拖动，拖完抑制随之而来的 click）、双指捏合、滚轮缩放
    （ctrl 键 ×0.012、普通 ×0.0016，exp 累乘）、键盘（方向键平移 40 / shift 96，`+`/`-` 缩放，`0` 适应）、
    画布头部 `.zoom-group`（缩小 / 读数 / 放大 / 适应窗口）；图例改成 `.canvas-legend` 浮在画布左下，
    右下角给 `.pan-hint` 提示。
- 验证：headless Chrome 实测（preview/app.html?fx=real）：抽屉关→点节点滑出（x=928/w=672/top=60）→
  关闭按钮 / Esc 收起；缩放按钮 100%→132%、滚轮到 180% 封顶、拖拽平移、键盘平移、`0` 复位、
  捏合放大、把手 672→816 并写入 localStorage、820px 窄屏出遮罩 —— 全部符合预期；
  `node --check client.js` 通过，37 例单测全绿。

## D017 · 详情里的输入 / 输出不再截断，改 10 行限高滚动（v0.6）
- 现象：详情抽屉里的「输入」「输出」经常只剩半句话。根因不在 UI，而在数据层：
  `LIMITS.argsChars = 200` / `LIMITS.resultChars = 260`，`apply` 阶段就把参数与结果砍掉了。
  实测 `/tmp/dshsess/target.jsonl` 的 218 次调用：args 有 144 条 > 200、result 有 138 条 > 260
  （result 中位数 514、p90 4901、最大 49 931 字符）—— 绝大多数内容根本到不了界面。
- 方案：
  - **数据层不截断**：`LIMITS` 换成单个 `textChars: 1_000_000` 兜底（只防病态超长），
    调用参数 / 结果 / 用户消息 / skill 正文一律 `clip(..., LIMITS.textChars)`。
  - **界面收纳**：`Code` 组件外层包 `.code-wrap`，`pre.call-code` 限高
    `calc(1.62em * 10 + 22px)`（正好 10 行 + 上下 padding + 边框），`overflow: auto` 框内滚动；
    `ResizeObserver` 量 `scrollHeight - clientHeight > 2` 判断溢出，溢出才渲染「展开全部」
    （`aria-expanded`，文案「展开全部」/「收起（回到 10 行）」），展开时限高临时放到
    `min(56vh, 560px)`，不改变「默认 10 行」的规则。溢出时 pre 可聚焦（tabIndex=0），
    键盘 / 触控板都能滚。
  - **错误原文也放开**：`failureDetail()` 不再 `clip(text, 420)`，红框浮窗内容区自己滚动；
    日志行、降级横幅这类列表预览仍保留 160/200 字符摘要（点进「调用」看全文）。
  - **stateVersion 6 → 7**：投影里保留的文本长度变了，旧缓存必须整包重放。
- 影响：`test/model.test.js` 原「超长结果被截断」用例改成「超长结果完整保留」
  （断言 `excerpt.length === 原文长度` 且视图里含全部 5 万字符）；`view.v` 断言 6 → 7。
- 验证：
  - `node --test test/model.test.js test/skilldoc.test.js` → 37 pass。
  - 真实日志回放：`techmoreai-video-shot` 9 阶段仍全 ✔、`computer-use` 仍 outline/3 阶段，
    counters degraded 2 / failed 0；视图体积 88.7 KB → 421.7 KB（完整文本的代价，可接受）。
  - headless Chrome（preview/app.html?fx=real，computer-use 第 1 步 skill，结果 18 312 字符）：
    DOM 里 `chars = 18312`（完整）、`clientHeight 206 / scrollHeight 6148`、`max-height 208.3px`、
    「展开全部」按钮在；展开后 558 / 6353、按钮变「收起（回到 10 行）」、`aria-expanded=true`；
    收起回到 10 行。

## D018 · 顶栏提示「宿主投影 v6 · 请重启 DSH」（v0.6.1）
- 现象：D017 改完、客户端刷新后，用户仍看到输入 / 输出被截断。
- 根因：**宿主主进程没有重载插件**。DSH 是 21:49 启动的，改动是 23:31 落盘的；
  Host 侧的 projection 代码在进程内存里，只有退出 DSH 才会重新 import。
  证据：`~/.dsh/storages/session_projcache/sessions/session-04db48e9-….json` 的
  `rows.skillTracer = { ver: 6, seq: 890, val: { v: 6, runs: [...] } }`，里面 45 次调用的
  `argsText` 最长正好 200、`resultText` 最长正好 260（旧 `LIMITS`），mtime 停在 21:50，之后再没被写过。
  也就是说：客户端 bundle 从磁盘读到的是新的（有 10 行限高），展示的却是旧代码产出的截断数据。
- 方案：客户端知道自己期望的 schema 版本（`VIEW_VERSION = 7`，`EMPTY_VIEW` 也用它），
  `view.v` 与它不一致时，顶栏亮一颗琥珀色 `.ver-chip--warn`：文案「宿主投影 v6 · 请重启 DSH」，
  `title` 说明「输入 / 输出仍按旧规则截断，请完全退出 DSH 后重新打开（只刷新页面不够）」。
  一致时什么都不渲染，正常状态下零噪声。没有放「重试」按钮：`refreshProjections` 只会让旧代码再跑一遍，
  点了也还是 v6，按钮本身就是误导。
- 验证：把 `preview/fixture-real.json` 临时改成 `v: 6` 后 headless Chrome 打开
  `preview/app.html?fx=real`：顶栏出现 1 颗 chip、文案与 `title` 正确、颜色 `rgb(242,180,92)`；
  恢复 `v: 7` 后 chip 数量为 0。37 例单测全绿，回放视图仍是 421.7 KB。

## D019 · 字号与图标整体放大（v0.6.2）
- 现象：用户反馈「页面的图标文字有点小，都加大一些」。
- 不怎么做：**不用 `zoom` / `transform: scale` 整体缩放**。画布的 fit / 平移、抽屉宽度、
  `node.style.maxHeight = innerHeight - rect.top` 全是 px 计算，zoom 下 `getBoundingClientRect`
  与 `ResizeObserver` 口径不一致，会连锁出「越缩越偏」的问题。
- 方案：
  - **文字**：`src/ui/ui.css` 是 demo 生成的（文件头写明请勿手改），放大口径全部写在
    `src/ui/embed.css` 末尾一段 `.st-app.st-app` 前缀的 `font-size` 覆盖里（同优先级也能靠顺序赢，
    抬高一级是为了扛住 ui.css 里更深一层的嵌套）。整体 +1～2px（约 +10~15%）：
    侧栏 19→21 / 15→16，顶栏 12.5→13.5、14→15.5，节点标题 14.5→15.5、meta 9→10，
    抽屉标题 22→24，调用代码 11.5→12.5、输出正文 12.5→14，日志 11.5→12.5。
  - **结构跟着抬**：时间轴 `.tl-label`/`.tl-row` 行高 14→16（`.tl-bar` top 4 / height 8）、
    标签列 96→102px；品牌 logo 34→38；`.call-kind` 高 22→24；`.log-lvl` min-width 30→32；
    `.call-attempt-dot` 7→8。10 行限高用 `calc(1.62em * 10 + 22px)`，字号一变自动跟着变（12.5px → 224.5px）。
  - **图标**：`client.src/00-core.js` 的 `Icon` 里 `const size = Math.round((props.size || 14) * ICON_SCALE)`，
    `ICON_SCALE = 1.15`。调用点只写相对大小，以后新增图标自动跟随，不会出现「字大了图标没大」。
- 验证：headless Chrome（preview/app.html）计算样式 brand-name 21px / run-title 14.5px / node-title 15.5px /
  call-code 12.5px / kv dd 14.5px / insp-title 24px；节点 `scrollHeight > clientHeight` 的数量为 0（没有裁切）；
  调用代码块 clientHeight 61 / maxHeight 224.5、`overflow: auto`，「展开全部」仍工作；
  fx=v2 的失败红框（13.5px 标题 + 12.5px 原文）与 820px 窄屏均正常；37 例单测全绿、回放正常。

## D020 · 连线流动动效恢复：@keyframes 必须放顶层（v0.6.3）
- 现象：用户反馈「中间画布每个方框之间的连线动效看不到了（参考 demo）」。
- 根因：`src/ui/ui.css` 是 `scripts/build-ui-css.mjs` 从 demo 生成的，生成器把 demo 的整份 CSS
  包进 `.st-app { … }`。CSS 嵌套只允许**条件组规则**（`@media` / `@supports`），**嵌套的 `@keyframes`
  会被浏览器整块丢弃**——`animation: edgeFlow 1.4s linear infinite` 写得对、名字也对，但 keyframes 不存在，
  于是动画根本不启动。被这条一起打掉的还有 `dashFlow`（活动连线）、`livePulse`（进行中节点呼吸）、
  `diamondPulse`（决策节点光晕）、`barBlink`（时间轴活动条）、`legendFlow`（图例流动线）。
  证据：headless Chrome 里 `document.getAnimations().length === 0`、`.edge-flow` 的
  `getComputedStyle().strokeDashoffset` 400ms 内恒为 `0px`（应为动画中间值）；把 keyframes 提到顶层后
  立刻变成 10 个 `edgeFlow` 动画 running、dashoffset 从 `-11.57px` 走到 `-15.64px`，同一区域两帧像素差
  510 px（珠子在动）。
- 方案：
  - `scripts/build-ui-css.mjs` 修成把 `@keyframes` 从规则流里摘出来、**原样写到 `.st-app {` 之前**
    （keyframes 不参与选择器匹配，放顶层没有作用域问题）；以后重新生成不会再犯。
  - 现有 `src/ui/ui.css` **没有整份重新生成**：demo 已落后于 ui.css（`.pill--sky` / `.node--info` /
    `.node-content` / `.tl-body` 的滚动与列宽 / `.st-app.is-push` 等都是之后手工修的），重新生成会把这些
    回退（实测 diff 86 行）。改为在 `src/ui/embed.css` 顶层补一份同名 keyframes 兜底（内容一致，重复定义无害），
    等 ui.css 用修好的生成器重刷后这段可删。
  - `.st-app .edge-flow` 的覆盖值从 `opacity: .5; stroke-width: 3.2` 调回 `opacity: .9; stroke-width: 4.2`
    （demo 原值 .95 / 4.4）。之前压低是因为 keyframes 死了，珠子变成一条不动的虚线，看着像「多画了一条虚线」。
- 验证：fx=real 9 阶段图 10 条连线全部在流动（两帧像素差 510px，diff bbox 只落在连线所在的 4px 高横条上），
  fx=v2 的 2 个进行中节点 `livePulse` 在跑；`node --check client.js` 通过、37 例单测全绿、回放正常。

## D021 · 采用 MIT + NO CLAUDE（MITNC-1.0）许可证
- 目标：延续 MIT 的宽松授权，同时不向 Anthropic, PBC 及其关联方、代表其行事的人员，以及其运营的模型、产品或自动化系统授予权利。
- 采用 [the-shop/mitnc](https://github.com/the-shop/mitnc) 的 `MITNC-1.0` 官方正文（2026-12-19 发布，main `c60939f`）；只把版权行改为 `Copyright (c) 2026 bigbigtooth`。根目录 `LICENSE` 为完整正文，README 给出摘要。
- 元数据：SPDX 自定义标识符为 `LicenseRef-MITNC-1.0`（并非官方 SPDX 标识符）；按上游指引，`package.json` 的 `license` 写 `SEE LICENSE IN LICENSE`。
- 注意：该许可对特定实体作限制，不是 OSI 认可的开源许可证，属 source-available；GitHub 会显示为 Other / 自定义许可。

## D022 · SKILL.md 行内阶段声明 → 11 阶段 flow（v0.7.3）
- 现象：回放 `techmoreai-video-transcript-skill`（会话 `ztk_598802fa-60d8-488f-9af0-ac24afa5a0b0`）时画布只有 10 个「大纲章节」卡、0 条连线；点章节的步骤详情只有摘要，没有 Calls / Output / Input / Logs / Artifacts 标签，也看不到任何工具调用。
- 根因：这份 SKILL.md 没有步骤式 H3，只有 10 个 H2 主题章节（快速开始 / 三种运行模式 …），`parseSkillDoc` 因此判成 `outline`。`layoutRun` 见 `run.doc` 走 `buildOutline()`（`edges: []`、`flowMode:false`）；Inspector 在 `selection.kind === 'chapter'` 时走 `ChapterPanel` 分支，只显示 excerpt/kv、`counts={}`，也不渲染 tabs —— 章节是文档大纲，不挂调用。
- 流水线其实写在了文档开头的一句话里：「整条流水线共 11 个阶段（P1–P11）：获取素材 → 探测 → 词级转录 → 边界分段 → 证据网格 → 逐段细读 → 按系统细读 → 综合合成 → 深查 → 进度聚合 → 最终验证」。旧解析器从未读这句。
- 方案（`src/skilldoc.js`）：新增并导出纯函数 `parseInlinePipeline(text)` —— 在第一个标题前的 preamble 里找「N 个阶段/步骤」+ 冒号 + 箭头清单，箭头条目数必须与 N 严格一致，名称去掉前缀编号；括号里的 `P1–P11` 展开为逐阶段 `code`。`parseSkillDoc` 在没有步骤式 H3 时调用它：命中就以这些条目为 flow 阶段（不再用 H2 主题章节），`mode='flow'`，回到 `buildGraph` 的链式布局（12 条 flow edge）和阶段 Inspector（tabs 齐全）。
- 阶段码直证（`mapStages`）：调用文本里出现 `[P3]`（大小写不敏感）就算该阶段的直接证据；一条调用可以同时认领多个阶段（日志里一份 result 含 P1–P6 多条标记），所以 code 命中不走「一条调用只归一个阶段」的 DP，改为按标记各自认领并作为锚点。没有 code 命中的调用仍回到 DP / 空档推断。
- 真实会话回放：11/11 done；P1–P6 confidence `high`（同一 callId），P7–P11 `inferred`；每个阶段的 Calls / Output / Input / Logs / Artifacts 都有内容。headless Chrome：13 节点、12 条连线、阶段 Inspector 5 个 tab。
- 版本：`STATE_VERSION` / `VIEW_VERSION` / fixture `v` 7→8（旧投影缓存整份重放），package 0.7.3，中英 README 同步。测试：`test/skilldoc.test.js` 增 `parseInlinePipeline` 2 例 + 阶段码直证 1 例，48 例全绿。

## D023 · 步骤检测兼容性：四种结构证据 + 真实语料对拍（v0.7.4）
- 复盘：D022 只补了「行内阶段声明」这一种写法，没修检测器的根本盲区。拿 GitHub 上知名的 skill 仓库当语料（anthropics/skills、obra/superpowers、addyosmani/agent-skills、github/awesome-copilot、K-Dense-AI/scientific-agent-skills、wshobson/agents、vercel-labs/agent-skills、cloudflare/security-audit-skill、sickn33/agentic-awesome-skills 抽样，共 137 份 SKILL.md），旧解析器只判 49 份 flow：大量明显的步骤结构漏掉，同时把 claude-api、pdf、writing-plans 等参考手册凭 2 个 flow 关键词误判成 flow。
- 新识别顺序（高 → 低）：① 显式步骤标题（`STEP_HEADING_RE`，先经 `headingCore` 去掉 ** / emoji / 反引号），新增 `Stage N`、`步骤 N`、`阶段 N`；② 行内阶段声明（D022）；③ 过程型 H2（`PROCEDURE_TITLE_RE`）下的连号编号 H3（`### 1. …`），`### 1.1` 子编号不算；④ 过程型 H2 下的顶层有序列表（`1. …`），≥2 条、首条不以小写开头（排除 feature 列表），粗体领头优先否则取首句作标题。
- 收紧：删除「flow 关键词 ≥2 + step 角色 ≥2 → flow」的弱证据；`structuredSteps`（上述 4 条路径）才判 flow，其余只认旧式「编号 H2 ≥2」（primekg、publish-to-pages 等仍走它）。
- 语料对拍：flow 49 → 54（新增 15：cobrapy、database-lookup、fluidsim、geopandas、observability-and-instrumentation、algorithmic-art、theme-factory、acreadiness-generate-instructions、codebase-memory-mcp、embedding-anisotropy-check、flowstudio-power-apps-canvas-ship、power-bi-report-design-consultation、diagnosing-superpowers、k8s-manifest-generator、visual-edit-precision），10 份误判转 outline（claude-api、pdf、writing-plans、using-superpowers、writing-great-skills、scikit-bio、onekgpd、ci-cd-and-automation、transloadit-media-processing、kickinpon）；vercel-optimize（`## Pipeline` + `### 1..4` 带 1.1 子节）在加子编号过滤后保住 flow。none 1（anthropics template 空文档）。
- 仍已知：cloudflare/security-audit 的「Choose a workflow」的 Decide in this order 9 条分支清单被当成步骤（旧版本也是 flow）；sickn33/geo-fundamentals 的编号 H2 知识章节（旧版就 flow）。属已知边界，后续可再收。
- 测试：`test/skilldoc.test.js` 新增 6 例（编号 H3 / 非过程型编号 H3 仍 outline / 编号列表 / 1.1 子编号 / emoji STEP / 关键词-only 不再 flow），54 例全绿。版本 0.7.4，`STATE_VERSION` / `VIEW_VERSION` / fixture `v` 8 → 9（旧缓存重放）。README 中英同步。
