# Skill Tracer

**简体中文** | [English](README.en.md)

[![License: MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0-red.svg)](LICENSE)

在 DeepSeek Harness（DSH）的会话标签栏末尾增加一页 **Skill 追踪**，用来观察**本会话**中每一次 skill 运行：它何时开始、走了哪些步骤、每一步调用了什么、花了多久、失败了还是成功了、最后拿到了什么产物。

- **会话内只读观测**：只消费宿主已有的会话事件，不写入会话、不新增事件类型、不改动任何 skill。
- **两种入口都认**：`skill` 工具调用，以及 `/skill` / 直接点名注入 `<skill_content name="…">` 的直接调用。
- **PTC 子调用不丢**：`run_code` 派发的 `tool/ptc-dispatch-*` 子调用挂在对应步骤的 `children` 下，可逐层查看，不会重复计数。
- **看懂 SKILL.md**：解析文档里的阶段，结合每一步的输入输出给阶段打 `high` / `inferred` 等证据标签，画成可缩放的流程图或大纲。
- **五块详情**：调用、输出、输入、日志、产物；支持复制和产物预览。
- **跟随宿主**：深浅色主题与中 / 英文界面自动跟随 DSH 设置。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshot-flow-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="docs/screenshot-flow.png">
  <img src="docs/screenshot-flow.png" alt="流程型 SKILL.md 的驱动流程图">
</picture>

## 环境要求

- DSH ≥ 0.2.0（含 0.3 及之后的版本），Web 会话界面包含 `sessionProjections`、`slots`、`sessions`、`locale` 等宿主服务。
- Node.js ≥ 22.15，仅构建、测试和回放脚本需要；离线预览另需本机的 `python3`。插件本身没有第三方运行时依赖，也不需要 `npm install`。

## 安装

重启 DSH 后生效，任选一种：

```bash
# 从 GitHub Release 的预打包 tgz 安装（推荐，固定版本）
dsh plugin add https://github.com/bigbigtooth/DSH-Skill-Tracer/releases/download/v0.7.4/dsh-skill-tracer-0.7.4.tgz

# 本地目录（开发调试）
dsh plugin add "$(pwd)"
```

GUI：**插件 → 安装 bundle → 选择本目录**。上架后也可以在 **插件市场** 搜索 **Skill Tracer** 一键安装。重启 DSH，打开任意会话，标签栏最后会出现 **Skill 追踪**。

## 界面

| 区域 | 内容 |
|---|---|
| 左侧「调用历史」 | 本会话每一次 skill 运行：状态、调用次数、tokens、耗时；可按 全部 / 成功 / 仅载入 / 需关注 筛选 |
| 顶部 | skill 名、技能规模（流程型 / 大纲型 / 无结构）、`T{turn} · S{step}`、起止时间、状态胶囊、复制运行 JSON |
| 中间 | **流程型** SKILL.md：章节节点 + 开始 / 结束的蛇形流程图，连线标注 已完成 / 进行中 / 未命中 / 失败；**大纲型**：章节卡片列表。可点选节点、缩放、适配画布 |
| 底部「执行时间轴」 | run 窗口内每一次工具调用一行（按真实时间定位），失败标红，点击定位到步骤；内容超出时区域内部滚动 |
| 右侧「步骤详情」 | 5 个 tab：调用（工具名 / 参数 / 耗时 / 状态 / 复制）、输出、输入、日志、产物；宽视口推挤布局，窄视口改为抽屉，可拖拽调宽 |

![大纲型技能的章节视图](docs/screenshot-outline.png)

## 工作原理

```text
会话事件
  → src/model.js  applyEvent(state, event)  纯函数折叠为 run / step / stage
  → src/projection.js  skillTracerProjection  （Host 注册的会话投影，stateVersion = 7）
  → wire.view(state)  buildView()  裁剪后的只读视图
  → client.js  React 界面（client.src/*.js 构建而成）
```

Host 侧入口是 `index.js`：它把 `skillTracerProjection` 注册进 `ctx.sessionProjections`。`init / apply / view` 都是纯函数，不依赖 DSH 运行时；**投影在宿主进程注册，改了 host 代码需要重启 DSH**，只刷新浏览器不够。

