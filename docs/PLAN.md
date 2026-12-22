# Skill Tracer — 开发计划（v1，历史存档）

> **历史文档**：这是项目早期的 v1 开发计划，保留用于追溯需求和设计推导。部分字段、状态与交互已在后续版本演进（例如新增 `degraded` 状态、文本不再截断、详情面板改为抽屉）；**当前实现以 [README](../README.md) 与 [决策记录](./DECISIONS.md) 为准**。

> 目标：在 DSH 会话界面的标签页末尾新增「Skill 追踪」页，展示**当前会话内每一次 skill 运行的状态**，并能**精确下钻到每一个执行步骤的细节**。
> 视觉/交互参考：早期静态原型 `demo/skill-tracer-demo.html`（溯光 / SKILL TRACER；演示文件已移除，仅保留文字记录）。

---

## 1. 需求解读（从 demo 反推真实需求）

demo 是一份高保真单页，结构可以拆成 4 块，每块都对应 DSH 里一个明确的数据源：

| demo 区块 | 交互 | DSH 数据源 |
|---|---|---|
| 左侧「调用历史」 | 本 Agent 的运行列表（4 条）、按全部/成功/需关注筛选、当前 skill 卡片 | 会话日志里所有 `skill` 工具调用 + 其后同 turn 的 step 链 |
| 顶部上下文条 | skill 名 + 版本标识、run 标题、步骤搜索、状态胶囊（**不提供重放**，已确认删除） | `tool/call.arguments`（skill 名）、`turn/step`、`session/title` |
| 中间「执行流程图」 | 节点（开始/决策/结束形状）× 6 列网格、连线（主链/命中/跳过三种 tone）、聚焦链路、隐藏跳过、缩放 | 会话日志 `step/start|step/end` + 每步内 `tool/call|tool/result|assistant/message` |
| 右侧「步骤详情」抽屉 | 可拖拽调宽（320–1200，默认 672）、5 个 tab：调用 / 输出 / 输入 / 日志 / 产物 | 该 step 内的工具调用及其 `arguments` / result `content`、assistant 的 text+reasoning、`deliverables/presented` |

demo 里每个节点的字段就是我们的数据契约草案：
`{id, title, stage, status, start, dur, lane, summary, tokensIn, tokensOut, inputs[], output{kind,label,body}, logs[], artifacts[], branch?}`，
run 级另有 `{title, prompt, status, total, defaultNode, edges[], nodes[]}`。

**一句话结论**：这不是一个「埋点采集」需求，而是一个**会话日志的可视化/投影需求** —— 所有数据都已经在会话日志里（`skill` 调用 → step 链 → 工具调用树），插件要做的是把它们折成「运行 / 阶段 / 步骤 / 调用」四级模型并渲染。

---

## 2. 关键技术决策

### 2.1 数据来源：Host 投影（不是前端订阅、不是新事件）

| 方案 | 结论 |
|---|---|
| 插件自己 append 新事件埋点 | ❌ 违反 DSH 规范（未知事件需 `ignorable`，live append 无法设置），且只对新会话有效 |
| 客户端订阅 `session/event` 自己折 | ❌ 违反「客户端不要自己折事件」；且窗口分页/压缩后拿不到全量 |
| **Host `sessionProjections` 注册 `skillTracer` 投影** | ✅ 官方推荐路径：日志是唯一真相源，投影可回放历史会话、随会话持久化缓存、客户端零逻辑 |

投影必须满足：`apply(state, event)` 忽略事件时**返回同一引用**；`wire.view(state)` 只输出渲染需要的字段（这是唯一的传输通道）。

### 2.2 客户端取数：`conversation.view` 槽 + 标准 `useProjection`

`conversation.view`（session 作用域）注册的组件会被注入标准 props：`sessionId`、`useSession`、`useProjection`、`useAccess`、以及 `inspectCall/viewRequest/openView` 等 owner props。
→ 组件里 `const data = useProjection('skillTracer')` 即可拿到投影的 wire view。**不需要自定义 target、不需要 node definition、不需要 Remote**（v1 的复杂度因此显著下降）。

### 2.3 详情全文的来源（重要取舍）

工具结果的全文可能极大（单条可上百 KB），不适合塞进投影传输。v1 策略：

