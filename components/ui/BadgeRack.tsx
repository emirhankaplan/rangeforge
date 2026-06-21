"use client";

import { useState } from "react";
import type { Badge, Language } from "@/lib/content/types";

const LANG_VAR: Record<Language, string> = {
  bash: "--lang-bash",
  go: "--lang-go",
  python: "--lang-python",
  csharp: "--lang-csharp",
  graphql: "--lang-graphql",
  cross: "--accent-defense",
};

function earnBurst(x: number, y: number) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let i = 0; i < 16; i++) {
    const p = document.createElement("span");
    const ang = (Math.PI * 2 * i) / 16;
    const dist = 26 + Math.random() * 36;
    p.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:5px;height:5px;border-radius:50%;pointer-events:none;z-index:90;background:var(--accent-primary);box-shadow:0 0 8px var(--accent-primary);transition:transform .7s var(--ease-out),opacity .7s;`;
    document.body.appendChild(p);
    requestAnimationFrame(() => {
      p.style.transform = `translate(${Math.cos(ang) * dist}px,${Math.sin(ang) * dist}px) scale(0)`;
      p.style.opacity = "0";
    });
    setTimeout(() => p.remove(), 720);
  }
}

export function BadgeRack({ badges }: { badges: Badge[] }) {
  const [earned, setEarned] = useState<Record<string, boolean>>(
    Object.fromEntries(badges.map((b) => [b.id, b.earned])),
  );

  return (
    <>
      {badges.map((b) => {
        const isEarned = earned[b.id];
        return (
          <button
            key={b.id}
            className="text-center focusring rounded-lg"
            style={{ width: "92px" }}
            title={b.criterion}
            onClick={(e) => {
              if (isEarned) return;
              const r = e.currentTarget.getBoundingClientRect();
              earnBurst(r.left + r.width / 2, r.top + 36);
              setEarned((s) => ({ ...s, [b.id]: true }));
            }}
          >
            <div
              className={`mx-auto mb-2 grid place-items-center ${isEarned ? "breathe" : ""}`}
              style={{
                width: "64px",
                height: "72px",
                clipPath: "polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)",
                background: isEarned
                  ? `color-mix(in srgb,var(${LANG_VAR[b.language]}) 22%,var(--bg-inset))`
                  : "var(--bg-inset)",
                transition: "background .4s",
              }}
            >
              <span
                className="text-[20px]"
                style={{
                  color: isEarned ? `var(${LANG_VAR[b.language]})` : "var(--text-muted)",
                  filter: isEarned ? "none" : "grayscale(1)",
                }}
              >
                {isEarned ? "◈" : "🔒"}
              </span>
            </div>
            <div
              className="mono text-[11px] leading-tight"
              style={{ color: isEarned ? "var(--text-primary)" : "var(--text-muted)" }}
            >
              {b.label}
            </div>
            <div className="text-[10px]" style={{ color: isEarned ? "var(--accent-primary-dim)" : "var(--text-muted)" }}>
              {isEarned ? "earned" : "locked"}
            </div>
          </button>
        );
      })}
    </>
  );
}
