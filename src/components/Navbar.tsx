import { useEffect, useState } from "react";
import { Menu, Moon, Sun, X, ArrowUpRight } from "lucide-react";
import { OjLogoMark } from "@/components/OjBrand";

interface NavbarProps {
  theme: "light" | "dark";
  onToggleTheme: () => void;
}

const NAV_ITEMS = [
  { id: "engineless", label: "零引擎" },
  { id: "benchmarks", label: "性能基准" },
  { id: "architecture", label: "内核架构" },
  { id: "workflows", label: "全栈与 AI" },
  { id: "quickstart", label: "快速开始" },
];

export function Navbar({ theme, onToggleTheme }: NavbarProps) {
  const [activeSection, setActiveSection] = useState<string>("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => el !== null
    );

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: [0.1, 0.35, 0.6] }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      <header className="navbar">
        <div className="container navbar__inner">
          <a href="#top" className="brand-link" aria-label="返回 OJ 首页">
            <OjLogoMark size={28} />
            <span className="brand-wordmark">oj</span>
            <span className="brand-ver">v0.5.20</span>
          </a>

          <nav className="nav-links" aria-label="主导航">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`nav-link${activeSection === item.id ? " nav-link--active" : ""}`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              id="theme-toggle-btn"
              className="icon-btn"
              onClick={onToggleTheme}
              aria-label={theme === "light" ? "切换至暗夜编译主题" : "切换至晨间鲜榨主题"}
              title={theme === "light" ? "暗夜编译" : "晨间鲜榨"}
            >
              {theme === "light" ? <Moon size={17} /> : <Sun size={17} />}
            </button>

            <a
              href="https://github.com/lovablelabs/oj"
              target="_blank"
              rel="noreferrer"
              className="nav-gh"
            >
              <span>GitHub</span>
              <ArrowUpRight size={14} />
            </a>

            <button
              type="button"
              id="mobile-menu-btn"
              className="icon-btn nav-menu-btn"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? "关闭导航菜单" : "打开导航菜单"}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </header>

      <div className={`mobile-drawer${menuOpen ? " is-open" : ""}`} aria-hidden={!menuOpen}>
        {NAV_ITEMS.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className="mobile-drawer__link"
            onClick={() => setMenuOpen(false)}
          >
            {item.label}
          </a>
        ))}
        <div className="mobile-drawer__actions">
          <a
            href="https://github.com/lovablelabs/oj"
            target="_blank"
            rel="noreferrer"
            className="btn btn--primary"
            onClick={() => setMenuOpen(false)}
          >
            <span>访问 GitHub 仓库</span>
            <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
    </>
  );
}