- 投影里每个调用携带**有界预览**：`argsPreview` / `resultPreview` 各截断 800 字符 + `truncated` 标记；
- 每个 run 只保留最近 **3** 条 run 的完整详情，更早的 run 只保留骨架（`detail: false` + 「详情已省略」）；
- 详情面板提供「在对话中查看完整内容」→ 调 owner prop `inspectCall(callId)` / `openView(...)` 跳到原生 trajectory/chat 详情。

> 若后续确实需要「插件内看全文」，再加一层 Host Remote（`ctx.remote.<ns>.getCallDetail(callId, offset)`），属于 v2。

### 2.4 阶段（node）从哪来：SKILL.md 章节 + step 对齐

节点必须与真实执行一一对应，所以 **节点 = step**；节点的「阶段名」来自 skill 文档章节（已确认采用此方案）。

**A. 文档章节从哪读**：不必读文件系统 —— `skill` 工具调用的 `tool/result` 文本里已经带完整说明：
`<skill_content name="…"><skill_resources>Base directory…</skill_resources><skill_instructions>…</skill_instructions>`。
直接从 `<skill_instructions>` 抽章节，历史会话同样可用，且天然与"这次运行实际装载的版本"一致。

**B. 章节抽取规则**（分层定位，逐级降级）：
1. **流程章节优先**：先找标题命中 `流程|步骤|工作流|执行|链路|Workflow|Process|Steps` 的 `##` 章节（本地 14 个技能实测 11/14 命中），章节内再取 `###` 或顶层有序列表为阶段；
2. **中文序号章节**：`## 一、…` / `## 〇、…`（video-shot 这类"固定 N 步"文档）；
3. **有序列表兜底**：全文顶层 `1.` `2.`（demo 的 `1. Measure — …` 属此类）；
4. 都没有 → 单个「执行」阶段。
同时排除 `Safety/Notes/References/内联调用/输入/输出/验收标准` 等非流程章节，避免把"信息章节"当阶段。

**C. 章节 → step 对齐**（贪心 + 单调递增，纯函数）：
- 每个 step 的标题候选词 = 章节标题去停用词后的 token（中英皆可）+ 该 step 的主工具名 + assistant summary 关键词；
- 取 overlap 分数最高、且文档序号 ≥ 上一个已匹配序号的章节；分数低于阈值则不匹配；
- 未匹配的 step 标题回落为「主工具名」，`titleSource:'step'`；
- 文档里有、但没有任何 step 匹配上的章节 → 渲染为**跳过节点**（补回 demo 的 `tone:'skip'` 语义）；
- **全局置信门**：若匹配率 < 40% 或平均 overlap 分过低，则整条 run 放弃章节映射、全部回退 step 命名（宁可不猜，也不假装懂）；
- UI 上给推断结果一个微弱的「推断」角标，并保留「查看原始事件」入口。

> 实测底数（`~/.dsh/skills` 14 个本地技能）：14/14 有 `##` 章节，11/14 能命中流程章节，1 个用中文序号，3 个无流程结构（如 `shot-breakdown` 全是规则/信息章节）——这 3 个走降级路径，属预期。

**D. kind / status 仍由日志推断**：`todo`→`plan`；`test|verify|check|lint`→`verify`；`present`/`deliverables`→`deliver`；错误后重试→`fallback`；其余 `act`。`step/end` 完成→success；`tool/result.isError`→error；会话中断/最大 token→interrupted。

**E. 风险控制**：解析器与对齐器都是纯函数、对畸形文档必须安全降级；单测覆盖 6 种 SKILL.md 形态（H2 章节 / H3 子章节 / 有序列表 / 无结构纯文本 / 中文章节 / 超长文档）。

### 2.5 插件形态：纯 JS、无构建

参考本机已装插件 `@local/dsh-team-mode`（`~/Downloads/dsh-team-mode`，软链进 profile）：

- **不需要 bundler、不需要 TS 构建**：`index.js`（Host，ESM）+ `client.js`（`window.__ModuleLoader__.load({id, factory(require){ const React = require('react'); ... return {inject, apply}}})`）。
- 客户端只能用浏览器模块表提供的依赖（`react` 及 DSH 注入的服务），**不能 import 任何 Node 包**；样式用 `--dsw-alias-*` 主题 token 的内联 style 对象。
- Host 侧 `@deepseek-ai/*` 依赖可解析（team-mode 依赖 `@deepseek-ai/schemastery` 即为证）。**zod 是否可解析待 M0 验证**；不可用则 duck-type `{parse(v){return v}}` 顶层 schema。

