<!-- LOGO -->
<h1>
<p align="center">
  <img src="https://raw.githubusercontent.com/lovablelabs/oj/main/assets/OJ-spill.png" alt="OJ logo" width="256">
  <br>OJ
</p>
</h1>

实验性下一代前端工具链。

它针对内存占用与冷启动进行了深度优化，适合在 Vite 开销较高的高并发构建场景（CI、Agent、多租户）中使用。OJ 的目标是无需修改任何源码即可运行真实的生产级 React 应用。

## 快速开始

从 crates.io 安装 CLI，然后在任意应用中运行 `oj`：

```sh
cargo install oj --locked                       # 安装 `oj` CLI
oj dev                                           # 在 :5199 启动当前应用的开发服务器
oj build                                         # 将生产构建产物输出到 ./dist
```

或使用 [Homebrew](https://formulae.brew.sh/formula/lovable-oj)：

```sh
brew install lovable-oj
```

或在 Arch Linux 上通过 [AUR](https://aur.archlinux.org/packages/lovable-oj-bin)（预编译包，需使用 AUR helper）：

```sh
yay -S lovable-oj-bin
```

或使用 Nix：

```sh
nix run github:lovablelabs/oj -- dev
```

### 支持的目标平台

oj 内嵌了 V8，因此支持 rusty_v8 提供预编译静态库的平台：Linux glibc x64/arm64、Linux musl x64/arm64、macOS x64/arm64 以及 Windows MSVC x64/arm64。

## 零引擎开发服务器

无需启动 JavaScript 引擎即可运行开发服务器，具体取决于配置文件以及插件是否可完全原生提供。

> 下表每一行都是 oj：同一构建版本运行在普通 React + Tailwind 3 应用（vite 8.3.8、plugin-react 6.0.5、lovable-tagger 1.3.4）上，每行启动五次取中位数，测试环境为 56 核 Linux 机器。冷启动前会删除 `.oj-cache` 和 `node_modules/.vite`。

各行之间的唯一区别在于启动时必须执行的组件。热启动保留了前一次启动生成的 `.oj-cache`，因此已编译的样式表已在缓存中（见下一节）。“config evaluated” 一行是同一应用在配置中增加了一处 `process.env` 读取，使其超出了静态读取器可接受的结构。耗时从进程启动计算至 `/` 与首个模块首次返回 200 状态码。RSS 与线程数在 eager 模块图就绪一秒后采样。

| `oj dev` 启动时运行的组件 | 启动 | 首个 `/` | 首个模块 | RSS | 线程数 | V8 线程数 |
|---|---|---|---|---|---|---|
| **oj，纯 Rust**（静态读取配置，样式表命中缓存） | **热启动** | **39 ms** | **55 ms** | **42 MB** | **111** | **0** |
| oj + CSS 引擎（静态读取配置，编译样式表） | 冷启动 | 39 ms | 55 ms | 230 MB | 202 | 6 |
| oj + 配置在引擎上求值 + CSS 引擎 | 冷启动 | 385 ms | 402 ms | 270 MB | 258 | 6 |
| oj + 配置在引擎上求值 + 插件宿主 + CSS 引擎 | 冷启动 | 649 ms | 666 ms | 316 MB | 311 | 8 |

## 跨启动复用已编译样式表

`oj dev` 会将每个编译后的 Tailwind/PostCSS 样式表缓存在 `.oj-cache/v1/css-sheets`（或 `OJ_CACHE_DIR` 指定的目录下）。下次启动时，只要编译依赖没有发生变化——包括样式表文本、编译读取的文件（Tailwind 配置及其导入、所有匹配 content glob 的文件）、PostCSS 配置、锁文件、工具链的 `package.json` 以及运行模式——就会直接提供已存储的副本而无需启动 CSS 引擎。若上述任一项发生变化，或 oj 本身版本不同，则会重新编译该样式表。在上述 Tailwind 3 应用中，这在第二次启动时节省了约 850 ms。设置 `DEBUG=oj:boot` 会打印 `tailwind sheet <url> from cache (no engine)`、`compiled (engine)` 或 `cache miss: <reason>`。删除该目录即可清空缓存。

## 服务端渲染

oj 提供了 SSR 模式：开发时使用 `oj dev --ssr src/entry-server.tsx`，生产构建使用 `oj build --ssr`。它通过 `renderToReadableStream` 流式输出 HTML 而非整页缓冲，客户端仍通过常规开发管线完成水合，因此在服务端渲染页面上 Fast Refresh 与 HMR 依然正常工作。

开发时，服务端模块运行在一个轻量的常驻 Node 进程中（基于 `vm.SourceTextModule` 的模块运行器），只重新求值发生变更的模块，而不会在每次请求时重建整个 bundle。

## 插件

Vite/Rollup 风格的插件通过常驻的 Node 插件宿主运行。只需在应用根目录放置默认导出插件数组的 `oj.plugins.mjs`，或让 oj 直接读取应用的 `vite.config.{ts,js,mjs}` 并提取其中的 `plugins` 数组。

TypeScript 配置文件（包括导入本地 `.ts` 文件的配置）在安装了 Vite 时会通过 Vite 自身的配置加载器加载，否则使用应用内的 esbuild 进行打包。对于自身配置未显式指定的字段，oj 还会从 `vite.config` 中继承 `base`、`server.port`/`host`、`define` 以及 `resolve.alias`；在 `oj dev` 与 `oj build` 中，alias 条目都会与 tsconfig 的 `paths` 一并参与解析。

## 源码标签

`oj dev --source-tags` 会向 JSX 元素添加 `data-tsd-source="file:line:col"`，以便编辑器定位其源码位置。该标志在所有模式下均可用，无需任何插件。它会自动跳过使用了 React Three Fiber 的文件（无论配置中的插件如何声明），因为 React Three Fiber 会将带连字符的属性解析为嵌套属性路径。

开发环境下，若配置中使用了 `@tanstack/devtools-vite` 且开启了 `injectSource`，也会自动启用源码标签。不传 `--source-tags` 标志时，oj 会遵循该插件的 React Three Fiber 设置，但不读取其他 `ignore` 模式。插件宿主会略过此插件。oj 会在需要源码标签的转换之前直接标记解析后的 AST 或文本，覆盖开发服务器、SSR 以及 TanStack Start 应用的客户端 bundle。

路径相对于项目根目录，并以斜杠开头。行号与 UTF-16 列号均从 1 开始。只有函数内部的 JSX 才会被标记。oj 会跳过 Fragment、已带有该属性的元素、展开了外层函数 props 的元素，以及位于 `node_modules`、`dist` 或 `build` 下的文件。插件加载的源文件符合标记条件，而虚拟模块以及 SVG、MDX 输出等生成的组件会被排除。构建（`oj build`）不会添加任何标签。

## 运行时环境变量

通常情况下，`import.meta.env` 的值会在编译时固化到代码中，修改它需要重启开发服务器。而运行时环境变量键则改为在页面加载时读取。这在开发服务器早于后端启动（例如数据库稍后才就绪的预览环境），或在运行期间需要指向另一个后端时非常有用。

```sh
OJ_RUNTIME_ENV_KEYS=VITE_API_URL,VITE_API_KEY oj dev
```

`OJ_RUNTIME_ENV_KEYS` 列出逗号分隔的环境变量键名，该列表在服务器启动时固定。在通过 HTTP 赋予值之前，它会像平时一样读取 `.env` 中的值。

可通过本机 HTTP 接口设置这些值：

```sh
curl -X POST http://localhost:<port>/@oj/env -d '{"VITE_API_URL": "/_port_8001"}'   # 传入 null 取消设置
curl http://localhost:<port>/@oj/env                                                # 查看每个键的值及来源
```

当值发生变化时，已打开的页面会重新加载并生效，无需重新编译。`index.html` 中的 `%KEY%` 占位符也会同步更新。

通过此方式设置的值优先级高于 `.env` 中的字面量，且在开发服务器重启（如修改配置或 `.env`）后依然保留。

该端点仅响应来自本机的直接调用，拒绝来自其他主机、浏览器或经过代理的请求。

等待所有键都完成设置的脚本可查询 `GET /@oj/env`：全部就绪时会返回 `"state": "bound"`。

注意事项：

- 通过 HTTP 设置的值总大小上限为 64 KB。
- 在底层，读取这些键的模块会被编译为 `globalThis.__oj_env.KEY` 并导入 `/@oj/env.js`，该脚本由服务器在每次请求时动态渲染。Worker 同样支持。
- 目前仅支持普通的 `oj dev`。`oj dev --ssr` 与 TanStack Start 应用会打印警告并保留编译期固化的值；`oj build` 始终会固化它们。

## TanStack Start

将 oj 指向任意 TanStack Start 应用，无需修改源码即可直接运行该框架。oj 会从应用本身自动识别 Start：

```sh
oj dev web                                       # 启动 ./web Start 应用的开发服务器
oj build web                                     # 执行生产构建
```

开发模式提供基于文件的路由、流式 SSR 与客户端水合。Fast Refresh 保持可用，服务端函数在模块运行器中执行，应用 `vite.config` 中的插件（包括 React 及自定义插件）均正常生效。

oj 使用 Rust 自行实现了路由代码生成：路由树（`routeTree.gen.ts`）、路由代码拆分与客户端裁剪树。生成输出与 `@tanstack/router-generator` 及 `@tanstack/router-plugin` 逐字节一致，并已通过它们的 fixture 测试校验。因此，Start 应用的插件宿主既不会加载这两个包，也不会加载 Babel，开发服务器的宿主也绝不会加载 `@tanstack/react-start/plugin/vite`：oj 会替代该模块并按名称列出 Start 的插件（不含任何钩子，因为不会执行它们）。当 Rust 配置读取器能够直接读取配置（配置包的 `defineConfig` 或纯 `tanstackStart()` 配置）时，开发服务器甚至完全不会启动插件宿主，因为列出的所有插件工作都已由 oj 自身完成。仅有两种移植未覆盖的情况会交给原包处理：生成器需要填充模板的空路由文件，以及无法静态求值的虚拟路由模块。

`oj build` 会输出 Node 的 `server.mjs`、Cloudflare 的 `worker.mjs`（`nodejs_compat`）、带内容哈希的客户端资源以及预渲染路由。oj 自身的文档站点（`www/`）就是一个由 oj 构建并托管在 Cloudflare Worker 上的 TanStack Start 应用。

开发模式下，`GET /@oj/tanstack/routes.json` 会以 JSON 形式返回应用的路由列表，方便页面旁的工具（例如预览环境中的路由选择器）展示路由。oj 会在每次请求时读取生成的路由树（`routeTree.gen.ts`），因此新增或删除的路由会立即反映出来。

```json
{
  "routes": [
    { "path": "/", "id": "/", "file": "src/routes/index.tsx" },
    { "path": "/dash", "id": "/_layout/dash", "file": "src/routes/_layout/dash.tsx" },
    { "path": "/files/$", "id": "/files/$", "file": "src/routes/files.$.tsx", "params": ["_splat"] },
    { "path": "/posts/$postId", "id": "/posts/$postId", "file": "src/routes/posts.$postId.tsx", "params": ["postId"] }
  ]
}
```

- `path`：路由匹配路径，也是选择器跳转的目标。
- `id`：路由 ID。在无路径布局（pathless layout）或路由分组下可能与 `path` 不同。
- `file`：路由源文件，相对于应用根目录。
- `params`：`path` 中的动态参数列表，按顺序排列（`$` 通配路由对应 `_splat`）。无动态参数时省略。

由于无法直接导航，无路径布局与根路由不会出现在列表中。使用代码路由而非文件路由的应用会得到空数组。

## 类型检查

`oj typecheck` 是基于 [tsrs](https://github.com/oxc-project/tsrs)（内置于 oj 的 TypeScript 7 编译器 Rust 移植版）的 `tsc`。它接受与 `tsc`（tsgo）相同的参数，并以与 TypeScript 7.0 相同的格式输出和返回退出码，因此调用 tsgo 的构建流程可直接替换为 `oj typecheck`。内置的库文件来自 TypeScript 7.1（默认目标 ES2026），路径显示为 `bundled:///libs/...`。

`oj dev --typecheck` 会在开发服务器旁维持一个常驻检查器，`oj dev-typecheck` 可向其发起查询。它按 `tsc -b --noEmit` 的方式进行检查，输出 tsc 格式的 `file(line,col): error TSn: message` 行：无错误时退出码为 0，有类型错误时为 2，无法执行检查时为 1。

```sh
oj typecheck -p web/tsconfig.json --noEmit       # 兼容 tsc 命令行、输出格式与退出码
oj dev web --typecheck                           # 启动伴随 ./web 常驻检查器的开发服务器
oj dev-typecheck web                             # 查询该开发服务器
oj dev-typecheck web --changed src/App.tsx       # 指定刚写入的文件，确保结果覆盖它
oj dev-typecheck web --json                      # 以 JSON 格式输出报告
```

## 在已打开的页面中运行代码片段

`oj dev --viewer-bridge` 让开发服务器旁的程序可以直接查看浏览器实际渲染的内容，而无需自行驱动浏览器。

- **页面已经打开。** 用户或预览 iframe 已加载了应用。本机上的编码 Agent、测试运行器或监管程序可以 POST 一段代码，并从每个已打开的页面取回其返回值：组件文本、store 状态、当前路由或点击按钮的结果。无需 Playwright，无需第二个浏览器，也无需解析截图。
- **事后读取错误。** `oj dev --forward-console-log=<path>` 会将页面的未捕获异常、未处理的 Promise rejection 以及控制台警告写入文件。刚应用完代码修改的监管程序无需在报错瞬间保持浏览器连接，也能检查页面是否崩溃。
- **热重载安全。** Agent 修改文件后页面会重新加载，而 Agent 往往会立即询问“渲染成功了吗？”。服务器知道自己触发了页面重载，会等待页面重新就绪后再运行代码片段，因此返回的一定是新页面的结果。

这两个功能均面向 Agent 与自动化工作流：只需一次本地 HTTP 调用，即可在真实运行的应用（包括 TanStack Start 页面）中验证改动结果。由于该桥接接口会在每个页面中执行任意代码，因此受到严格锁定：仅在显式开启该标志时提供，仅限本机访问，绝不响应浏览器请求（带 `Origin` 头）或经代理转发的请求（带 `X-Forwarded-Host` 头）。

## 代码检查（Linting）

`oj lint` 会运行项目的 [oxlint](https://oxc.rs/docs/guide/usage/linter)，并由 oj 作为其类型感知规则（`typescript/no-floating-promises`、`typescript/no-misused-promises` 以及 tsgolint 的其他规则）的后端。oxlint 负责语法层检查，将需要类型信息的规则交给后端进程处理（默认为 tsgolint）；oj 内置了 [tsrs](https://github.com/oxc-project/tsrs) 对这些规则的移植实现，直接复用 `oj typecheck` 的检查器。它接受与 oxlint 相同的参数，读取项目的 oxlint 配置，并保持与 oxlint 一致的输出与退出码。

```sh
oj lint                    # 以 oj 检查器运行 oxlint --type-aware
oj lint --fix src          # 原样透传 oxlint 参数
```

oxlint 从项目中解析（自当前目录向上查找 `node_modules/.bin/oxlint`，可通过 `OJ_OXLINT_PATH` 指定其他路径）。自行运行 oxlint 的项目也可以将其指向 oj：`OXLINT_TSGOLINT_PATH=$(which oj) oxlint --type-aware`。

## 性能基准测试

测试对象为自动生成的 fanout-10 React 组件树，使用 Playwright 实测 save-to-paint，对比 Vite 8.4.0（基于 rolldown 1.3.4；oj 内嵌 rolldown 1.3.2）的默认开发模式（vite）及其实验性 bundled dev 模式（vite-fbm）。数据为 5 次冷+热重启循环和 10 次 HMR 编辑的 p50/p95。测试基于 Linux x64 虚拟机（AMD EPYC 7B13，56 核）与 Chromium 143 上的 oj 0.5.20。绝对耗时取决于具体机器：早期表格所用的 Apple M5 Max 整体快约三倍。

内存按整个进程树统计，并以两种方式报告：驻留集大小（tree RSS）以及共享页面只计一次的占用量（footprint）。在 Linux 上这是来自 `/proc` 的比例集大小（PSS）；在 macOS 上是物理 footprint，后者还会排除干净且可回收的驻留页面，从而界定常驻内存上限。表格未列出强制 GC RSS，因为无法对称测量（Node 可通过 inspector 暴露外部 GC 句柄，而内嵌 V8 不会）。方法论修正致谢 [#202](https://github.com/lovablelabs/oj/issues/202)。

1,000 个组件（p50/p95）：

| 工具 | 冷启动 | 热启动 | 页面重载 | HMR | tree RSS | footprint |
|---|---|---|---|---|---|---|
| oj | 1433/1526ms | 1158/1194ms | 869/895ms | 34/48ms | 186MB | 184MB |
| vite | 2455/2503ms | 2314/2360ms | 856/890ms | 67/68ms | 257MB | 217MB |
| vite-fbm | 858/871ms | 856/867ms | 209/215ms | 34/49ms | 637MB | 597MB |

5,000 个组件（p50/p95）：

| 工具 | 冷启动 | 热启动 | 页面重载 | HMR | tree RSS | footprint |
|---|---|---|---|---|---|---|
| oj | 5028/5103ms | 4643/4708ms | 3739/3791ms | 37/56ms | 234MB | 232MB |
| vite | 9839/9934ms | 9183/9284ms | 3679/3822ms | 125/146ms | 583MB | 543MB |
| vite-fbm | 2508/2519ms | 2481/2522ms | 733/739ms | 42/73ms | 826MB | 786MB |

10,000 个组件（p50/p95）：

| 工具 | 冷启动 | 热启动 | 页面重载 | HMR | tree RSS | footprint |
|---|---|---|---|---|---|---|
| oj | 9415/9544ms | 8764/8840ms | 7300/7349ms | 42/85ms | 293MB | 291MB |
| vite | 19047/19249ms | 17636/17906ms | 7772/7952ms | 215/250ms | 896MB | 856MB |
| vite-fbm | 4369/4607ms | 4338/4405ms | 1277/1283ms | 63/104ms | 1265MB | 1225MB |

相比 Vite 默认开发模式，oj 在所有规模下启动都更快：冷启动从 1k 时的 1.7 倍提升至 10k 时的 2.0 倍，热启动全程快 2.0 倍；页面重载持平。Vite 的实验性 bundled dev 启动和重载都远快于 oj，因为它只提供单个 bundle 而非数千个独立模块。HMR 在所有规模下均与 bundled dev 持平，并领先默认开发模式（1k 时快 2 倍，10k 时快 5 倍）。内存是 oj 最大的优势：整棵进程树 footprint 仅为 184–291MB，对比默认开发模式的 217–856MB（1k 省 1.2 倍，10k 省 2.9 倍）和 bundled dev 的 597MB–1.2GB（省 3.2 至 4.2 倍）。

在 10,000 组件应用上，生产构建（`oj build` 对比 `vite build`）产出的 JS 体积完全一致（1.9MB）。目前 `oj build` 在这里仍较慢：每次构建前清空缓存为 1122ms，缓存预热后为 959ms，对比 Vite 的 734ms（7 次交替运行的中位数）。

## 参考阅读

- [oxc_transformer/examples/transformer.rs](https://github.com/oxc-project/oxc/blob/main/crates/oxc_transformer/examples/transformer.rs)：oj 编译器所基于的转换管线
- [oxc_transformer/src/jsx](https://github.com/oxc-project/oxc/tree/main/crates/oxc_transformer/src/jsx)：JSX 与 ReactRefresh 转换内部实现
- [vitejs/vite-plugin-react](https://github.com/vitejs/vite-plugin-react)：oj 所复刻的 Fast Refresh 胶水语义
- [vite/packages/vite/src/node/server](https://github.com/vitejs/vite/tree/main/packages/vite/src/node/server)：HMR 传播与 `import.meta.hot` 协议
- [rolldown/rolldown](https://github.com/rolldown/rolldown)：插件钩子过滤与 oj 内嵌的生产链接器

## 测试

```sh
make test                                         # 单元测试 + 集成测试套件
node e2e/run.mjs                                  # 端到端测试套件
```

测试套件按失效模式而非按模块组织——涵盖对抗性输入、边界形态、并发竞争、故障注入以及对所有输入成立的不变性质——[`docs/development/testing.md`](https://github.com/lovablelabs/oj/blob/main/docs/development/testing.md) 详细说明了各个测试层级、fuzz 目标，以及属于刻意设计的边界而非缺失的行为。

## 许可证

MIT，详见 [LICENSE](https://github.com/lovablelabs/oj/blob/main/LICENSE)。

OJ 由 [Raphael Amorim](https://rapha.land/introducing-oj/) 创建，现已迁移至 [Lovable](https://lovable.dev) 并由其负责维护。