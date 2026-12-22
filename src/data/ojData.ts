export interface BootTier {
  id: string;
  label: string;
  shortLabel: string;
  bootMode: "warm" | "cold";
  cacheHit: boolean;
  staticConfig: boolean;
  zeroPluginHost: boolean;
  firstRootMs: number;
  firstModuleMs: number;
  rssMb: number;
  threads: number;
  v8Threads: number;
  tag: string;
  description: string;
  logs: string[];
}

export const BOOT_TIERS: BootTier[] = [
  {
    id: "rust-only",
    label: "纯 Rust 零引擎（热启动）",
    shortLabel: "纯 Rust 零引擎",
    bootMode: "warm",
    cacheHit: true,
    staticConfig: true,
    zeroPluginHost: true,
    firstRootMs: 39,
    firstModuleMs: 55,
    rssMb: 42,
    threads: 111,
    v8Threads: 0,
    tag: "0 个 V8 线程",
    description:
      "配置由 Rust 静态读取，样式表直接命中 `.oj-cache/v1/css-sheets`，整个开发服务器进程完全不启动 JavaScript 引擎。",
    logs: [
      "oj:boot static_config.rs parsed vite.config.ts in 0.4ms (no engine)",
      "oj:boot tailwind sheet /src/index.css from cache (no engine)",
      "oj:boot HTTP listening on http://localhost:5199 (V8 isolates: 0)",
      "oj:boot GET / -> 200 OK (39ms) · first module -> 200 OK (55ms) · RSS 42 MB",
    ],
  },
  {
    id: "css-engine",
    label: "静态配置 + CSS 引擎（冷启动）",
    shortLabel: "冷启动 CSS 编译",
    bootMode: "cold",
    cacheHit: false,
    staticConfig: true,
    zeroPluginHost: true,
    firstRootMs: 39,
    firstModuleMs: 55,
    rssMb: 230,
    threads: 202,
    v8Threads: 6,
    tag: "首屏仍仅 39ms",
    description:
      "清空 `.oj-cache` 后首次启动：Rust 仍直接解析配置，仅在后台拉起 CSS 引擎编译样式并写回缓存，下一次重启即回落至 42 MB。",
    logs: [
      "oj:boot static_config.rs parsed vite.config.ts in 0.5ms (no engine)",
      "oj:boot cache miss: .oj-cache/v1/css-sheets empty -> compiled (engine)",
      "oj:boot stored compiled stylesheet digest in .oj-cache/v1/css-sheets",
      "oj:boot GET / -> 200 OK (39ms) · first module -> 200 OK (55ms) · RSS 230 MB",
    ],
  },
  {
    id: "config-engine",
    label: "动态配置评估 + CSS 引擎（冷启动）",
    shortLabel: "动态配置评估",
    bootMode: "cold",
    cacheHit: false,
    staticConfig: false,
    zeroPluginHost: true,
    firstRootMs: 385,
    firstModuleMs: 402,
    rssMb: 270,
    threads: 258,
    v8Threads: 6,
    tag: "兼容任意 JS 配置",
    description:
      "当配置文件读取了 `process.env` 或包含动态表达式时，自动回退到隔离的 `oj engine-job` 子进程求值，保障 Vite 配置兼容。",
    logs: [
      "oj:boot config contains dynamic process.env read -> spawning oj engine-job",
      "oj:boot evaluated vite.config.ts in sandboxed isolate (346ms)",
      "oj:boot tailwind sheet /src/index.css compiled (engine)",
      "oj:boot GET / -> 200 OK (385ms) · first module -> 200 OK (402ms) · RSS 270 MB",
    ],
  },
  {
    id: "plugin-host",
    label: "动态配置 + 插件宿主 + CSS 引擎（冷启动）",
    shortLabel: "完整插件宿主",
    bootMode: "cold",
    cacheHit: false,
    staticConfig: false,
    zeroPluginHost: false,
    firstRootMs: 649,
    firstModuleMs: 666,
    rssMb: 316,
    threads: 311,
    v8Threads: 8,
    tag: "完整 Vite 插件生态",
    description:
      "加载自定义 Vite/Rollup 插件时启动进程内插件宿主，维持 `buildStart` 先于 `load`/`transform` 的顺序契约，仍远低于传统 Node 栈内存。",
    logs: [
      "oj:boot config evaluated via oj engine-job -> custom plugins detected",
      "oj:boot plugin host online (in-process V8, __oj_post RPC channel ready)",
      "oj:boot buildStart settled before first resolveId/load/transform",
      "oj:boot GET / -> 200 OK (649ms) · first module -> 200 OK (666ms) · RSS 316 MB",
    ],
  },
];

