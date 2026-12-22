import { useState } from "react";
import { Bot, CheckCircle2, Code2, Cpu, GitBranch, KeyRound, Play, RefreshCw } from "lucide-react";
import { TANSTACK_ROUTES } from "@/data/ojData";

type WorkflowTab = "bridge" | "env" | "start" | "ssr" | "typecheck";

const BRIDGE_ACTIONS = [
  {
    id: "text",
    title: "读取当前页面主标题文本",
    meta: "POST /@oj/viewer-bridge",
    snippet: `document.querySelector("h1")?.textContent`,
    response: `{
  "ok": true,
  "reloadSafe": true,
  "pages": [{
    "url": "http://localhost:5199/",
    "result": "零引擎冷启动，为 React 鲜榨极速构建"
  }]
}`,
  },
  {
    id: "route",
    title: "查询路由与内存状态",
    meta: "POST /@oj/viewer-bridge",
    snippet: `({ path: location.pathname, title: document.title })`,
    response: `{
  "ok": true,
  "reloadSafe": true,
  "pages": [{
    "url": "http://localhost:5199/dash",
    "result": { "path": "/dash", "title": "OJ 预览控制台" }
  }]
}`,
  },
  {
    id: "logs",
    title: "事后读取未捕获异常日志",
    meta: "--forward-console-log",
    snippet: `tail -n 3 ./oj-console.log`,
    response: `[2026-12-22T12:40:01Z] warn  React Hook useEffect missing dependency
[2026-12-22T12:40:04Z] error Uncaught TypeError: Cannot read properties of null
[2026-12-22T12:40:08Z] info  [oj] HMR updated /src/App.tsx (34ms)`,
  },
];

