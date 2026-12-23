# Skill Tracer

**English** | [简体中文](README.md)

[![License: MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0-red.svg)](LICENSE)

Adds a **Skill Tracer** page at the end of the session tab bar in DeepSeek Harness (DSH). It shows every skill run in the **current session**: when it started, which steps it took, what each step called, how long it took, whether it failed or succeeded, and what artifacts it produced.

- **Read-only, session-local observation**: consumes only the session events already emitted by the host; it does not write to the session, add event types, or change any skill.
- **Both entry points supported**: `skill` tool calls, and direct invocations where `/skill` or naming a skill injects `<skill_content name="…">`.
- **PTC sub-calls preserved**: `tool/ptc-dispatch-*` sub-calls dispatched by `run_code` are nested under the matching step's `children`. They can be expanded level by level and are not double-counted.
- **Understands SKILL.md**: parses stages from the document, attaches evidence labels such as `high` / `inferred` from each step's input and output, and draws a zoomable flow graph or outline.
- **Five detail tabs**: Call, Output, Input, Logs, Artifacts — with copy support and artifact preview.
- **Follows the host**: light/dark theme and Chinese/English UI automatically follow the DSH settings.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshot-flow-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="docs/screenshot-flow.png">
  <img src="docs/screenshot-flow.png" alt="Flow graph for a flow-style SKILL.md">
</picture>

## Requirements

- DSH ≥ 0.2.0 (including 0.3 and later), with a Web session UI that provides `sessionProjections`, `slots`, `sessions`, `locale`, and the other host services.
- Node.js ≥ 22.15 — needed only for the build, test, and replay scripts; offline preview also needs a local `python3`. The plugin itself has no third-party runtime dependencies and requires no `npm install`.

## Installation

Restart DSH after installing; pick one:

```bash
# From the prebuilt tgz on GitHub Releases (recommended, pinned)
dsh plugin add https://github.com/bigbigtooth/DSH-Skill-Tracer/releases/download/v0.7.4/dsh-skill-tracer-0.7.4.tgz

# From a local directory (development)
dsh plugin add "$(pwd)"
```

GUI: **Plugins → Install bundle → select this directory**. Once listed, you can also search **Skill Tracer** in the **plugin market** and install it in one click. Restart DSH and open any session; **Skill Tracer** appears at the end of the tab bar.

## Interface

| Area | Contents |
|---|---|
| Left: Call history | Every skill run in this session: status, call count, tokens, and duration; filter by All / Success / Loaded / Needs attention |
| Top bar | Skill name, skill shape (Flow skill / Outline skill / No SKILL.md), `T{turn} · S{step}`, start and end times, status pill, copy run JSON |
| Center | **Flow-style** SKILL.md: section nodes plus Start / End in a snake-shaped flow graph, with edges labeled Completed / Running / Not matched / Failed. **Outline-style**: a list of section cards. Select nodes, zoom, and fit the canvas |
| Bottom: Execution timeline | One row per tool call in the run window, positioned by actual time; failures are red and clicking a row jumps to its step; the area scrolls internally when content overflows |
| Right: Step details | Five tabs: Call (tool name / arguments / duration / status / copy), Output, Input, Logs, Artifacts; push layout on wide viewports, drawer on narrow viewports, drag to resize |

![Section view for an outline-style skill](docs/screenshot-outline.png)

## How it works

```text
Session events
  → src/model.js  applyEvent(state, event)   pure function folding events into run / step / stage
  → src/projection.js  skillTracerProjection  (session projection registered by the host, stateVersion = 7)
  → wire.view(state)  buildView()  trimmed read-only view
  → client.js  React UI (built from client.src/*.js)
```

The host-side entry point is `index.js`: it registers `skillTracerProjection` with `ctx.sessionProjections`. `init / apply / view` are all pure functions and do not depend on the DSH runtime. **The projection is registered in the host process, so host-side changes require a DSH restart**; refreshing the browser is not enough.

### Two skill entry points

| Entry | Event shape | Notes |
|---|---|---|
| Tool call | `tool/call`, `name = skill` | The model explicitly invokes the `skill` tool |
| Direct invocation | `user/message` containing injected `<skill_content name="...">` | `/skill` slash commands or a user naming the skill; there is no tool call, and the skill text is parsed directly from the message |

One skill invocation is one run. A run's window opens at the invocation and ends at the next skill invocation or the current turn's `turn/end`; every tool call in the window is a step. In PTC (code mode), only `run_code` is a step; the `tool/ptc-dispatch-*` sub-calls it dispatches are attached under `children` and shown one by one in the detail view.

### Run status

| `run.status` | Meaning |
|---|---|
| `running` | Still executing |
| `success` | Ran tools with no failures |
| `loaded` | Only loaded the skill; no tools ran |
| `degraded` | Eventually succeeded, but some tool errors occurred along the way (shown in the UI as “Done with errors”) |
| `failed` | The last executed step failed, or the skill itself failed |
| `interrupted` | No skill result was returned before the turn ended |

### Stage mapping