export type ScaleKey = 1000 | 5000 | 10000;
export type MetricKey = "footprint" | "hmr" | "coldStart" | "warmStart" | "reload" | "treeRss";

export interface ToolBenchRow {
  tool: "oj" | "vite" | "vite-fbm";
  label: string;
  sublabel: string;
  coldStart: [number, number];
  warmStart: [number, number];
  reload: [number, number];
  hmr: [number, number];
  treeRss: number;
  footprint: number;
}

export const BENCHMARK_DATA: Record<ScaleKey, ToolBenchRow[]> = {
  1000: [
    {
      tool: "oj",
      label: "oj 0.5.20",
      sublabel: "Rust 原生内核 + rolldown 1.3.2",
      coldStart: [1433, 1526],
      warmStart: [1158, 1194],
      reload: [869, 895],
      hmr: [34, 48],
      treeRss: 186,
      footprint: 184,
    },
    {
      tool: "vite",
      label: "Vite 8.4.0",
      sublabel: "默认开发模式 (rolldown 1.3.4)",
      coldStart: [2455, 2503],
      warmStart: [2314, 2360],
      reload: [856, 890],
      hmr: [67, 68],
      treeRss: 257,
      footprint: 217,
    },
    {
      tool: "vite-fbm",
      label: "Vite 8.4.0 (fbm)",
      sublabel: "实验性 bundled dev 模式",
      coldStart: [858, 871],
      warmStart: [856, 867],
      reload: [209, 215],
      hmr: [34, 49],
      treeRss: 637,
      footprint: 597,
    },
  ],
  5000: [
    {
      tool: "oj",
      label: "oj 0.5.20",
      sublabel: "Rust 原生内核 + rolldown 1.3.2",
      coldStart: [5028, 5103],
      warmStart: [4643, 4708],
      reload: [3739, 3791],
      hmr: [37, 56],
      treeRss: 234,
      footprint: 232,
    },
    {
      tool: "vite",
      label: "Vite 8.4.0",
      sublabel: "默认开发模式 (rolldown 1.3.4)",
      coldStart: [9839, 9934],
      warmStart: [9183, 9284],
      reload: [3679, 3822],
      hmr: [125, 146],
      treeRss: 583,
      footprint: 543,
    },
    {
      tool: "vite-fbm",
      label: "Vite 8.4.0 (fbm)",
      sublabel: "实验性 bundled dev 模式",
      coldStart: [2508, 2519],
      warmStart: [2481, 2522],
      reload: [733, 739],
      hmr: [42, 73],
      treeRss: 826,
      footprint: 786,
    },
  ],
  10000: [
    {
      tool: "oj",
      label: "oj 0.5.20",
      sublabel: "Rust 原生内核 + rolldown 1.3.2",
      coldStart: [9415, 9544],
      warmStart: [8764, 8840],
      reload: [7300, 7349],
      hmr: [42, 85],
      treeRss: 293,
      footprint: 291,
    },
    {
      tool: "vite",
      label: "Vite 8.4.0",
      sublabel: "默认开发模式 (rolldown 1.3.4)",
      coldStart: [19047, 19249],
      warmStart: [17636, 17906],
      reload: [7772, 7952],
      hmr: [215, 250],
      treeRss: 896,
      footprint: 856,
    },
    {
      tool: "vite-fbm",
      label: "Vite 8.4.0 (fbm)",
      sublabel: "实验性 bundled dev 模式",
      coldStart: [4369, 4607],
      warmStart: [4338, 4405],
      reload: [1277, 1283],
      hmr: [63, 104],
      treeRss: 1265,
      footprint: 1225,
    },
  ],
};

export interface MetricMeta {
  key: MetricKey;
  label: string;
  unit: string;
  isPercentile: boolean;
  description: string;
}