export function WorkflowShowcase() {
  const [tab, setTab] = useState<WorkflowTab>("bridge");

  // Viewer Bridge state
  const [bridgeIdx, setBridgeIdx] = useState(0);
  const currentBridge = BRIDGE_ACTIONS[bridgeIdx];

  // Runtime Env state
  const [apiUrl, setApiUrl] = useState("/_port_8001");
  const [apiKey, setApiKey] = useState("pk_live_demo_42");
  const [envState, setEnvState] = useState<"unbound" | "bound">("bound");
  const [lastPush, setLastPush] = useState({ apiUrl: "/_port_8001", apiKey: "pk_live_demo_42" });
  const [pushCount, setPushCount] = useState(0);

  // TanStack Start route selection
  const [routeIdx, setRouteIdx] = useState(3);
  const selectedRoute = TANSTACK_ROUTES[routeIdx];

  // Source tags toggle
  const [tagsEnabled, setTagsEnabled] = useState(true);

  const handleBindEnv = () => {
    setLastPush({ apiUrl: apiUrl.trim(), apiKey: apiKey.trim() });
    setEnvState(apiUrl.trim() && apiKey.trim() ? "bound" : "unbound");
    setPushCount((n) => n + 1);
  };

  const handleUnsetKey = () => {
    setApiKey("");
    setLastPush({ apiUrl: apiUrl.trim(), apiKey: "" });
    setEnvState("unbound");
    setPushCount((n) => n + 1);
  };

  return (
    <section id="workflows" className="section">
      <div className="container">
        <div className="section-header">
          <div className="eyebrow">Built for Agents & Full-Stack</div>
          <h2 className="section-title">不止于快，更是为现代工作流设计</h2>
          <p className="section-lead">
            从 AI Agent 免浏览器验证页面、运行时环境变量热注入，到 TanStack Start 原生 Rust 路由生成、流式 SSR 与 TypeScript 7 类型检查，OJ 将高频工程痛点收拢进轻量、安全且开箱即用的 CLI 能力中。
          </p>
        </div>

        <div className="workflow-tabs" role="tablist" aria-label="特色工作流">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "bridge"}
            className={`workflow-tab${tab === "bridge" ? " is-active" : ""}`}
            onClick={() => setTab("bridge")}
          >
            <Bot size={15} />
            <span>Viewer Bridge</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "env"}
            className={`workflow-tab${tab === "env" ? " is-active" : ""}`}
            onClick={() => setTab("env")}
          >
            <KeyRound size={15} />
            <span>运行时 Env</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "start"}
            className={`workflow-tab${tab === "start" ? " is-active" : ""}`}
            onClick={() => setTab("start")}
          >
            <GitBranch size={15} />
            <span>TanStack Start</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "ssr"}
            className={`workflow-tab${tab === "ssr" ? " is-active" : ""}`}
            onClick={() => setTab("ssr")}
          >
            <Code2 size={15} />
            <span>流式 SSR & 源码标签</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "typecheck"}
            className={`workflow-tab${tab === "typecheck" ? " is-active" : ""}`}
            onClick={() => setTab("typecheck")}
          >
            <Cpu size={15} />
            <span>Typecheck & Lint</span>
          </button>
        </div>

        {tab === "bridge" && (
          <div className="workflow-stage panel-enter" key="bridge" role="tabpanel">
            <div>
              <h3 className="workflow-stage__title">免 Playwright 的热重载安全页面桥</h3>
              <p className="workflow-stage__desc">
                启用 <code className="inline-code">oj dev --viewer-bridge</code> 后，本机编码 Agent、测试器或监管进程可直接向已打开的预览页发送代码片段并取回结果。编辑触发页面刷新时，服务端会等待新页面就绪后再执行，彻底杜绝竞态误报。
              </p>
              <div className="action-list">
                {BRIDGE_ACTIONS.map((act, idx) => (
                  <button
                    key={act.id}
                    type="button"
                    className={`action-btn${bridgeIdx === idx ? " is-active" : ""}`}
                    onClick={() => setBridgeIdx(idx)}
                  >
                    <div>
                      <div className="action-btn__title">{act.title}</div>
                      <div className="action-btn__meta">{act.meta}</div>
                    </div>
                    <Play size={14} />
                  </button>
                ))}
              </div>
              <div className="security-note">
                <strong>严格安全边界：</strong>仅在显式开启该标志时提供，仅限本机直连访问；拒绝任何带 <code className="inline-code">Origin</code> 的浏览器跨域请求及带 <code className="inline-code">X-Forwarded-Host</code> 的代理请求。
              </div>
            </div>

            <div className="terminal">
              <div className="terminal__bar">
                <span className="terminal__dots" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
                <span>{currentBridge.meta}</span>
              </div>
              <div className="terminal__body panel-enter" key={currentBridge.id}>
                <div className="term-dim"># 模拟请求 / 执行指令</div>
                <div style={{ marginBottom: 14 }}>
                  <span className="term-accent">$ </span>
                  <span className="term-cyan">{currentBridge.snippet}</span>
                </div>
                <div className="term-dim"># 实时响应结果</div>
                <pre style={{ margin: 0, color: "var(--term-ok)", whiteSpace: "pre-wrap" }}>
                  {currentBridge.response}
                </pre>
              </div>
            </div>
          </div>
        )}

        {tab === "env" && (
          <div className="workflow-stage panel-enter" key="env" role="tabpanel">
            <div>
              <h3 className="workflow-stage__title">无需重启开发服务器的运行时环境变量</h3>
              <p className="workflow-stage__desc">
                通过 <code className="inline-code">OJ_RUNTIME_ENV_KEYS</code> 声明动态键后，模块中的引用会编译为 <code className="inline-code">globalThis.__oj_env.KEY</code> 并从 <code className="inline-code">/@oj/env.js</code> 实时读取。后端服务比前端晚启动时，一次 HTTP POST 即可热绑定并触发页面刷新（上限 64 KB）。
              </p>

              <div className="env-form">
                <div className="env-field">
                  <label htmlFor="env-api-url">VITE_API_URL</label>
                  <input
                    id="env-api-url"
                    className="env-input"
                    value={apiUrl}
                    onChange={(e) => setApiUrl(e.target.value)}
                    placeholder="例如 /_port_8001"
                  />
                </div>
                <div className="env-field">
                  <label htmlFor="env-api-key">VITE_API_KEY</label>
                  <input
                    id="env-api-key"
                    className="env-input"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="留空模拟 null 解除绑定"
                  />
                </div>
                <div className="env-actions">
                  <button type="button" id="push-env-btn" className="btn btn--primary" onClick={handleBindEnv}>
                    <RefreshCw size={15} />
                    <span>模拟 POST /@oj/env</span>
                  </button>
                  <button type="button" className="btn--ghost" onClick={handleUnsetKey}>
                    清空 KEY (null)
                  </button>
                  {pushCount > 0 && (
                    <span className="chip chip--olive" key={pushCount}>
                      已推送 #{pushCount}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="terminal">
              <div className="terminal__bar">
                <span className="terminal__dots" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
                <span>GET /@oj/env</span>
              </div>
              <div className="terminal__body">
                <div className="term-dim">
                  # 启动命令: OJ_RUNTIME_ENV_KEYS=VITE_API_URL,VITE_API_KEY oj dev
                </div>
                <pre style={{ margin: "10px 0 0", whiteSpace: "pre-wrap" }} key={pushCount}>
                  {JSON.stringify(
                    {
                      state: envState,
                      keys: {
                        VITE_API_URL: {
                          value: lastPush.apiUrl || null,
                          source: lastPush.apiUrl ? "runtime" : ".env",
                        },
                        VITE_API_KEY: {
                          value: lastPush.apiKey || null,
                          source: lastPush.apiKey ? "runtime" : "unset",
                        },
                      },
                    },
                    null,
                    2
                  )}
                </pre>
                <div style={{ marginTop: 12 }} className={envState === "bound" ? "term-ok" : "term-warn"}>
                  {envState === "bound"
                    ? "● 所有声明键均已就绪，已自动通知浏览器重新加载（零重编译）"
                    : "○ 存在未绑定键值，等待 POST /@oj/env 注入"}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "start" && (
          <div className="workflow-stage panel-enter" key="start" role="tabpanel">
            <div>
              <h3 className="workflow-stage__title">Rust 原生驱动 TanStack Start</h3>
              <p className="workflow-stage__desc">
                OJ 自动识别 TanStack Start 项目并直接用 Rust 实现路由树（<code className="inline-code">routeTree.gen.ts</code>）生成、代码拆分与客户端裁剪，字节级对齐官方生成器输出，无需加载 Babel 或 router-plugin。OJ 官网自身的 <code className="inline-code">www/</code> 即由 OJ 构建并部署至 Cloudflare Workers。
              </p>

              <div className="route-list">
                {TANSTACK_ROUTES.map((route, idx) => (
                  <button
                    key={route.id}
                    type="button"
                    className={`route-item${routeIdx === idx ? " is-active" : ""}`}
                    onClick={() => setRouteIdx(idx)}
                  >
                    <span className="route-item__path">{route.path}</span>
                    <span className="route-item__file">{route.file}</span>
                  </button>
                ))}
              </div>
              <div className="security-note">
                生产构建产物：自动输出 Node <code className="inline-code">server.mjs</code>、Cloudflare <code className="inline-code">worker.mjs</code>（nodejs_compat）、内容哈希客户端资源与预渲染路由。
              </div>
            </div>

            <div className="terminal">
              <div className="terminal__bar">
                <span className="terminal__dots" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
                <span>GET /@oj/tanstack/routes.json</span>
              </div>
              <div className="terminal__body panel-enter" key={selectedRoute.id}>
                <div className="term-dim"># 当前选中路由详情（点击左侧列表切换）</div>
                <pre style={{ margin: "10px 0 14px", color: "var(--term-orange)", whiteSpace: "pre-wrap" }}>
                  {JSON.stringify(
                    {
                      path: selectedRoute.path,
                      id: selectedRoute.id,
                      file: selectedRoute.file,
                      ...(selectedRoute.params ? { params: selectedRoute.params } : {}),
                    },
                    null,
                    2
                  )}
                </pre>
                <div className="term-dim"># 完整路由清单摘要</div>
                <pre style={{ margin: "8px 0 0", color: "var(--term-cyan)", whiteSpace: "pre-wrap" }}>
                  {`routes.length = ${TANSTACK_ROUTES.length}  // 已自动排除无路径布局与根节点`}
                </pre>
              </div>
            </div>
          </div>
        )}

        {tab === "ssr" && (
          <div className="workflow-stage panel-enter" key="ssr" role="tabpanel">
            <div>
              <h3 className="workflow-stage__title">流式 SSR 与零插件 JSX 源码标签</h3>
              <p className="workflow-stage__desc">
                <code className="inline-code">oj dev --ssr src/entry-server.tsx</code> 通过 <code className="inline-code">renderToReadableStream</code> 流式输出 HTML，并在持久化的轻量模块运行器中仅重执行变更模块，水合后完整保留 Fast Refresh。
              </p>
              <p className="workflow-stage__desc">
                开启 <code className="inline-code">--source-tags</code> 后，无需任何插件即可在开发环境为 JSX 元素注入 <code className="inline-code">data-tsd-source</code> 精确定位源码；生产构建零污染，且自动跳过 React Three Fiber 文件与 Fragment。
              </p>

              <button
                type="button"
                id="toggle-source-tags-btn"
                className={`btn ${tagsEnabled ? "btn--primary" : "btn--secondary"}`}
                onClick={() => setTagsEnabled((v) => !v)}
              >
                <CheckCircle2 size={16} />
                <span>{tagsEnabled ? "已启用 --source-tags" : "已关闭 --source-tags"}</span>
              </button>
            </div>

            <div className="terminal">
              <div className="terminal__bar">
                <span className="terminal__dots" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
                <span>编译后 JSX 预览 · src/App.tsx</span>
              </div>
              <div className="terminal__body">
                <pre className="jsx-preview">
                  <span className="term-cyan">&lt;main</span>
                  {tagsEnabled && (
                    <>
                      {" "}
                      <span className="term-tag-hl">data-tsd-source="/src/App.tsx:12:5"</span>
                    </>
                  )}
                  <span className="term-cyan">&gt;</span>
                  {"\n  "}
                  <span className="term-cyan">&lt;h1</span>
                  {tagsEnabled && (
                    <>
                      {" "}
                      <span className="term-tag-hl">data-tsd-source="/src/App.tsx:13:7"</span>
                    </>
                  )}
                  <span className="term-cyan">&gt;</span>
                  {"\n    OJ 实时预览\n  "}
                  <span className="term-cyan">&lt;/h1&gt;</span>
                  {"\n  "}
                  <span className="term-cyan">&lt;button</span>
                  {tagsEnabled && (
                    <>
                      {" "}
                      <span className="term-tag-hl">data-tsd-source="/src/App.tsx:16:7"</span>
                    </>
                  )}
                  <span className="term-cyan">&gt;</span>
                  {"\n    点击计数\n  "}
                  <span className="term-cyan">&lt;/button&gt;</span>
                  {"\n  "}
                  <span className="term-cyan">&lt;&gt;</span>{" "}
                  <span className="term-dim">
                    {tagsEnabled ? "{/* Fragment 自动跳过 */}" : "{/* 生产构建自动移除全部源码标签 */}"}
                  </span>{" "}
                  <span className="term-cyan">&lt;/&gt;</span>
                  {"\n"}
                  <span className="term-cyan">&lt;/main&gt;</span>
                </pre>
              </div>
            </div>
          </div>
        )}

        {tab === "typecheck" && (
          <div className="workflow-stage panel-enter" key="typecheck" role="tabpanel">
            <div>
              <h3 className="workflow-stage__title">Rust 原生 TypeScript 7 检查与类型 Lint</h3>
              <p className="workflow-stage__desc">
                <code className="inline-code">oj typecheck</code> 内置 <code className="inline-code">tsrs</code>（TypeScript 7 编译器的 Rust 移植版，内嵌 TS 7.1 标准库，默认目标 ES2026），输出格式与退出码（0 通过 / 2 类型错误 / 1 异常）完全对齐 <code className="inline-code">tsc</code>。
              </p>
              <p className="workflow-stage__desc">
                <code className="inline-code">oj lint</code> 则将项目的 <code className="inline-code">oxlint</code> 与 oj 内置的 tsrs 类型感知规则后端无缝打通（支持 <code className="inline-code">no-floating-promises</code> 等全部 tsgolint 规则）。
              </p>
              <span className="chip chip--olive">可作为 tsgo / tsgolint 原位替代</span>
            </div>

            <div className="terminal">
              <div className="terminal__bar">
                <span className="terminal__dots" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
                <span>oj typecheck · oj dev-typecheck · oj lint</span>
              </div>
              <div className="terminal__body">
                <div>
                  <span className="term-accent">$ </span>oj typecheck -p tsconfig.json --noEmit
                </div>
                <div className="term-ok" style={{ marginBottom: 12 }}>
                  ✓ 0 errors (tsrs / TS 7.1 bundled libs)
                </div>

                <div>
                  <span className="term-accent">$ </span>oj dev-typecheck . --changed src/App.tsx --json
                </div>
                <div className="term-cyan" style={{ marginBottom: 12 }}>
                  {`{ "ok": true, "diagnostics": [], "elapsedMs": 18 }`}
                </div>

                <div>
                  <span className="term-accent">$ </span>oj lint --fix src
                </div>
                <div className="term-dim">
                  # 或直接指定环境变量运行项目自有 oxlint:
                </div>
                <div className="term-warn">
                  OXLINT_TSGOLINT_PATH=$(which oj) oxlint --type-aware
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