---

## 3. 架构与目录

```
dsh-skill-tracer/                     # = 当前仓库
├─ package.json                       # @local/dsh-skill-tracer；dsh.bundle.patch + dsh.client
├─ cordis.patch.yml                   # - insert: [{ id: skill-tracer, name: '@local/dsh-skill-tracer' }]
├─ index.js                           # Host 入口：inject ['sessionProjections']；apply → register
├─ src/
│  ├─ projection.js                   # 投影定义：schema + init + apply + wire
│  ├─ model.js                        # 纯函数：事件 → run/阶段/步骤；单测主战场
│  ├─ skilldoc.js                     # 纯函数：SKILL.md 章节抽取 + 章节↔step 对齐
│  └─ layout.js                       # 纯函数：阶段 → 6 列网格坐标 + 连线（与 demo COLS/NODE 尺寸一致）
├─ client.js                          # 视图插件：注册 conversation.view（order 100）
├─ ui/                                # 客户端组件（ESM，被 client.js 内联 require 或用 __ModuleLoader__ 子 id）
│  ├─ view.js                         # 三栏骨架 + 历史列表 + 状态栏
│  ├─ canvas.js                       # 流程图（节点/连线/缩放/聚焦）
│  └─ inspector.js                    # 详情抽屉（5 tabs）
├─ locale/{zh,en}.json                # meta.title / meta.description
├─ icon.svg
└─ docs/PLAN.md                       # 本文件
```

> 客户端多文件加载方式（`__ModuleLoader__` 子模块 vs 单文件自包含）在 M0 验证后定稿；最保守做法是全部塞进 `client.js`（team-mode 就是 456 行单文件）。

---

## 4. 数据契约（v1）

```js
// SessionProjectionMap 合并声明
interface SessionProjectionMap { skillTracer: SkillTracerState }   // 不进摘要：SessionProjectionSummaryExcluded

SkillTracerState = {
  runs: SkillRun[],        // 时间正序，最多保留 32 条骨架
  detailRuns: 3,           // 保留详情的最近 run 数
}

SkillRun = {
  id,                      // skill 工具调用的 callId
  skill,                   // args.name
  title,                   // `${skill} · turn ${turn}`（可被 session/title 修饰）
  prompt,                  // 该 turn 的 user 文本（截断 400）
  docStages,               // SKILL.md 抽出的章节 [{ index, title, matched: boolean }]
  turn,
  startedAt, endedAt, durationMs,
  status,                  // running | success | attention | interrupted
  stages: Stage[],
  edges: { from, to, tone }[],
  totals: { durationMs, tokensIn, tokensOut, calls, errors },
  detail,                  // 是否携带详情
}

Stage = {
  id, index, title, kind, status, lane,     // lane 由 model.js 决定，x/y 由 layout.js 决定
  docStageIndex,                            // 命中的章节序号（未命中/跳过节点见 status）
  titleSource,                              // 'skill-doc' | 'step'（回落）
  startedAt, durationMs,
  tokensIn, tokensOut,
  summary,                                  // assistant 首段 text/reasoning 摘要（≤200）
  calls: Call[],
  artifacts: { name, kind, path }[],
  truncated,
}

Call = {
  callId, name, status, startedAt, durationMs,
  argsPreview, resultPreview, truncated, isError,
}
```

状态来源映射（逐条对齐真实事件）：

| 契约字段 | 事件来源 |
|---|---|
| run 起点 / skill | `tool/call{name:'skill'}` 的 `time` 与 `arguments`（JSON 字符串，取 `name`） |
| 阶段边界 | `step/start{turn,step}` / `step/end{turn,step}` |
| 阶段耗时 | `step/start.time` → `assistant/message.time`（模型段）+ `tool/call→tool/result`（工具段） |
| 首 token | `assistant/attempt.stream[].time0` 或首个非空 delta |
| summary | `assistant/message.message.content` 中 `type:'text' | 'reasoning'` 的首块 |
| tokens | `assistant/message.usage`（input/output，含 cache 时单列） |
| 调用状态/错误 | `tool/result.message.isError` / `error{name,code}` |
| 产物 | `deliverables/presented{turn,callId,files[]}` + 工具名含 `write`/`present` 的调用 |
| run 结束 / 异常 | 同 turn 的 `turn/end{reason.kind}`；缺失则 `interrupted` |