export const METRIC_OPTIONS: MetricMeta[] = [
  {
    key: "footprint",
    label: "真实内存占用 (Footprint)",
    unit: "MB",
    isPercentile: false,
    description: "Linux 通过 `/proc` 统计 PSS（共享页只计一次），macOS 统计物理 footprint，真实反映进程树常驻开销。",
  },
  {
    key: "hmr",
    label: "HMR 热更新",
    unit: "ms",
    isPercentile: true,
    description: "使用 Playwright 实测从保存文件到页面绘制完成（save-to-paint）的端到端延迟。",
  },
  {
    key: "coldStart",
    label: "冷启动",
    unit: "ms",
    isPercentile: true,
    description: "清除缓存后的首次启动至页面可交互时间；1k 至 10k 规模下均比默认 Vite 快 1.7×–2.0×。",
  },
  {
    key: "warmStart",
    label: "热启动",
    unit: "ms",
    isPercentile: true,
    description: "保留预编译缓存后的重启耗时，全规模稳定领先默认 Vite 约 2.0×。",
  },
  {
    key: "reload",
    label: "页面重载",
    unit: "ms",
    isPercentile: true,
    description: "完整刷新页面耗时：与默认 Vite 持平；vite-fbm 因单包模式更快但内存高达 1.2GB。",
  },
  {
    key: "treeRss",
    label: "进程树 RSS",
    unit: "MB",
    isPercentile: false,
    description: "整个进程树（含子进程）的驻留集大小总和。",
  },
];

export interface ArchitectureModule {
  id: string;
  step: string;
  title: string;
  crate: string;
  summary: string;
  description: string;
  highlights: string[];
  role: string;
  cliHint: string;
}

