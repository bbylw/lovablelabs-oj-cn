import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { BOOT_TIERS, type BootTier } from "@/data/ojData";
import { RichText } from "@/components/RichText";

function matchTier(cacheHit: boolean, staticConfig: boolean, zeroPluginHost: boolean): BootTier {
  if (!zeroPluginHost) return BOOT_TIERS[3];
  if (!staticConfig) return BOOT_TIERS[2];
  if (!cacheHit) return BOOT_TIERS[1];
  return BOOT_TIERS[0];
}

export function EnginelessLab() {
  const [cacheHit, setCacheHit] = useState(true);
  const [staticConfig, setStaticConfig] = useState(true);
  const [zeroPluginHost, setZeroPluginHost] = useState(true);
  const [replayKey, setReplayKey] = useState(0);

  const tier = useMemo(
    () => matchTier(cacheHit, staticConfig, zeroPluginHost),
    [cacheHit, staticConfig, zeroPluginHost]
  );

  const applyPreset = (preset: BootTier) => {
    setCacheHit(preset.cacheHit);
    setStaticConfig(preset.staticConfig);
    setZeroPluginHost(preset.zeroPluginHost);
    setReplayKey((k) => k + 1);
  };

  const rootPct = Math.max(6, Math.round((tier.firstRootMs / 666) * 100));
  const modulePct = Math.max(8, Math.round((tier.firstModuleMs / 666) * 100));
  const rssPct = Math.max(12, Math.round((tier.rssMb / 316) * 100));

  return (
    <section id="engineless" className="section section--alt">
      <div className="container">
        <div className="section-header">
          <div className="eyebrow">Engineless Dev Server</div>
          <h2 className="section-title">不启动 JS 引擎的开发服务器</h2>
          <p className="section-lead">
            在纯 React + 常规配置项目中，只要 CSS 样式表命中 <code className="inline-code">.oj-cache/v1/css-sheets</code>，整个开发服务器完全由 Rust 驱动。切换下方开关，模拟不同工程条件下的真实启动开销（基于官方 56 核 Linux 实测中位数）。
          </p>
        </div>

        <div className="lab-panel">
          <div className="lab-presets">
            <div className="preset-group" role="tablist" aria-label="启动模式预设">
              {BOOT_TIERS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  role="tab"
                  aria-selected={tier.id === preset.id}
                  className={`preset-btn${tier.id === preset.id ? " is-active" : ""}`}
                  onClick={() => applyPreset(preset)}
                >
                  {preset.shortLabel}
                </button>
              ))}
            </div>
            <button
              type="button"
              id="replay-boot-btn"
              className="btn--ghost"
              onClick={() => setReplayKey((k) => k + 1)}
            >
              <RotateCcw size={14} />
              <span>重播日志</span>
            </button>
          </div>

          <div className="lab-grid">
            <div className="lab-controls">
              <div className="lab-controls__heading">启动条件开关</div>
              <div className="toggle-list">
                <button
                  type="button"
                  className={`toggle-row${cacheHit ? " is-on" : ""}`}
                  aria-pressed={cacheHit}
                  onClick={() => setCacheHit((v) => !v)}
                >
                  <div>
                    <div className="toggle-row__title">CSS 磁盘缓存命中</div>
                    <div className="toggle-row__desc">
                      复用 <code className="inline-code">.oj-cache/v1/css-sheets</code> 中已编译的 Tailwind / PostCSS 产物，跳过 CSS 引擎。
                    </div>
                  </div>
                  <span className="switch" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  className={`toggle-row${staticConfig ? " is-on" : ""}`}
                  aria-pressed={staticConfig}
                  onClick={() => setStaticConfig((v) => !v)}
                >
                  <div>
                    <div className="toggle-row__title">Rust 静态配置解析</div>
                    <div className="toggle-row__desc">
                      配置无 <code className="inline-code">process.env</code> 等动态表达式时，直接由 <code className="inline-code">static_config.rs</code> 读取。
                    </div>
                  </div>
                  <span className="switch" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  className={`toggle-row${zeroPluginHost ? " is-on" : ""}`}
                  aria-pressed={zeroPluginHost}
                  onClick={() => setZeroPluginHost((v) => !v)}
                >
                  <div>
                    <div className="toggle-row__title">无需 JS 插件宿主</div>
                    <div className="toggle-row__desc">
                      所有插件能力均可由 Rust 原生完成时，无需启动进程内 Vite 插件宿主。
                    </div>
                  </div>
                  <span className="switch" aria-hidden="true" />
                </button>
              </div>

              <div className="lab-summary-note">
                <strong>当前状态说明：</strong>
                <RichText text={tier.description} />
              </div>
            </div>

            <div className="lab-readout">
              <div className="readout-headline">
                <div className="readout-headline__title">{tier.label}</div>
                <span className={`chip${tier.v8Threads === 0 ? " chip--olive" : " chip--accent"}`}>
                  {tier.tag}
                </span>
              </div>

              <div className="readout-metrics">
                <div className="mini-stat">
                  <div className="mini-stat__val mini-stat__val--accent">
                    {tier.firstRootMs}
                    <span className="mini-stat__unit">ms</span>
                  </div>
                  <div className="mini-stat__label">
                    首个 <code className="inline-code">/</code> 响应
                  </div>
                </div>
                <div className="mini-stat">
                  <div className="mini-stat__val">
                    {tier.firstModuleMs}
                    <span className="mini-stat__unit">ms</span>
                  </div>
                  <div className="mini-stat__label">首个模块返回</div>
                </div>
                <div className="mini-stat">
                  <div className={`mini-stat__val${tier.rssMb === 42 ? " mini-stat__val--olive" : ""}`}>
                    {tier.rssMb}
                    <span className="mini-stat__unit">MB</span>
                  </div>
                  <div className="mini-stat__label">进程 RSS 内存</div>
                </div>
                <div className="mini-stat">
                  <div className="mini-stat__val">
                    {tier.threads}
                    <span className="mini-stat__unit">个</span>
                  </div>
                  <div className="mini-stat__label">系统线程总数</div>
                </div>
              </div>

              <div className="race-bars">
                <div>
                  <div className="race-bar__head">
                    <span>
                      首屏 HTML (<code className="inline-code">/</code>)
                    </span>
                    <span className="num-mono">{tier.firstRootMs} ms</span>
                  </div>
                  <div className="race-bar__track">
                    <div className="race-bar__fill" style={{ width: `${rootPct}%` }} />
                  </div>
                </div>
                <div>
                  <div className="race-bar__head">
                    <span>首个 ES 模块</span>
                    <span className="num-mono">{tier.firstModuleMs} ms</span>
                  </div>
                  <div className="race-bar__track">
                    <div className="race-bar__fill race-bar__fill--muted" style={{ width: `${modulePct}%` }} />
                  </div>
                </div>
                <div>
                  <div className="race-bar__head">
                    <span>RSS 内存占用</span>
                    <span className="num-mono">{tier.rssMb} MB</span>
                  </div>
                  <div className="race-bar__track">
                    <div
                      className={`race-bar__fill${tier.rssMb === 42 ? " race-bar__fill--olive" : ""}`}
                      style={{ width: `${rssPct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="thread-matrix">
                <div className="thread-matrix__label">
                  <strong>V8 引擎线程矩阵</strong>：{" "}
                  <span className="num-mono">{tier.v8Threads}</span> / 8 ·{" "}
                  <span className={tier.v8Threads === 0 ? "thread-matrix__state--ok" : "thread-matrix__state--active"}>
                    {tier.v8Threads === 0 ? "零 V8 占用" : "已按需唤醒"}
                  </span>
                </div>
                <div className="thread-dots" aria-label={`活跃 V8 线程数 ${tier.v8Threads}`}>
                  {Array.from({ length: 8 }).map((_, idx) => (
                    <span
                      key={idx}
                      className={`thread-dot${idx < tier.v8Threads ? " is-active" : ""}`}
                      style={{ transitionDelay: `${idx * 25}ms` }}
                    />
                  ))}
                </div>
              </div>

              <div className="terminal" key={`${tier.id}-${replayKey}`}>
                <div className="terminal__bar">
                  <span className="terminal__dots" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </span>
                  <span>DEBUG=oj:boot oj dev</span>
                </div>
                <div className="terminal__body">
                  {tier.logs.map((line, i) => (
                    <div
                      key={i}
                      className="log-line"
                      style={{ animationDelay: `${i * 70}ms` }}
                    >
                      <span className="term-accent">&gt; </span>
                      <span className={i === tier.logs.length - 1 ? "term-ok" : "term-dim"}>
                        {line}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
