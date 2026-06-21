import type { CalloutKind } from "@/lib/content/types";

const META: Record<CalloutKind, { label: string; color: string; textColor: string; glyph: string }> = {
  note: { label: "Note", color: "var(--accent-info)", textColor: "var(--accent-info-dim)", glyph: "ⓘ" },
  defense: { label: "Defense", color: "var(--accent-defense)", textColor: "var(--accent-defense-dim)", glyph: "🛡" },
  warn: { label: "Warn", color: "var(--accent-warn)", textColor: "var(--accent-warn-dim)", glyph: "▲" },
  danger: { label: "Danger", color: "var(--accent-danger)", textColor: "var(--accent-danger)", glyph: "▲" },
};

/** Note · Defense · Warn · Danger callout. `html` allows inline markup. */
export function Callout({ kind, html }: { kind: CalloutKind; html: string }) {
  const m = META[kind];
  const danger = kind === "danger";
  return (
    <div
      className="rounded-lg p-4 flex gap-3"
      style={{
        background: `color-mix(in srgb,${m.color} ${danger ? "9" : "7"}%,var(--bg-raised))`,
        border: `1px solid color-mix(in srgb,${m.color} ${danger ? "45" : "30"}%,transparent)`,
        borderLeft: `3px solid ${m.color}`,
      }}
    >
      <span className="text-[15px] leading-none mt-0.5" style={{ color: m.color }}>
        {m.glyph}
      </span>
      <div>
        <div
          className="text-[12px] mono uppercase tracking-[0.1em] mb-1 font-semibold"
          style={{ color: m.textColor }}
        >
          {m.label}
        </div>
        <p
          className="text-[13px] leading-relaxed"
          style={{ color: "var(--text-secondary)" }}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
    </div>
  );
}