export const ARCHITECTURE_MODULES: ArchitectureModule[] = [
  {
    id: "config",
    step: "01",
    title: "静态配置读取",
    crate: "static_config.rs",
    summary: "Rust 直接读取常规 vite.config / oj.config",
    description:
      "对于常见的字面量 `vite.config.ts`（如 `plugin-react`、`defineConfig`、`tanstackStart()`），`oj` 直接在 Rust 内解析其结构与语义，并与 Vite 8 输出保持严格一致性测试（parity test），无需拉起任何 JS 运行时。",
    highlights: [
      "自动复用 Vite 配置中的 `base`、`server.port`/`host`、`define` 与 `resolve.alias`",
      "通过 `oj_compiler::cjs::cjs_export_names` 在 Rust 中解析 React 的 CommonJS 导出",
      "遇到动态表达式或 `process.env` 时平滑回退到沙箱子进程求值",
    ],
    role: "消除启动阶段最昂贵的 Node 配置加载成本",
    cliHint: "oj dev .",
  },
  {
    id: "compiler",
    step: "02",
    title: "OXC 编译管线",
    crate: "oj_compiler · oxc",
    summary: "TSX / JSX / Fast Refresh 全原生转换",
    description:
      "基于 `oxc_transformer` 构建单次遍历的编译管线，完成 TypeScript 擦除、JSX 转换、React Fast Refresh 注入、源码标签（`data-tsd-source`）标记与 HMR 依赖图分析，吞吐远超 JS 工具链。",
    highlights: [
      "精确复刻 `@vitejs/plugin-react` 的 Fast Refresh 状态保留语义",
      "零插件支持 `--source-tags`，自动跳过 React Three Fiber 文件与 Fragment",
      "内建 `import.meta.glob`、`import.meta.env` 及运行时环境变量注入转换",
    ],
    role: "毫秒级单模块转换与 34–42ms 端到端 HMR",
    cliHint: "oj dev --source-tags",
  },
  {
    id: "css",
    step: "03",
    title: "CSS 与跨启动缓存",
    crate: "oj_css · lightningcss",
    summary: "Tailwind / PostCSS 产物持久化至磁盘",
    description:
      "使用 LightningCSS 进行高速解析与压缩，并将编译后的 Tailwind / PostCSS 样式表缓存到 `.oj-cache/v1/css-sheets`。下次启动只要源码、配置、内容 glob、锁文件和 `oj` 版本未变化，即跳过 CSS 引擎直接吐出缓存。",
    highlights: [
      "在 Tailwind 3 + React 应用上，二次启动可节省约 850ms 编译耗时",
      "通过 `OJ_CACHE_DIR` 自定义缓存目录，方便 CI 与容器层复用",
      "设置 `DEBUG=oj:boot` 可清晰观测缓存命中与失效原因",
    ],
    role: "把冷启动 CSS 编译变成一次零引擎磁盘读取",
    cliHint: "DEBUG=oj:boot oj dev",
  },
  {
    id: "bundler",
    step: "04",
    title: "内嵌 Rolldown 链接",
    crate: "oj_rolldown_dev · rolldown 1.3.2",
    summary: "Rust 层直接驱动打包，告别 napi 内存泄漏",
    description:
      "`oj` 将 `rolldown` 作为 Rust crate 直接链接进二进制（锁定在 `Cargo.lock` 中），生产构建、开发热更新与依赖预打包均由 Rust 原生驱动，不依赖项目里是否安装了某个版本的 `rolldown` npm 包。",
    highlights: [
      "规避了 napi 绑定每次 `build()` 后进程级内存线性上涨的顽疾",
      "10,000 组件应用生产包体积与 Vite 8 完全一致（1.9 MB JS）",
      "支持为 TanStack Start 直接输出 Node `server.mjs` 与 Cloudflare `worker.mjs`",
    ],
    role: "稳定可控的生产构建与可控进程树内存",
    cliHint: "oj build .",
  },
  {
    id: "typecheck",
    step: "05",
    title: "TS7 类型检查与 Lint",
    crate: "typecheck · tsrs",
    summary: "内置 Rust 移植版 TypeScript 7 编译器",
    description:
      "`oj typecheck` 内置 `tsrs`（TypeScript 7 编译器的 Rust 移植版，附带 TypeScript 7.1 标准库，默认目标 ES2026），输出与退出码完全兼容 `tsc` / `tsgo`；同时为 `oxlint --type-aware` 提供原生类型规则后端。",
    highlights: [
      "`oj dev --typecheck` 可在开发服务器旁保持热驻留检查器",
      "`oj dev-typecheck --changed src/App.tsx --json` 毫秒级增量查询",
      "可直接用 `OXLINT_TSGOLINT_PATH=$(which oj) oxlint --type-aware` 加速 Lint",
    ],
    role: "将类型检查与类型感知 Lint 统一收拢进单一二进制",
    cliHint: "oj typecheck -p tsconfig.json --noEmit",
  },
  {
    id: "runtime",
    step: "06",
    title: "内嵌 V8 与隔离进程",
    crate: "oj_js · oj_deno_runtime",
    summary: "按需唤醒 V8，一次性子进程隔离原生崩溃",
    description:
      "仅在 SSR、插件宿主或动态配置求值时才启用静态链接的 V8/Deno 运行时。对于加载 napi-rs 3.9 原生插件等高风险一次性任务，使用 `oj engine-job` 子进程隔离，彻底防止二次注册 segfault 拖垮主进程。",
    highlights: [
      "SSR 与 Start 运行时通过 `ModuleHost` 桥接 Rust 解析器，无 tokio 死锁风险",
      "插件宿主通信使用内存 `__oj_post` 通道，`console.log` 永不污染协议帧",
      "未启用 `panic = \"abort\"`，单次插件钩子 panic 不会击穿长驻开发服务器",
    ],
    role: "兼具完整 Node/Vite 兼容性与生产级稳定性",
    cliHint: "oj dev --ssr src/entry-server.tsx",
  },
];

export interface InstallMethod {
  id: string;
  label: string;
  command: string;
  note: string;
}

export const INSTALL_METHODS: InstallMethod[] = [
  {
    id: "brew",
    label: "Homebrew",
    command: "brew install lovable-oj",
    note: "推荐给 macOS 与 Linux 开发者，自动安装最新预编译二进制。",
  },
  {
    id: "cargo",
    label: "Cargo",
    command: "cargo install oj --locked",
    note: "通过 crates.io 从源码锁定依赖构建，适用于任意受支持的平台。",
  },
  {
    id: "aur",
    label: "Arch AUR",
    command: "yay -S lovable-oj-bin",
    note: "Arch Linux 社区维护的预编译二进制包。",
  },
  {
    id: "nix",
    label: "Nix",
    command: "nix run github:lovablelabs/oj -- dev",
    note: "无需全局安装，直接通过 Nix Flake 在当前目录启动开发服务器。",
  },
];