`src/skilldoc.js` parses SKILL.md from the `skill` tool result: it ignores `##` inside code blocks and strips heading numbers and emoji / bold decoration. Step structures are recognised in order of confidence: (1) explicit step headings (`Step N` / `Phase N` / `Stage N` / `第 N 步`); (2) an inline pipeline declaration in the preamble (`共 11 个阶段（P1–P11）：获取素材 → 探测 → …`), from which flow stages are synthesized; (3) numbered H3s (`### 1. Load …`, `1.1` subsections excluded) under a process-style H2 (Workflow / Process / Procedure / Steps / Pipeline / 工作流 / 流程 …); (4) a top-level ordered list under such an H2 (`1. **Problem intake.** …`), using the bold lead or first sentence as the stage name. Any hit makes the document **flow-style** and demotes the other sections to reference; with no structural evidence only numbered H2s (≥ 2) count as a flow — flow keywords alone no longer turn a reference manual into a pipeline. Call logs carrying a phase code (`[P3]`) count as direct evidence for that stage. It then scores each call's commands, paths, and heading anchors, aligns them with monotonic DP, and labels stages with `done` / `in_progress` / `skipped` and confidence levels `high` / `inferred` / `low` / `reply`. This happens in the data layer and never calls a model.

### Data model at a glance

| Field | Meaning |
|---|---|
| `run.status` | One of the six statuses above |
| `run.trigger` | `tool` (tool call) / `direct` (direct invocation) |
| `run.steps[]` | Flattened steps: `idx, name, label, kind(skill/tool), status, startTime, endTime, durationMs, argsText, resultText, error, modelStep, childCount, children[]` |
| `run.stages[]` | SKILL.md section mapping: `status(done/in_progress/skipped), confidence(high/inferred/low/reply), evidence (callId)` |
| `run.callTotal` | Actual call count (the `calls` array is capped, but the first skill call is always kept) |
| `counters` | Global stats: runs / running / success / loaded / failed / interrupted / attention / calls / tokens |

**Detail content is not truncated.** During `apply`, only pathologically long text is capped, at one million characters (`LIMITS.textChars`). In the details drawer, each input/output section shows up to 10 lines by default; anything beyond scrolls inside its box, and **Expand all** temporarily expands it. All capacity limits live in `LIMITS` in `src/model.js`; the view returns at most 20 runs, 80 calls per run, and 16 sub-calls per call.

## Project layout

```text
.
├── index.js                  Host entry: registers the skillTracer session projection
├── client.js                 Built client bundle (generated by npm run build; do not edit)
├── client.src/
│   ├── 00-core.js            Pure helpers, layout and graphics utilities, icons
│   ├── 05-i18n.js            Locale registration, tr() and plural handling
│   ├── 10-ui.js              React views (history, flow graph, timeline, details)
│   ├── 90-register.js        Registers the "Skill Tracer" tab slot and styles
│   └── locales/{en,zh}.json  UI copy dictionaries (inlined at build time)
├── src/
│   ├── projection.js         sessionProjection definition (stateVersion 7)
│   ├── model.js              Event-folding state machine and view trimming (pure functions)
│   ├── skilldoc.js           SKILL.md parsing, stage matching, and interval inference
│   └── ui/{ui.css,embed.css} Styles (scoped to .st-app)
├── scripts/
│   ├── build-client.mjs      client.src + CSS + dictionaries → client.js
│   ├── replay.mjs            Offline replay of the data layer from real session logs
│   ├── make-fixture.mjs      Exports preview fixtures from real logs / synthetic scenarios
│   └── lib/session-logs.mjs  Finds ~/.dsh/sessions logs, decompresses .zstd, reads events
├── test/                     Node built-in tests: model / skilldoc / i18n
├── preview/                  Browser offline preview (app.html, fixtures, vendored React)
├── docs/                     Screenshots, design decisions (DECISIONS.md), archived plan (PLAN.md)
├── locale/{en,zh}.json       Plugin-manager name / description (separate from UI dictionaries)
├── package.json              Package metadata and npm scripts
├── cordis.patch.yml          Patch layer for the bundle
├── icon.svg                  Plugin icon
├── .github/workflows/ci.yml  GitHub Actions: tests + bundle sync check
├── .gitignore / .gitattributes / .editorconfig
├── LICENSE                   MIT + NO CLAUDE License (MITNC-1.0)
├── README.md                 Chinese README
└── README.en.md              English README (this file)
```

## Development

The project has no runtime or development dependencies; after cloning, run Node directly.

| Command | What it does |
|---|---|
| `npm test` | Runs `node --test test/*.test.js` (currently 45 tests covering model / skilldoc / i18n) |
| `npm run build` | Generates `client.js` from `client.src/*.js`, CSS, and dictionaries (with version and banner) |
| `npm run replay` | Replays the most recent session log under `~/.dsh/sessions` and prints runs / steps; `-- <sessionId>` selects a session and `--json` outputs the full view |
| `npm run replay -- --file <path>` | Directly replays the specified `.jsonl` / `.jsonl.zstd` log (also via `node scripts/replay.mjs ...`) |
| `npm run fixture` | Exports `preview/fixture-real.json` from the most recent local session (gitignored); accepts `<sessionId>`, `--file <path>`, and `--v2-only` |
| `npm run preview` | Starts a static server on port 8902 and opens the offline preview |