### 两种 skill 入口

| 入口 | 事件形态 | 说明 |
|---|---|---|
| 工具调用 | `tool/call`，`name = skill` | 模型主动调用 `skill` 工具 |
| 直接调用 | `user/message` 中注入 `<skill_content name="...">` | `/skill` 斜杠命令、用户点名触发；没有工具调用，技能文本直接从消息中解析 |

一次 skill 调用 = 一个 run。run 的窗口从调用开始，到下一次 skill 调用或本轮 `turn/end` 为止；窗口里的每一次工具调用都是一个步骤。PTC（code 模式）下只有 `run_code` 是步骤，它派发的 `tool/ptc-dispatch-*` 子调用挂在 `children` 上，详情里再逐个展开。

### 运行状态

| `run.status` | 含义 |
|---|---|
| `running` | 仍在执行中 |
| `success` | 执行过工具且无失败 |
| `loaded` | 只载入了技能，没有执行工具 |
| `degraded` | 最终成功，但途中出现过工具报错（界面显示「完成（有报错）」） |
| `failed` | 最后一次执行步骤报错，或 skill 自身失败 |
| `interrupted` | skill 结果未返回，本轮已结束 |

### 阶段映射

`src/skilldoc.js` 从 `skill` 工具结果里解析 SKILL.md：忽略代码块内的 `##`，去掉标题编号与 emoji / 粗体装饰。步骤结构按可信度依次识别：① 显式步骤标题（`Step N` / `Phase N` / `Stage N` / `第 N 步`）；② 文档开头的行内阶段声明（`共 11 个阶段（P1–P11）：获取素材 → 探测 → …`），按这句合成 flow 阶段；③ 过程型 H2（Workflow / Process / Procedure / Steps / Pipeline / 工作流 / 流程 …）下的编号 H3（`### 1. Load …`，`1.1` 子编号不算步骤）；④ 同样 H2 下的顶层有序列表（`1. **Problem intake.** …`，粗体领头或首句作阶段名）。命中任何一种就判**流程型**，其余章节降为 reference；没有结构证据时只看编号 H2（≥2）是否成流程，不再因标题里出现 workflow / process 之类的词就误判参考手册。带阶段码的调用日志（`[P3]`）直接算该阶段的证据。随后用每次调用的命令、路径、标题锚点做打分和单调 DP 对齐，给阶段标 `done` / `in_progress` / `skipped` 和 `high` / `inferred` / `low` / `reply` 置信度。它在数据层完成，不调用模型。

### 数据模型速览

| 字段 | 含义 |
|---|---|
| `run.status` | 上表六种状态之一 |
| `run.trigger` | `tool`（工具调用）/ `direct`（直接调用） |
| `run.steps[]` | 扁平步骤：`idx, name, label, kind(skill/tool), status, startTime, endTime, durationMs, argsText, resultText, error, modelStep, childCount, children[]` |
| `run.stages[]` | SKILL.md 章节映射：`status(done/in_progress/skipped), confidence(high/inferred/low/reply), evidence（callId）` |
| `run.callTotal` | 真实调用数（`calls` 数组有上限，第 1 条 skill 调用始终保留） |
| `counters` | 全局统计：runs / running / success / loaded / failed / interrupted / attention / calls / tokens |

**详情内容不截断。** `apply` 阶段只对病态超长文本设 100 万字符硬上限（`LIMITS.textChars`）；详情抽屉里每段输入 / 输出默认最多露出 10 行，超出部分在框内滚动，点「展开全部」可临时展开。所有容量上限集中在 `src/model.js` 的 `LIMITS`，视图最多输出 20 个 run、每 run 80 个调用、每调用 16 个子调用。

## 项目结构