export const SUPPORTED_TARGETS = [
  { os: "Linux", arch: "glibc · x64 / arm64" },
  { os: "Linux", arch: "musl · x64 / arm64" },
  { os: "macOS", arch: "Apple Silicon / x64" },
  { os: "Windows", arch: "MSVC · x64 / arm64" },
];

export const CLI_COMMANDS = [
  { cmd: "oj dev [dir]", desc: "在 :5199 启动支持 Fast Refresh 与 HMR 的开发服务器" },
  { cmd: "oj build [dir]", desc: "使用内嵌 Rolldown 将生产构建产物输出到 ./dist" },
  { cmd: "oj dev --typecheck", desc: "伴随开发服务器常驻热类型检查器（tsrs）" },
  { cmd: "oj dev-typecheck --json", desc: "向运行中的开发服务器查询增量类型诊断 JSON" },
  { cmd: "oj typecheck -p tsconfig.json --noEmit", desc: "完全兼容 tsc/tsgo 参数与退出码的 Rust 类型检查" },
  { cmd: "oj lint --fix src", desc: "以 oj 内置 tsrs 作为后端运行 oxlint --type-aware" },
  { cmd: "oj dev --viewer-bridge", desc: "向本机 AI Agent / 测试器开放热重载安全的页面执行桥" },
  { cmd: "oj dev --source-tags", desc: "零插件为 JSX 注入 data-tsd-source=\"file:line:col\"" },
];

export const FAQ_ITEMS = [
  {
    q: "OJ 是否可以不修改源码直接运行现有的 Vite + React 项目？",
    a: "可以。OJ 的核心设计目标就是零源码改动运行真实生产级 React 应用。它会直接读取项目的 `vite.config.{ts,js,mjs}`，自动继承 `base`、`server.port`/`host`、`define`、`resolve.alias` 和插件数组；如果使用常规字面量配置，甚至可以在完全不启动 JS 引擎的情况下运行。",
  },
  {
    q: "「零引擎（Engineless）」是不是完全不支持 Node 插件了？",
    a: "不是。零引擎是针对纯 React + 常规配置 + 缓存 CSS 时的最优快路径（热启动 42 MB、0 个 V8 线程）。当项目需要动态计算配置或运行自定义 Vite/Rollup 插件时，OJ 会按需唤醒内嵌的 V8/Deno 插件宿主，兼容包括 `@cloudflare/vite-plugin` 在内的复杂生态。",
  },
  {
    q: "npm 上的 `oj` 包是这个项目吗？",
    a: "请注意区分：npm 上的 `oj`（0.9.x）是另一个无关的历史包。Lovable 维护的 `lovablelabs/oj` 是一个 Rust 原生 CLI 二进制工具（当前最新版本 `v0.5.20`），请通过 Homebrew (`brew install lovable-oj`)、Cargo (`cargo install oj --locked`)、AUR、Nix 或 GitHub Releases 安装。",
  },
  {
    q: "生产构建 `oj build` 和 `vite build` 相比目前表现如何？",
    a: "在 10,000 组件测试应用上，两者生成的 JS 产物大小完全一致（1.9 MB）。坦诚地说，当前版本 `oj build` 速度仍略慢于 Vite 8.4（缓存预热 959ms / 冷缓存 1122ms 对比 Vite 的 734ms）。OJ 目前最突出的优势在冷启动（快 2×）、HMR（快 2×–5×）与多实例常驻内存（省 2.9×–4.2×）。",
  },
  {
    q: "为什么 `oj` 二进制文件大约有 98 MB？",
    a: "因为 `oj` 静态链接了 V8、Deno 运行时、OXC、Rolldown 1.3.2、LightningCSS 与 tsrs（TypeScript 7 Rust 移植版），其中仅 rusty_v8 内置的 ICU 数据就占约 10 MB。这样做换来了单一可执行文件、零运行时版本冲突以及极快的快照冷启动体验。",
  },
];

export const TANSTACK_ROUTES = [
  { path: "/", id: "/", file: "src/routes/index.tsx", params: undefined },
  { path: "/dash", id: "/_layout/dash", file: "src/routes/_layout/dash.tsx", params: undefined },
  { path: "/files/$", id: "/files/$", file: "src/routes/files.$.tsx", params: ["_splat"] },
  { path: "/posts/$postId", id: "/posts/$postId", file: "src/routes/posts.$postId.tsx", params: ["postId"] },
];