---

## 5. 里程碑

### M0 技术验证（0.5 天）— 先证明「能装上、能拿到数、能改得快」
1. 空壳插件安装成功：`plugin_manager install_bundle`（绝对目录，软链安装）→ tab 末尾出现「Skill 追踪」，空白页正常渲染。
2. `useProjection('skillTracer')` 能取到 mock 值（先返回固定串）。
3. 客户端改 `client.js` 是否 HMR 生效（需 `pnpm run dev:web` 观察；否则记录「重启后生效」的迭代成本）。
4. 验证 zod / `@deepseek-ai/*` 在 Host 侧能否解析；不行则 duck-type schema。
5. 导出 3 条真实含 skill 的会话日志做 fixture（`~/.dsh/sessions/**/session.v4.jsonl.zstd`，全库仅 8 个会话含 skill 调用，需先手动跑几条）。
> 验收：一条真实会话能在这 5 项里全绿，否则架构降级（投影塞进 wire 的字段量将决定 v1 功能边界）。

### M1 数据层（1.5 天）
- `src/model.js`：纯函数 `applyEvent(state, event)`；覆盖 skill 识别、turn 归属、阶段切分、状态推断、截断与 LRU。
- `src/skilldoc.js`：`<skill_instructions>` 章节抽取 + 章节↔step 对齐 + 跳过节点（§2.4），全纯函数。
- `src/projection.js`：zod schema + `init(header, inheritedEventCount)` + 回放。
- 单测：`node --test`，用 fixture 回放断言（run 数、章节数、对齐结果、跳过节点、耗时、error 归类）。
> 验收：真实会话回放结果与人工核对一致；单测覆盖 5 类事件边界（无 skill、skill 失败、turn 中断、超大工具结果、多 skill 同 turn）+ 6 种 SKILL.md 形态。

### M2 UI 骨架（1 天）
- 三栏布局 + 主题 token + 空态（「本会话还没有 skill 运行」+ 引导）。
- 左侧历史列表 + 筛选；顶部状态条（skill 名、状态、总耗时、章节命中率）。**无重放按钮**。
- 流程图：6 列网格、节点三形状（含跳过节点）、连线三 tone、缩放/聚焦/隐藏跳过。
> 验收：与 demo 逐块对照截图 diff（允许主题色差异）。

### M3 详情抽屉（0.5 天）
- 5 个 tab：调用（工具名/参数/状态/耗时）、输出（result 预览 + truncated 提示）、输入（args 原文）、日志（按时间排事件流）、产物（present 的文件）。
- 拖拽调宽 + 宽度持久化（localStorage），`Esc` 关闭，焦点管理。
- 「在对话中查看完整内容」跳转。

### M4 打磨（0.5 天）
运行中态（live 更新/脉冲）、步骤搜索、无障碍（role/aria、键盘可达）、i18n 中英、插件详情页文案。

### M5 打包（0.25 天）
`package.json` files/exports/peerDependencies、icon、README、安装说明、版本号 0.1.0。

**合计约 4.25 天**（不含用户验收与打磨返工）。

---

## 6. 风险与未知项

| # | 风险 | 影响 | 对策 |
|---|---|---|---|
| 1 | 投影 wire 体积（大结果/LRU 失效） | 传输与渲染卡顿 | 预览硬截断 + run 详情只留 3 条 + 总字节预算 150KB |
| 2 | 冷会话首次回放耗时（日志可达 MB 级） | 打开 tab 白屏 | 只消费 6 类事件；M0 实测耗时；必要时 Host 侧加内存/磁盘缓存 |
| 3 | 阶段划分是启发式 | 归类与用户直觉不符 | 规则集中 + 「查看原始事件」兜底 + 后续可配置 |
| 4 | `plugin_manager` 在本会话禁用审批 | 无法自助安装 | 提前确认安装路径（工具 / 手改 profile / 命令行），M0 第一件事 |
| 5 | 客户端模块加载限制（不能 import 包） | 依赖库用不了（如虚拟滚动） | 全部手写；列表用窗口化渲染自实现 |
| 6 | 会话里 skill 样本稀少（全库 8 个） | 无法验证多样场景 | 先跑若干 skill 会话造数据；fixture 里手工构造边界事件 |
| 7 | 章节映射在「无流程结构」的 skill 上误判（实测 3/14） | 节点名不可信 | 全局置信门整体回退 + 「推断」角标 + 原始事件入口 |