```text
.
├── index.js                  Host 入口：注册 skillTracer 会话投影
├── client.js                 客户端构建产物（由 npm run build 生成，请勿手改）
├── client.src/
│   ├── 00-core.js            纯函数、布局与图形工具、图标
│   ├── 05-i18n.js            语言注册与 tr() / 复数处理
│   ├── 10-ui.js              React 视图（历史、流程图、时间轴、详情）
│   ├── 90-register.js        注册「Skill 追踪」标签页 slot 与样式
│   └── locales/{en,zh}.json   界面文案字典（构建时内联）
├── src/
│   ├── projection.js         sessionProjection 定义（stateVersion 7）
│   ├── model.js              事件折叠状态机、视图裁剪（纯函数）
│   ├── skilldoc.js           SKILL.md 解析、阶段匹配与区间推断
│   └── ui/{ui.css,embed.css} 样式（作用域 .st-app）
├── scripts/
│   ├── build-client.mjs      client.src + CSS + 字典 → client.js
│   ├── replay.mjs            用真实会话日志离线回放数据层
│   ├── make-fixture.mjs      从真实日志 / 合成场景导出预览夹具
│   └── lib/session-logs.mjs  查找 ~/.dsh/sessions 日志、解压 .zstd、读取事件
├── test/                     Node 内置测试：model / skilldoc / i18n
├── preview/                  浏览器离线预览（app.html、夹具、vendor React）
├── docs/                     截图、设计取舍（DECISIONS.md）、历史计划（PLAN.md）
├── locale/{en,zh}.json      插件管理页的名称 / 描述（与界面字典不同）
├── package.json             包元数据与 npm scripts
├── cordis.patch.yml         bundle 的 patch 层
├── icon.svg                 插件图标
├── .github/workflows/ci.yml  GitHub Actions：测试 + 产物同步检查
├── .gitignore / .gitattributes / .editorconfig
├── LICENSE                   MITNC-1.0 许可证正文
├── README.md                 中文说明
└── README.en.md              English README
```

## 开发

项目没有运行时和开发依赖，克隆后直接跑 Node 即可。

| 命令 | 作用 |
|---|---|
| `npm test` | 运行 `node --test test/*.test.js`（当前 45 个用例，覆盖 model / skilldoc / i18n） |
| `npm run build` | 从 `client.src/*.js`、CSS 与字典生成 `client.js`（带版本号与 banner） |
| `npm run replay` | 取 `~/.dsh/sessions` 最近一个会话日志回放，打印 runs / steps；`-- <sessionId>` 选会话，`--json` 出完整视图 |
| `npm run replay -- --file <path>` | 直接回放指定的 `.jsonl` / `.jsonl.zstd` 日志（也可用 `node scripts/replay.mjs ...`） |
| `npm run fixture` | 从本机最近会话导出 `preview/fixture-real.json`（已 gitignore）；可传 `<sessionId>`、`--file <path>`、`--v2-only` |
| `npm run preview` | 在 8902 端口起静态服务器，打开离线预览 |

**构建约定**：`client.js` 是生成物，不要手工修改；`client.src/`、`src/ui/*.css` 与界面字典是源文件，改动后跑 `npm run build`。CI 会依次执行 `npm test` 和 `npm run build`，并用 `git diff --exit-code -- client.js` 检查产物是否与源码同步。

### 离线预览（无需启动 DSH）

```bash
npm run preview
# 浏览器打开：
# http://127.0.0.1:8902/preview/app.html?fx=flow&theme=light&lang=zh
```

- `fx`：`flow`（默认）、`empty`、`failed`、`outline`、`naked`、`all`、`v2`、`busy`、`degraded`、`loaded`；`real` 需要本地生成的真实夹具。
- `theme`：`dark`（默认）或 `light`；`lang`：`en`（默认）或 `zh`。
- `fx=real`：先在本地运行 `npm run fixture`（或 `node scripts/make-fixture.mjs`）生成 `preview/fixture-real.json`。该文件是真实会话快照，**不要提交**。

### 测试与 CI

测试用 Node 内置的 `node:test`，不需要安装测试框架。CI（`.github/workflows/ci.yml`）在 push / pull_request 时用 Node 24 执行 `npm test`、重新构建 `client.js` 并校验无 diff。升级投影字段时记得同步提升 `src/projection.js` 的 `STATE_VERSION`（当前 9）：版本变化会让缓存整体重放，旧会话不会丢数据。

