/**
 * 预览用夹具：在浏览器里喂给客户端组件的投影视图。
 * 真实会话（outline）来自 scripts/replay.mjs 导出的 fixture-real.json；
 * 这里再造几份流程型 / 失败 / 空态数据，覆盖 UI 分支。
 */
const NOW = Date.now()
const T0 = NOW - 1000 * 60 * 12

function call(callId, name, kind, status, dur, argsText, resultText, extra) {
  return Object.assign(
    {
      callId,
      name,
      kind,
      status,
      durationMs: dur,
      error: status === 'failed',
      argsText,
      resultText,
      runId: null,
    },
    extra || {},
  )
}

function step(id, turn, stepNo, status, startTime, durationMs, calls, tokens) {
  return {
    id,
    turn,
    step: stepNo,
    status,
    startTime,
    endTime: startTime + durationMs,
    durationMs,
    tokens: tokens || null,
    calls,
  }
}

function stageDef(i, title, chars, excerpt, keywords, role) {
  return {
    i,
    title,
    heading: title,
    numbered: false,
    role: role || 'step',
    chars,
    excerpt,
    keywords: keywords || [],
  }
}

/* 流程型：7 个阶段，5 完成 / 1 跳过 / 末段进行中 */
const flowStages = [
  stageDef(0, '接收任务', 620, '读取用户给的目标与上下文，确认要处理的对象。', ['目标', '上下文']),
  stageDef(1, '确认目标与链路', 980, '判断这次要走哪条链路，必要时追问缺失信息。', ['链路', '确认']),
  stageDef(2, '实测采样', 1420, '在真实页面上采集配色、字体、间距等可验证事实。', ['实测', '采样', '浏览器']),
  stageDef(3, '综合推断', 1180, '把采样结果归纳成候选规则，并记录证据。', ['推断', '证据']),
  stageDef(4, '交叉验证', 760, '用第二来源交叉检查推断，剔除噪声。', ['验证', '交叉']),
  stageDef(5, '注册到知识库', 540, '把通过的规则写入技能知识库。', ['注册', '知识库']),
  stageDef(6, '交付说明', 400, '生成人类可读的交付说明与变更摘要。', ['交付', '摘要']),
]

const flowCalls = [
  call('c1', 'read_file', 'tool', 'done', 240, '{"path":"/work/goal.md"}', '成功读取 goal.md（1.2KB）'),
  call('c2', 'ask_user', 'tool', 'done', 520000, '{"question":"验收标准以哪份为准？"}', '用户：以内测版为准'),
  call('c3', 'browser_navigate', 'tool', 'done', 1800, '{"url":"https://example.com/pricing"}', '页面已加载'),
  call('c4', 'browser_snapshot', 'tool', 'done', 620, '{"depth":3}', '快照 38 个节点，命中 4 组配色'),
  call('c5', 'write_file', 'tool', 'done', 130, '{"path":"artifacts/tokens.json"}', '写入 artifacts/tokens.json（2.4KB）'),
  call('c6', 'read_file', 'tool', 'done', 90, '{"path":"artifacts/tokens.json"}', '成功读取（2.4KB）'),
  call('c7', 'skill_registry_write', 'tool', 'done', 210, '{"skill":"brand-extract"}', '已注册 12 条规则到 knowledge/brand.json'),
]

const flowSteps = [
  step('s1', 3, 1, 'done', T0, 1200, [flowCalls[0]], { input: 18400, output: 620, total: 19020 }),
  step('s2', 3, 2, 'done', T0 + 1300, 2600, [flowCalls[1], flowCalls[2]], { input: 21200, output: 980, total: 22180 }),
  step('s3', 3, 3, 'done', T0 + 4000, 2400, [flowCalls[3], flowCalls[4]], { input: 24800, output: 1240, total: 26040 }),
  step('s4', 3, 4, 'done', T0 + 6500, 3100, [flowCalls[5], flowCalls[6]], { input: 26100, output: 1420, total: 27520 }),
]

const flowRun = {
  id: 'run-flow',
  callId: 'call-skill-1',
  name: 'brand-extract',
  mode: 'flow',
  source: 'top',
  turn: 3,
  step: 1,
  status: 'success',
  startTime: T0,
  endTime: T0 + 12400,
  durationMs: 12400,
  argsText: '{"target":"example.com","depth":"full"}',
  result: { chars: 3200, error: false, excerpt: '已完成品牌基因提取：12 条规则写入 knowledge/brand.json，交付说明见 artifacts/report.md' },
  tokens: { input: 90500, output: 4260, total: 94760 },
  doc: {
    mode: 'flow',
    title: 'brand-extract',
    chars: 5900,
    stages: flowStages,
  },
  stages: [
    { i: 0, title: '接收任务', status: 'done', confidence: 'high', evidence: ['c1'] },
    { i: 1, title: '确认目标与链路', status: 'done', confidence: 'high', evidence: ['c2'] },
    { i: 2, title: '实测采样', status: 'done', confidence: 'high', evidence: ['c3', 'c4'] },
    { i: 3, title: '综合推断', status: 'done', confidence: 'high', evidence: ['c5'] },
    { i: 4, title: '交叉验证', status: 'skipped', confidence: 'low', evidence: [] },
    { i: 5, title: '注册到知识库', status: 'done', confidence: 'high', evidence: ['c7'] },
  ],
  steps: flowSteps,
}