---

## 7. 范围边界

**v1 做**：本会话全部 skill 运行、SKILL.md 章节驱动的流程图（含跳过节点）、5 tab 详情、筛选/搜索、跳转原生详情、中英 i18n、深浅色跟随。

**v1 不做（明确推迟）**：
- 全局（跨会话）运行历史 —— 已确认只做本会话；如后续要，需额外 Remote 拉全库索引；
- 埋点式明细（skill 内部自报阶段）—— 需要 skill 与插件协议，属生态级改动；
- 时间轴性能优化（超长会话虚拟滚动）—— 先按 32 条 run 骨架上限兜底，实测后再定。

**已确认删除（不再实现）**：
- 「重放执行」按钮 —— 需求方确认删除，顶部操作区不保留占位。

---

## 8. 本轮确认的决策记录

| 议题 | 结论 |
|---|---|
| 数据范围 | **只本会话**（不做跨会话全库） |
| 阶段命名 | **解析 SKILL.md 章节并映射到 step**（含跳过节点） |
| 重放执行 | **删除该功能** |
| 详情全文 | **截断预览 + 「在对话中查看」跳原生详情**（不做 Host Remote 全文） |

---

## 9. v0.2 修订（2026-12-21 白天，基于真实运行反馈）

> 触发：用户在真实 GUI 里看到 `computer-use` 的一次运行只有「1 步 · 19ms」、章节卡全是绿色「完成」，
> 与真实执行（几十次工具调用）不符 —— v1 的「run = turn 内 step 链」模型错误。据此重写数据层并调整 UI。

### 9.1 数据模型改为「一次 skill 调用 = 一个 run」
- run 窗口：skill 调用开始 → 下一次 skill 调用或 `turn/end`；窗口内**每次工具调用都是一个步骤**。
- 状态：`success` / `loaded` / `failed` / `running` / `interrupted`（详见 `DECISIONS.md` D003）。
- 视图输出：`run.callTotal`（真实调用数，裁剪前）、`run.steps[]`（扁平步骤，含 idx/name/kind/status/耗时/截图文本/模型步号）、
  `run.stages[]`（章节映射 + 区间推断）、`run.doc`（SKILL.md 解析结果）。
- 容量：单 run 保留最近 80 次调用（**保留第 1 条 skill 调用**）；最多 24 个 run、视图 20 个。

### 9.2 阶段映射
- 流程型：关键词单调匹配（阈值 2 分）→ 已结束运行时补「区间推断」（见 D004）。
- 大纲型：不映射调用，Inspector 只展示章节元信息。

### 9.3 UI 调整
- 时间轴 = 步骤条：`保留 M / 共 N 次调用`、失败红条、点击定位到步骤；本体限高内滚（D005）。
- 详情面板：宽视口推挤布局、窄视口覆盖抽屉；章节徽标为「章节」（sky），不再假绿「完成」。
- 大纲章节不显示关键词（D007）；章节摘录取正文首行 prose（跳过 `###`/`>`/列表等）。

### 9.4 里程碑状态
| 里程碑 | 状态 | 说明 |
|---|---|---|
| M0 技术验证 | ✅ | 软链安装进 profile、tab 末位出现、投影→客户端链路打通 |
| M1 数据层 | ✅ | v2 重写；`node --test` 26 例通过（含裁剪/状态/推断/PTC 回填） |
| M2 UI 骨架 | ✅ | 三栏 + 历史筛选 + 流程图（线性蛇形/章节卡）+ 时间轴 |
| M3 详情面板 | ✅ | 5 tab（调用/输出/输入/日志/产物）+ 推挤/抽屉 + 复制 JSON |
| M4 打磨 | 🟡 | 深浅色、live 状态、无障碍、复制 JSON 已做；步骤搜索 / 全链路键盘导航 / 英文文案仍待补 |
| M5 打包 | ✅ | package.json（0.2.0）/ icon / locale / cordis patch / README（含截图与开发说明） |

### 9.5 与 demo 的已知差异（保留，不算缺陷）
- 流程图是**线性蛇形流**（或章节卡），不是 demo 的多列 DAG：会话日志里没有分支语义，
  强行画菱形判断节点属于编造。分支/决策节点留到有真实结构化 skill 协议时再做。
- 没有「重放执行」（需求方确认删除）。