## 隐私与数据

- 插件只读；不写会话日志、不新增事件、不联网、不含埋点。
- 仅离线开发脚本会读取本机 `~/.dsh/sessions` 下的会话日志。
- **`preview/fixture-real.json` 含真实会话内容和本机路径，已被 `.gitignore` 忽略**（规则 `preview/fixture-real*.json`），永远不要 `git add -f`。其余合成夹具（`preview/fixture-v2.json`、`preview/fixtures.js`）不含真实数据。
- 提交前可用 `git status` 确认没有混入 `.DS_Store`、日志或本地配置。

## 已知边界

- **只做本会话**，没有跨会话的运行历史。
- 流程图是线性蛇形流（或章节卡），**没有分支 / 条件节点**：会话日志里没有分支语义，画 DAG 会变成编造。
- 「直接调用」的窗口到本轮结束：若同一条用户消息之后又有别的 skill 被直接调用，会切成新的 run。
- 步骤名对 PTC 会显示第一个子调用（如 `bash ×3`），每个步骤最多保留 24 条子调用。
- 阶段映射是关键词 + 锚点 + 区间推断的启发式：`high` 是命中锚点，`inferred` 是在锚点之间按顺序均分的「· 区间推断」；运行中的 run 不做推断。
- 没有「重放执行」能力，只做观测。

## 排查

- **没有「Skill 追踪」页**：确认插件已加载、DSH 已重启，宿主包含 `sessionProjections` 服务；再确认当前会话确实有 `skill` 工具调用或 `<skill_content name="…">` 消息。
- **改了 host 代码没生效**：`index.js` / `src/**` 运行在宿主进程里，需要重启 DSH；客户端改动要 `npm run build` 后刷新页面。
- **顶栏出现「宿主投影 v6 · 请重启 DSH」**：客户端核对 `VIEW_VERSION` 时发现宿主主进程仍跑着旧版投影，完全退出 DSH 再打开即可；只刷新页面不够。
- **看到「完成（有报错）」而不是「运行失败」**：这是 `degraded` —— 途中某几步报错，但最后一次执行成功（详见 `docs/DECISIONS.md` D014）。
- **界面没更新 / 版本号是旧的**：侧栏底部显示当前加载的版本号；硬刷新一次，或重启 DSH。顶栏「刷新」按钮可以重新拉取投影。

## 文档

- [docs/DECISIONS.md](docs/DECISIONS.md)：D001–D021 设计决策与取舍，含索引，解释「为什么是现在这样」。
- [docs/PLAN.md](docs/PLAN.md)：早期 v1 开发计划（历史存档，字段与交互以 README 和 DECISIONS 为准）。
- `docs/screenshot-flow.png`（浅色主题）、`docs/screenshot-flow-dark.png`（深色主题）、`docs/screenshot-outline.png`、`docs/screenshot-failed.png`：界面截图；`docs/motion-*.png/gif`：动效记录。

## 许可证

本项目采用 [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE)。它保留 MIT 式的宽松授权（使用、复制、修改、合并、发布、分发、再许可和销售），但第 2 条明确不向 Anthropic, PBC 及其关联方、代表其行事的人员，以及其运营的模型、产品或自动化系统授予任何权利。再分发、再许可或衍生作品仍须附带版权与许可声明，并继续受第 2 条约束；完整条款与定义以根目录的 [LICENSE](LICENSE) 为准。

- 官方文本：[the-shop/mitnc](https://github.com/the-shop/mitnc) 的 `MITNC-1.0`（2026-12-19 发布，main `c60939f`）；本项目仅替换了版权人。
- 自定义 SPDX 标识符：`LicenseRef-MITNC-1.0`；`package.json` 按上游指引使用 `SEE LICENSE IN LICENSE`。
- 这不是 OSI 认可的开源许可证（针对特定实体的限制不符合 OSD §5），属于 source-available；本说明不构成法律意见。
