"use client";

import { useRef, useState } from "react";

/**
 * Egress-denied block — a *real* blocking interaction: red flash + shake +
 * DENIED stamp when an out-of-scope target is attempted. This is the visible
 * face of the infrastructure-enforced default-deny egress (PROJECT_PROMPT §8.4, §12.1).
 */
export function EgressPanel() {
  const panelRef = useRef<HTMLDivElement>(null);
  const stampRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState("real blocking interaction — flash + shake + stamp");

  function replay() {
    const p = panelRef.current;
    const stamp = stampRef.current;
    if (!p || !stamp) return;
    setStatus("denial replayed · nmap example.com blocked — target outside lab scope");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    stamp.style.opacity = "0";
    stamp.style.transform = "translateY(-50%) rotate(-12deg) scale(.5)";
    p.style.transition = "box-shadow 0ms";
    p.style.boxShadow = "0 0 0 2px var(--accent-danger),var(--e2)";
    p.classList.add("shake");
    setTimeout(() => {
      stamp.style.transition = "all .3s var(--ease-emph)";
      stamp.style.opacity = ".92";
      stamp.style.transform = "translateY(-50%) rotate(-12deg) scale(1)";
    }, 120);
    setTimeout(() => {
      p.style.transition = "box-shadow .4s";
      p.style.boxShadow = "var(--e2)";
      p.classList.remove("shake");
    }, 480);
  }

  return (
    <div
      ref={panelRef}
      className="rounded-md overflow-hidden"
      style={{
        border: "1px solid color-mix(in srgb,var(--accent-danger) 35%,var(--border-subtle))",
        boxShadow: "var(--e2)",
      }}
    >
      <div
        className="flex items-center gap-2 px-3 h-9"
        style={{ background: "var(--bg-inset)", borderBottom: "1px solid var(--border-subtle)" }}
      >
        <span className="mono text-[12px]" style={{ color: "var(--text-secondary)" }}>
          kali — out-of-scope target
        </span>
        <span
          className="ml-auto mono text-[11px] flex items-center gap-1.5 px-2 h-6 rounded"
          style={{
            background: "color-mix(in srgb,var(--accent-danger) 16%,transparent)",
            color: "var(--accent-danger)",
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--accent-danger)" }} />
          egress denied
        </span>
      </div>
      <div className="relative p-4 mono text-[12.5px] leading-[1.7]" style={{ background: "var(--bg-terminal)" }}>
        <div>
          <span style={{ color: "var(--accent-primary-dim)" }}>kali@rangeforge</span>
          <span style={{ color: "var(--text-muted)" }}>:</span>
          <span style={{ color: "var(--accent-info-dim)" }}>~</span>
          <span style={{ color: "var(--text-muted)" }}>$</span> nmap -sV example.com
        </div>
        <div style={{ color: "var(--accent-danger)" }}>
          egress denied{" "}
          <span style={{ color: "var(--text-muted)" }}>· target outside lab scope (172.16.10.0/24, 10.1.0.0/24)</span>
        </div>
        <div style={{ color: "var(--text-secondary)" }}>
          why: labs are default-deny egress, per-tenant, ephemeral.
        </div>
        <div>
          <span style={{ color: "var(--accent-info-dim)", textDecoration: "underline" }}>
            authorized-scope guidance ▸
          </span>
        </div>
        <div
          ref={stampRef}
          className="absolute mono font-bold"
          style={{
            right: "16px",
            top: "50%",
            transform: "translateY(-50%) rotate(-12deg)",
            fontSize: "30px",
            letterSpacing: "2px",
            color: "var(--accent-danger)",
            border: "3px solid var(--accent-danger)",
            padding: "2px 12px",
            borderRadius: "6px",
            opacity: 0.92,
            textShadow: "0 0 12px rgba(255,92,108,.5)",
            boxShadow: "0 0 18px -4px rgba(255,92,108,.5)",
          }}
        >
          DENIED
        </div>
      </div>
      <div
        className="px-3 py-2 flex items-center gap-2"
        style={{ background: "var(--bg-inset)", borderTop: "1px solid var(--border-subtle)" }}
      >
        <button
          onClick={replay}
          className="mono text-[11px] px-2 h-6 rounded focusring"
          style={{
            background: "var(--bg-overlay)",
            color: "var(--text-secondary)",
            border: "1px solid var(--border-default)",
          }}
        >
          ▶ replay denial
        </button>
        <span className="mono text-[10.5px]" style={{ color: "var(--text-muted)" }} role="status" aria-live="polite">
          {status}
        </span>
      </div>
    </div>
  );
}
