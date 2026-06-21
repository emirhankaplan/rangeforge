import type { Language } from "@/lib/content/types";

/* Status pills, language tags (Python dual-hue), and status LEDs.
   Color is always paired with a glyph/label so it reads in grayscale &
   color-blindness (PROJECT_PROMPT tokens — Status LEDs note). */

export function StatusChip({ label, color, glyph }: { label: string; color: string; glyph: string }) {
  return (
    <span
      className="mono text-[12px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full"
      style={{
        background: `color-mix(in srgb,${color} 13%,transparent)`,
        color,
        border: `1px solid color-mix(in srgb,${color} 30%,transparent)`,
      }}
    >
      {glyph} {label}
    </span>
  );
}

export const STATUS_CHIPS: { label: string; color: string; glyph: string }[] = [
  { label: "captured", color: "var(--accent-primary)", glyph: "✓" },
  { label: "in-progress", color: "var(--accent-info)", glyph: "◐" },
  { label: "locked", color: "var(--text-muted)", glyph: "🔒" },
  { label: "ethics gate", color: "var(--accent-warn)", glyph: "⬡" },
  { label: "DoS / danger", color: "var(--accent-danger)", glyph: "▲" },
  { label: "detection", color: "var(--accent-defense)", glyph: "🛡" },
];

const LANG_META: Record<Exclude<Language, "cross">, { label: string; varName: string; glyph: string }> = {
  bash: { label: "Bash", varName: "--lang-bash", glyph: "$" },
  go: { label: "Go", varName: "--lang-go", glyph: "go" },
  python: { label: "Python", varName: "--lang-python", glyph: "py" },
  csharp: { label: "C#", varName: "--lang-csharp", glyph: "C#" },
  graphql: { label: "GraphQL", varName: "--lang-graphql", glyph: "{}" },
};

export function LangTag({ language }: { language: Exclude<Language, "cross"> }) {
  const m = LANG_META[language];
  return (
    <span
      className="mono text-[12px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded"
      style={{
        background: `color-mix(in srgb,var(${m.varName}) 13%,transparent)`,
        color: `var(${m.varName})`,
        border: `1px solid color-mix(in srgb,var(${m.varName}) 30%,transparent)`,
      }}
    >
      {m.glyph} {m.label}
    </span>
  );
}

/** Python 2.5 / ctypes split — gold corner tick (PROJECT_PROMPT §6.3, tokens). */
export function PythonSplitTag() {
  return (
    <span
      className="mono text-[12px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded relative"
      style={{
        background: "color-mix(in srgb,var(--lang-python) 13%,transparent)",
        color: "var(--lang-python)",
        border: "1px solid color-mix(in srgb,var(--lang-python) 30%,transparent)",
      }}
    >
      py <span style={{ color: "var(--text-secondary)" }}>2.5</span>
      <span
        className="absolute top-0 right-0 w-0 h-0"
        style={{
          borderTop: "8px solid var(--lang-python-accent)",
          borderLeft: "8px solid transparent",
          borderTopRightRadius: "4px",
        }}
      />
    </span>
  );
}

export function Led({ label, color, blink = false }: { label: string; color: string; blink?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 mono text-[12.5px]" style={{ color: "var(--text-secondary)" }}>
      <span
        className={`w-2.5 h-2.5 rounded-full ${blink ? "ledblink" : ""}`}
        style={{ background: color, boxShadow: `0 0 8px -1px ${color}` }}
      />
      {label}
    </span>
  );
}
