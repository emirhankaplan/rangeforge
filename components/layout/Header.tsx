"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const NAV = [
  { href: "/", label: "Dashboard" },
  { href: "/learn/a5-nuclei", label: "Lesson + Lab" },
  { href: "/components", label: "Components" },
  { href: "/tokens", label: "Tokens" },
];

function isActive(href: string, pathname: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href.split("/").slice(0, 2).join("/"));
}

export function Header() {
  const pathname = usePathname();
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const saved = (localStorage.getItem("rf-theme") as "dark" | "light") || "dark";
    setTheme(saved);
  }, []);

  // close the mobile menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("rf-theme", next);
    } catch {
      /* ignore */
    }
  }

  return (
    <header
      className="sticky top-0 z-30"
      style={{
        background: "color-mix(in srgb,var(--bg-base) 80%,transparent)",
        backdropFilter: "blur(10px)",
        borderBottom: "1px solid var(--border-subtle)",
      }}
    >
      <div className="max-w-[1180px] mx-auto px-6 h-14 flex items-center gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <span className="mono text-[15px] font-bold breathe" style={{ color: "var(--accent-primary)" }}>
            ◆
          </span>
          <span className="mono text-[15px] font-semibold tracking-tight">RangeForge</span>
        </Link>

        {/* active-lab indicator */}
        <span
          className="text-[11px] px-2 py-0.5 rounded-full mono hidden sm:inline-flex items-center gap-1.5"
          style={{ background: "var(--bg-inset)", color: "var(--text-muted)", border: "1px solid var(--border-subtle)" }}
        >
          <span className="w-1.5 h-1.5 rounded-full pulse" style={{ background: "var(--accent-primary)" }} />
          ACME · no egress
        </span>

        <nav className="ml-auto hidden md:flex items-center gap-5 text-[13px]">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="transition-colors"
              style={{ color: isActive(n.href, pathname) ? "var(--text-primary)" : "var(--text-muted)" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <button
          onClick={toggleTheme}
          className="btn btn-secondary focusring h-8 mono text-[12px] ml-auto md:ml-0"
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
        >
          <span
            className="w-2 h-2 rounded-full"
            style={{ background: theme === "dark" ? "var(--accent-info)" : "var(--accent-warn)" }}
          />
          <span>{theme}</span>
        </button>

        {/* mobile menu toggle */}
        <button
          onClick={() => setMenuOpen((o) => !o)}
          className="btn btn-secondary focusring h-8 w-9 justify-center md:hidden"
          style={{ padding: 0 }}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* mobile nav drawer */}
      {menuOpen && (
        <nav
          id="mobile-nav"
          className="md:hidden px-6 pb-3 pt-1 flex flex-col gap-1"
          style={{ borderTop: "1px solid var(--border-subtle)", background: "var(--bg-base)" }}
        >
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="py-2 px-2 rounded-md text-[14px]"
              style={{
                color: isActive(n.href, pathname) ? "var(--text-primary)" : "var(--text-secondary)",
                background: isActive(n.href, pathname) ? "var(--bg-inset)" : "transparent",
              }}
            >
              {n.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
