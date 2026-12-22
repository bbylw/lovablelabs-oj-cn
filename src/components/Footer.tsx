import { LovableHeart, OjLogoMark } from "@/components/OjBrand";

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__brand">
            <a href="#top" className="brand-link" aria-label="返回顶部">
              <OjLogoMark size={26} />
              <span className="brand-wordmark">oj</span>
            </a>
            <p className="footer__brand-desc">
              基于 Rust 原生内核的实验性下一代前端构建工具。专为低内存与极速冷启动打造，零源码改动运行真实生产级 React 应用。
            </p>
            <div className="footer__love">
              <LovableHeart size={15} />
              <span>由 Raphael Amorim 创建 · 现由 Lovable 维护</span>
            </div>
          </div>

          <div className="footer__col">
            <div className="footer__col-title">页面导览</div>
            <ul className="footer__links">
              <li>
                <a href="#engineless">零引擎模拟器</a>
              </li>
              <li>
                <a href="#benchmarks">性能基准实验室</a>
              </li>
              <li>
                <a href="#architecture">Rust 内核架构</a>
              </li>
              <li>
                <a href="#workflows">AI 与全栈工作流</a>
              </li>
              <li>
                <a href="#quickstart">安装与常见问题</a>
              </li>
            </ul>
          </div>

          <div className="footer__col">
            <div className="footer__col-title">官方资源</div>
            <ul className="footer__links">
              <li>
                <a href="https://github.com/lovablelabs/oj" target="_blank" rel="noreferrer">
                  GitHub 仓库
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/lovablelabs/oj/releases/tag/v0.5.20"
                  target="_blank"
                  rel="noreferrer"
                >
                  Release v0.5.20
                </a>
              </li>
              <li>
                <a href="https://lovable.dev/blog/faster-previews-oj" target="_blank" rel="noreferrer">
                  官方工程博客
                </a>
              </li>
              <li>
                <a href="https://rapha.land/introducing-oj/" target="_blank" rel="noreferrer">
                  Introducing OJ
                </a>
              </li>
            </ul>
          </div>

          <div className="footer__col footer__col--wide">
            <div className="footer__col-title">底层生态</div>
            <ul className="footer__links footer__links--wide">
              <li>
                <a href="https://oxc.rs" target="_blank" rel="noreferrer">
                  OXC / oxlint
                </a>
              </li>
              <li>
                <a href="https://rolldown.rs" target="_blank" rel="noreferrer">
                  Rolldown
                </a>
              </li>
              <li>
                <a href="https://github.com/oxc-project/tsrs" target="_blank" rel="noreferrer">
                  tsrs (TS7 Rust)
                </a>
              </li>
              <li>
                <a href="https://lightningcss.dev" target="_blank" rel="noreferrer">
                  LightningCSS
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <span>MIT License · 数据对齐 lovablelabs/oj v0.5.20 官方文档</span>
          <span>React 19.3.1 · oj 0.5.20 · pnpm 12.30 · TypeScript 7.1</span>
        </div>
      </div>
    </footer>
  );
}
