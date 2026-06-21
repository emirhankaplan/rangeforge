"use client";

import { HINT_LADDER, type HintRung } from "@/lib/mentor";

/** Socratic hint ladder — each rung costs progression points (§8.3). */
export function HintLadder({
  onPick,
  used = [],
  columns = 4,
}: {
  onPick?: (rung: HintRung) => void;
  used?: HintRung[];
  columns?: 2 | 4;
}) {
  return (
    <div className={`grid ${columns === 4 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-2"} gap-2`}>
      {HINT_LADDER.map((h, i) => {
        const isSpoiler = i === 3;
        const isUsed = used.includes(h.rung);
        return (
          <button
            key={h.rung}
            onClick={() => onPick?.(h.rung)}
            className="rounded-md px-2 py-2 text-center focusring transition-transform"
            style={{
              background: isUsed ? "var(--bg-overlay)" : "var(--bg-inset)",
              border: `1px solid ${
                isSpoiler
                  ? "color-mix(in srgb,var(--accent-danger) 35%,var(--border-default))"
                  : "var(--border-default)"
              }`,
              opacity: isUsed ? 0.55 : 1,
            }}
            onMouseOver={(e) => (e.currentTarget.style.transform = "translateY(-1px)")}
            onMouseOut={(e) => (e.currentTarget.style.transform = "none")}
          >
            <div
              className="text-[12px] font-medium"
              style={{ color: isSpoiler ? "var(--accent-danger)" : "var(--text-primary)" }}
            >
              {h.label}
            </div>
            <div className="mono text-[11px]" style={{ color: "var(--text-muted)" }}>
              -{h.cost} xp
            </div>
          </button>
        );
      })}
    </div>
  );
}
