import { useState } from "react";
import { Check, Copy, Layers, ShieldCheck, Zap } from "lucide-react";

const HERO_COMMANDS = [
  { id: "brew", label: "Homebrew", cmd: "brew install lovable-oj" },
  { id: "cargo", label: "Cargo", cmd: "cargo install oj --locked" },
];

export function HeroSection() {
  const [selected, setSelected] = useState("brew");
  const [copied, setCopied] = useState(false);

  const current = HERO_COMMANDS.find((item) => item.id === selected) ?? HERO_COMMANDS[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.cmd);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = current.cmd;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section id="top" className="hero">
      <div className="container">
        <div className="hero__grid">
          <div>
            <div className="hero__eyebrow">
              <span className="hero__eyebrow-rule" aria-hidden="true" />
              <span>LOVABLE LABS · RUST NATIVE · V0.5.20</span>
            </div>

            <h1 className="hero__title">
              零引擎冷启动，为 React <span className="hero__title-accent">鲜榨</span>极速构建
            </h1>

            <p className="hero__lead">
              <strong>OJ</strong> 是基于 Rust 原生内核打造的下一代前端工具链，专为高并发冷启动与内存敏感场景（CI、AI Agent、多租户预览）而生。无需修改一行源码，直接运行真实的生产级 React 应用。
            </p>

            <div className="hero-install" aria-label="快速安装命令">
              <div className="hero-install__tabs" role="tablist">
                {HERO_COMMANDS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={selected === item.id}
                    className={`hero-install__tab${selected === item.id ? " is-active" : ""}`}
                    onClick={() => {
                      setSelected(item.id);
                      setCopied(false);
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <div className="hero-install__row">
                <code className="hero-install__cmd">
                  <span className="hero-install__prompt">$</span>
                  {current.cmd}
                </code>
                <button
                  type="button"
                  id="hero-copy-cmd"
                  className={`hero-install__copy${copied ? " is-copied" : ""}`}
                  onClick={handleCopy}
                  aria-label="复制安装命令"
                >
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copied ? "已复制" : "复制"}</span>
                </button>
              </div>
            </div>

            <div className="hero__ctas">
              <a href="#engineless" className="btn btn--primary">
                <span>体验零引擎模拟</span>
              </a>
              <a href="#benchmarks" className="btn btn--secondary">
                <span>查看实测基准数据</span>
              </a>
            </div>

            <div className="hero__meta-note">
              <span className="hero__meta-item">
                <Zap size={14} /> 本站正由 React 19.3 + oj 0.5.20 构建
              </span>
              <span className="hero__meta-item">
                <Layers size={14} /> 内嵌 OXC / Rolldown / tsrs
              </span>
              <span className="hero__meta-item">
                <ShieldCheck size={14} /> MIT 开源协议
              </span>
            </div>
          </div>

          <div className="hero-visual">
            <figure className="hero-art-frame">
              <div className="hero-art-stage">
                <img
                  src="/oj-spill.png"
                  alt="OJ 官方插画：倾倒的橙汁盒正倾泻出鲜亮橙汁"
                  className="hero-art-img"
                  width={947}
                  height={623}
                  loading="eager"
                />
              </div>
              <figcaption className="hero-art-bar">
                <span>OXC · LightningCSS · Rolldown · tsrs</span>
                <span className="hero-art-bar__tag">Rust Native</span>
              </figcaption>
            </figure>

            <div className="telemetry-strip" aria-label="零引擎热启动实测指标">
              <div className="telemetry-cell">
                <div className="telemetry-cell__val telemetry-cell__val--accent">
                  39<span className="telemetry-cell__unit">ms</span>
                </div>
                <div className="telemetry-cell__label">
                  首屏 <code className="inline-code">/</code> 响应耗时
                </div>
              </div>
              <div className="telemetry-cell">
                <div className="telemetry-cell__val">
                  42<span className="telemetry-cell__unit">MB</span>
                </div>
                <div className="telemetry-cell__label">热启动进程 RSS 内存</div>
              </div>
              <div className="telemetry-cell">
                <div className="telemetry-cell__val">
                  0<span className="telemetry-cell__unit">个</span>
                </div>
                <div className="telemetry-cell__label">常驻 V8 引擎线程</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