/* 失败运行：3 个阶段，第 4 步工具失败 */
const failStages = [
  stageDef(0, '解析输入', 420, '把用户给的链接拆成可抓取的地址。', ['解析']),
  stageDef(1, '抓取页面', 660, '打开页面并保存快照。', ['抓取']),
  stageDef(2, '输出结论', 380, '生成结论与证据链接。', ['输出']),
]
const failRun = {
  id: 'run-fail',
  callId: 'call-skill-2',
  name: 'site-teardown',
  mode: 'flow',
  source: 'top',
  turn: 5,
  step: 2,
  status: 'failed',
  startTime: T0 + 300000,
  endTime: T0 + 304100,
  durationMs: 4100,
  argsText: '{"url":"https://broken.example"}',
  result: { chars: 180, error: true, excerpt: 'net::ERR_NAME_NOT_RESOLVED（域名解析失败）' },
  tokens: { input: 12000, output: 600, total: 12600 },
  doc: { mode: 'flow', title: 'site-teardown', chars: 1460, stages: failStages },
  stages: [
    { i: 0, title: '解析输入', status: 'done', confidence: 'high', evidence: ['f1'] },
    { i: 1, title: '抓取页面', status: 'done', confidence: 'high', evidence: ['f2'] },
    { i: 2, title: '输出结论', status: 'skipped', confidence: 'low', evidence: [] },
  ],
  steps: [
    step('fs1', 5, 1, 'done', T0 + 300000, 1100, [
      call('f1', 'skill', 'skill', 'done', 1100, '{"name":"site-teardown"}', '# site-teardown\n## 解析输入\n...'),
    ]),
    step('fs2', 5, 2, 'done', T0 + 301200, 2400, [
      call('f2', 'browser_navigate', 'tool', 'failed', 2400, '{"url":"https://broken.example"}', 'net::ERR_NAME_NOT_RESOLVED', { error: true }),
    ]),
  ],
}

/* 大纲型：真实技能常见形态（无线性流程） */
const outlineStages = [
  stageDef(0, '快速开始', 800, '先跑通最小闭环，再决定要不要展开。', ['开始', '最小闭环']),
  stageDef(1, '接口速查', 1500, '常用接口与参数，按场景分组。', ['接口', '参数']),
  stageDef(2, '常见问题', 900, '错误码、边界条件与排查顺序。', ['问题', '排查']),
  stageDef(3, '参考资料', 600, '外部链接与相关文档。', ['参考'], 'reference'),
]
const outlineRun = {
  id: 'run-outline',
  callId: 'call-skill-3',
  name: 'dsh-doc',
  mode: 'outline',
  source: 'top',
  turn: 7,
  step: 1,
  status: 'success',
  startTime: T0 + 600000,
  endTime: T0 + 604800,
  durationMs: 4800,
  argsText: '{"query":"plugin 生命周期"}',
  result: { chars: 12000, error: false, excerpt: '# DSH 文档\n...' },
  tokens: { input: 32000, output: 1800, total: 33800 },
  doc: { mode: 'outline', title: 'dsh-doc', chars: 3800, stages: outlineStages },
  stages: [],
  steps: [
    step('os1', 7, 1, 'done', T0 + 600000, 1600, [
      call('o1', 'skill', 'skill', 'done', 900, '{"name":"dsh-doc"}', '# DSH 文档\n## 快速开始\n...'),
      call('o2', 'read_file', 'tool', 'done', 120, '{"path":"docs/plugin.md"}', '读取 620 行'),
    ], { input: 15000, output: 800, total: 15800 }),
    step('os2', 7, 2, 'done', T0 + 601700, 3100, [
      call('o3', 'grep', 'tool', 'done', 90, '{"pattern":"conversation.view"}', '命中 12 处'),
      call('o4', 'read_file', 'tool', 'done', 110, '{"path":"docs/slots.md"}', '读取 210 行'),
    ], { input: 17000, output: 1000, total: 18000 }),
  ],
}

/* 无 SKILL.md：只有调用序列（例如内置技能 / 解析失败） */
const nakedRun = {
  id: 'run-naked',
  callId: 'call-skill-4',
  name: '内置技能',
  mode: 'inline',
  source: 'ptc',
  turn: 9,
  step: 1,
  status: 'running',
  startTime: T0 + 900000,
  endTime: null,
  durationMs: 2600,
  argsText: '',
  result: null,
  tokens: { input: 4000, output: 200, total: 4200 },
  doc: null,
  stages: [],
  steps: [
    step('ns1', 9, 1, 'done', T0 + 900000, 900, [call('n1', 'grep', 'tool', 'done', 80, '{"pattern":"todo"}', '命中 3 处')]),
    step('ns2', 9, 2, 'running', T0 + 900900, 1700, [call('n2', 'read_file', 'tool', 'running', 900, '{"path":"notes.md"}', '')]),
  ],
}

window.FIXTURES = {
  empty: { v: 1, counters: { runs: 0 }, runs: [] },
  flow: { v: 1, counters: { runs: 1 }, runs: [flowRun] },
  failed: { v: 1, counters: { runs: 2 }, runs: [failRun, flowRun] },
  outline: { v: 1, counters: { runs: 2 }, runs: [outlineRun, flowRun] },
  naked: { v: 1, counters: { runs: 1 }, runs: [nakedRun] },
  all: { v: 1, counters: { runs: 4 }, runs: [nakedRun, outlineRun, failRun, flowRun] },
}