**Build convention**: `client.js` is generated; do not edit it by hand. `client.src/`, `src/ui/*.css`, and the UI dictionaries are source files — run `npm run build` after changing them. CI runs `npm test` and `npm run build` in sequence, then uses `git diff --exit-code -- client.js` to confirm the bundle is in sync with its sources.

### Offline preview (no DSH required)

```bash
npm run preview
# Open in a browser:
# http://127.0.0.1:8902/preview/app.html?fx=flow&theme=light&lang=zh
```

- `fx`: `flow` (default), `empty`, `failed`, `outline`, `naked`, `all`, `v2`, `busy`, `degraded`, `loaded`; `real` requires a locally generated real fixture.
- `theme`: `dark` (default) or `light`; `lang`: `en` (default) or `zh`.
- `fx=real`: first run `npm run fixture` (or `node scripts/make-fixture.mjs`) locally to generate `preview/fixture-real.json`. This file is a real session snapshot — **do not commit it**.

### Tests and CI

Tests use Node's built-in `node:test` and require no test framework installation. On push / pull_request, CI (`.github/workflows/ci.yml`) uses Node 24 to run `npm test`, rebuild `client.js`, and confirm there is no diff. When changing projection fields, remember to bump `STATE_VERSION` in `src/projection.js` (currently 9): a version change replays the cache as a whole, and old sessions do not lose data.

## Privacy and data

- The plugin is read-only: it does not write session logs, add events, access the network, or include telemetry.
- Only the offline development scripts read session logs under the local `~/.dsh/sessions`.
- **`preview/fixture-real.json` contains real session content and local paths and is ignored by `.gitignore`** (rule `preview/fixture-real*.json`). Never `git add -f` it. The other synthetic fixtures (`preview/fixture-v2.json`, `preview/fixtures.js`) contain no real data.
- Before committing, use `git status` to confirm no `.DS_Store`, logs, or local configuration have been included.

## Known limitations

- **Current session only** — there is no cross-session run history.
- The flow graph is a linear snake (or outline cards), with **no branch / condition nodes**: session logs carry no branch semantics, so drawing a DAG would be fabrication.
- A “direct invocation” window runs until the end of the turn: if another skill is invoked directly after the same user message, a new run begins.
- For PTC, the step name shows the first sub-call (e.g. `bash ×3`), and each step keeps at most 24 sub-calls.
- Stage mapping is a heuristic combining keywords, anchors, and interval inference: `high` means an anchor matched, while `inferred` is an “interval inferred” result spread evenly, in order, between anchors; no inference is done for a run that is still in progress.
- There is no “replay execution” capability; this is observation only.

## Troubleshooting

- **No “Skill Tracer” tab**: confirm the plugin is loaded, DSH has been restarted, and the host includes the `sessionProjections` service; then confirm the current session really has a `skill` tool call or a `<skill_content name="…">` message.
- **Host code changes do not take effect**: `index.js` / `src/**` run in the host process, so restart DSH; for client changes, run `npm run build` and then refresh the page.
- **Top bar says “Host projection v{host} · restart DSH”**: the client's `VIEW_VERSION` check found that the host main process is still running an older projection. Quit DSH completely and reopen it; refreshing the page is not enough.
- **Seeing “Done with errors” instead of “Failed”**: this is `degraded` — some steps errored along the way, but the final executed step succeeded (see `docs/DECISIONS.md` D014).
- **UI is not updating / version number is old**: the bottom of the sidebar shows the currently loaded version; hard-refresh once, or restart DSH. The **Refresh** button in the top bar fetches the projection again.

## Documentation

- [docs/DECISIONS.md](docs/DECISIONS.md): D001–D021 design decisions and trade-offs, with an index; explains “why things are the way they are”.
- [docs/PLAN.md](docs/PLAN.md): early v1 development plan (historical archive; README and DECISIONS govern field and interaction details).
- `docs/screenshot-flow.png` (light theme), `docs/screenshot-flow-dark.png` (dark theme), `docs/screenshot-outline.png`, `docs/screenshot-failed.png`: UI screenshots; `docs/motion-*.png/gif`: motion recordings.

## License

This project is licensed under the [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE). It keeps MIT-style permissive terms (use, copy, modify, merge, publish, distribute, sublicense, and sell), but Section 2 expressly grants no rights to Anthropic, PBC, its affiliates, people acting on its behalf, or models, products, or automated systems it operates. Redistribution, sublicensing, or derivative works must retain the copyright and license notices and remain subject to Section 2; the complete terms and definitions are in the root [LICENSE](LICENSE).

- Official text: `MITNC-1.0` from [the-shop/mitnc](https://github.com/the-shop/mitnc) (released 2026-12-19, main `c60939f`); this project changes only the copyright holder.
- Custom SPDX identifier: `LicenseRef-MITNC-1.0`; following upstream guidance, `package.json` uses `SEE LICENSE IN LICENSE`.
- This is not an OSI-approved open-source license (restrictions targeting specific entities fail OSD §5); it is source-available. This note is not legal advice.
