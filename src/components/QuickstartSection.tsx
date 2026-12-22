import { useState } from "react";
import { Check, ChevronDown, Copy } from "lucide-react";
import {
  CLI_COMMANDS,
  FAQ_ITEMS,
  INSTALL_METHODS,
  SUPPORTED_TARGETS,
} from "@/data/ojData";
import { RichText } from "@/components/RichText";

export function QuickstartSection() {
  const [installId, setInstallId] = useState(INSTALL_METHODS[0].id);
  const [copied, setCopied] = useState(false);
  const [copiedCli, setCopiedCli] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const method =
    INSTALL_METHODS.find((item) => item.id === installId) ?? INSTALL_METHODS[0];

  const writeClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
  };

  const handleCopy = async () => {
    await writeClipboard(method.command);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleCopyCli = async (cmd: string) => {
    await writeClipboard(cmd);
    setCopiedCli(cmd);
    window.setTimeout(() => setCopiedCli((curr) => (curr === cmd ? null : curr)), 1600);
  };

  return (
    <section id="quickstart" className="section section--alt">
      <div className="container">
        <div className="section-header">
          <div className="eyebrow">Quickstart & Migration</div>
          <h2 className="section-title">一条命令安装，零改动迁移</h2>
          <p className="section-lead">
            无需更换依赖，无需重写配置文件。安装 <code className="inline-code">oj</code> 二进制后，即可在任意 React + Vite 项目根目录运行 <code className="inline-code">oj dev</code>。
          </p>
        </div>

        <div className="quickstart-grid">
          <div className="qs-card">
            <h3 className="qs-card__title">安装 OJ CLI (v0.5.20)</h3>
            <p className="qs-card__desc">{method.note}</p>

            <div className="install-tabs" role="tablist" aria-label="安装方式">
              {INSTALL_METHODS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={installId === item.id}
                  className={`install-tab${installId === item.id ? " is-active" : ""}`}
                  onClick={() => {
                    setInstallId(item.id);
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
                {method.command}
              </code>
              <button
                type="button"
                id="qs-copy-cmd"
                className={`hero-install__copy${copied ? " is-copied" : ""}`}
                onClick={handleCopy}
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                <span>{copied ? "已复制" : "复制"}</span>
              </button>
            </div>

            <div className="targets-grid" aria-label="支持的目标平台">
              {SUPPORTED_TARGETS.map((target, idx) => (
                <div key={idx} className="target-box">
                  <strong>{target.os}</strong>
                  <span>{target.arch}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="qs-card">
            <h3 className="qs-card__title">从 Vite 平滑迁移</h3>
            <p className="qs-card__desc">
              直接保留原有 <code className="inline-code">vite.config.ts</code>，或编写极简的 <code className="inline-code">oj.config.ts</code> 享受零引擎冷启动路径。
            </p>

            <div className="terminal">
              <div className="terminal__bar">
                <span className="terminal__dots" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
                <span>oj.config.ts（本站实际配置）</span>
              </div>
              <div className="terminal__body">
                <pre style={{ margin: 0, whiteSpace: "pre-wrap" }}>
                  <span className="term-accent">export default</span> {"{\n"}
                  {"  "}<span className="term-cyan">resolve</span>: {"{\n"}
                  {"    "}<span className="term-cyan">tsconfigPaths</span>: <span className="term-ok">true</span>,{"\n"}
                  {"  },\n"}
                  {"  "}<span className="term-cyan">server</span>: {"{\n"}
                  {"    "}<span className="term-cyan">port</span>: <span className="term-warn">5199</span>,{"\n"}
                  {"  },\n"}
                  {"};"}
                </pre>
              </div>
            </div>

            <div className="qs-links">
              <a
                href="https://github.com/lovablelabs/oj/releases/tag/v0.5.20"
                target="_blank"
                rel="noreferrer"
                className="btn--ghost"
              >
                <span>下载 v0.5.20 发布包</span>
              </a>
              <a
                href="https://lovable.dev/blog/faster-previews-oj"
                target="_blank"
                rel="noreferrer"
                className="btn--ghost"
              >
                <span>阅读官方工程博客</span>
              </a>
            </div>
          </div>
        </div>

        <h3 className="faq-heading faq-heading--compact">常用 CLI 命令速查</h3>
        <div className="cli-grid">
          {CLI_COMMANDS.map((item) => {
            const isRowCopied = copiedCli === item.cmd;
            return (
              <button
                key={item.cmd}
                type="button"
                className={`cli-row${isRowCopied ? " is-copied" : ""}`}
                onClick={() => handleCopyCli(item.cmd)}
                title="点击复制命令"
              >
                <div className="cli-row__top">
                  <code className="cli-row__cmd">{item.cmd}</code>
                  <span className="cli-row__action">
                    {isRowCopied ? <Check size={12} /> : <Copy size={12} />}
                    <span>{isRowCopied ? "已复制" : "复制"}</span>
                  </span>
                </div>
                <span className="cli-row__desc">{item.desc}</span>
              </button>
            );
          })}
        </div>

        <div className="faq-wrap">
          <h3 className="faq-heading">常见问题</h3>
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={idx} className={`faq-item${isOpen ? " is-open" : ""}`}>
                <button
                  type="button"
                  className="faq-trigger"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                >
                  <span className="faq-trigger__main">
                    <span className="faq-index">{String(idx + 1).padStart(2, "0")}</span>
                    <span>
                      <RichText text={item.q} />
                    </span>
                  </span>
                  <ChevronDown size={18} className="faq-icon" />
                </button>
                <div className="faq-panel" aria-hidden={!isOpen}>
                  <div className="faq-panel__inner">
                    <div className="faq-answer">
                      <RichText text={item.a} />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
