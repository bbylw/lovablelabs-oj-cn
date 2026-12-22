import { useState } from "react";
import { Terminal } from "lucide-react";
import { ARCHITECTURE_MODULES } from "@/data/ojData";
import { RichText } from "@/components/RichText";

export function ArchitectureExplorer() {
  const [activeId, setActiveId] = useState(ARCHITECTURE_MODULES[0].id);

  const active =
    ARCHITECTURE_MODULES.find((item) => item.id === activeId) ?? ARCHITECTURE_MODULES[0];

  return (
    <section id="architecture" className="section section--alt">
      <div className="container">
        <div className="section-header">
          <div className="eyebrow">Rust Native Architecture</div>
          <h2 className="section-title">一条从配置到运行时的原生管线</h2>
          <p className="section-lead">
            OJ 不是在 Node 外壳上贴了一层 Rust 加速补丁，而是把配置解析、JSX 编译、CSS 缓存、Rolldown 打包与 TypeScript 7 类型检查统一编排在同一个二进制进程中。点击任一阶段查看底层 Crate 与工程取舍。
          </p>
        </div>

        <div className="pipeline-strip" role="tablist" aria-label="架构管线阶段">
          {ARCHITECTURE_MODULES.map((mod) => (
            <button
              key={mod.id}
              type="button"
              role="tab"
              aria-selected={activeId === mod.id}
              className={`stage-btn${activeId === mod.id ? " is-active" : ""}`}
              onClick={() => setActiveId(mod.id)}
            >
              <span className="stage-btn__idx">STAGE {mod.step}</span>
              <span className="stage-btn__title">{mod.title}</span>
              <span className="stage-btn__crate">{mod.crate}</span>
            </button>
          ))}
        </div>

        <div className="arch-inspector" role="tabpanel">
          <div>
            <span className="chip chip--accent">
              Stage {active.step} · {active.crate}
            </span>
            <h3 className="arch-inspector__title">{active.title}</h3>
            <p className="arch-inspector__desc">
              <RichText text={active.description} />
            </p>
            <ul className="arch-highlights">
              {active.highlights.map((item, idx) => (
                <li key={idx}>
                  <span className="arch-highlights__dot" aria-hidden="true" />
                  <span>
                    <RichText text={item} />
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="arch-side">
            <div className="arch-spec">
              <div className="arch-spec__label">核心收益</div>
              <div className="arch-spec__value">{active.role}</div>
            </div>

            <div className="arch-spec">
              <div className="arch-spec__label">一句话概括</div>
              <div className="arch-spec__value">{active.summary}</div>
            </div>

            <div className="terminal">
              <div className="terminal__bar">
                <span className="terminal__dots" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
                <span>
                  <Terminal size={12} style={{ display: "inline", verticalAlign: "-2px", marginRight: 5 }} />
                  对应 CLI 命令
                </span>
              </div>
              <div className="terminal__body">
                <div>
                  <span className="term-accent">$ </span>
                  <span>{active.cliHint}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
