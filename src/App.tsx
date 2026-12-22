import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { EnginelessLab } from "@/components/EnginelessLab";
import { BenchmarkLab } from "@/components/BenchmarkLab";
import { ArchitectureExplorer } from "@/components/ArchitectureExplorer";
import { WorkflowShowcase } from "@/components/WorkflowShowcase";
import { QuickstartSection } from "@/components/QuickstartSection";
import { Footer } from "@/components/Footer";

type Theme = "light" | "dark";

function readInitialTheme(): Theme {
  if (typeof document !== "undefined") {
    const attr = document.documentElement.getAttribute("data-theme");
    if (attr === "dark" || attr === "light") return attr;
  }
  return "light";
}

export function App() {
  const [theme, setTheme] = useState<Theme>(readInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("oj-cn-theme", theme);
    } catch {
      // Ignore storage errors in private contexts
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  return (
    <>
      <Navbar theme={theme} onToggleTheme={toggleTheme} />
      <main>
        <HeroSection />
        <EnginelessLab />
        <BenchmarkLab />
        <ArchitectureExplorer />
        <WorkflowShowcase />
        <QuickstartSection />
      </main>
      <Footer />
    </>
  );
}
