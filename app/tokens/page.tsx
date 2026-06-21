import { Reveals } from "@/components/util/Reveals";

const SURFACES = [
  ["bg/base", "--bg-base", "app · ink"],
  ["bg/raised", "--bg-raised", "cards"],
  ["bg/overlay", "--bg-overlay", "modals"],
  ["bg/inset", "--bg-inset", "inputs"],
  ["bg/terminal", "--bg-terminal", "console"],
];

const ACCENTS = [
  ["accent/primary", "--accent-primary", "cyan-green — actions, running"],
  ["accent/info", "--accent-info", "cyan — links, focus"],
  ["accent/warn", "--accent-warn", "amber — warnings"],
  ["accent/danger", "--accent-danger", "red — exploit, exit≠0"],
  ["accent/mentor", "--accent-mentor", "violet — AI mentor"],
  ["accent/defense", "--accent-defense", "teal — Blue Team only"],
];

const LANGS = [
  ["bash", "--lang-bash", "$"],
  ["go", "--lang-go", "go"],
  ["python", "--lang-python", "py"],
  ["python·py2.5", "--lang-python-accent", "py"],
  ["csharp", "--lang-csharp", "C#"],
  ["graphql", "--lang-graphql", "{}"],
];

const TYPE = [
  ["display", "3rem", 700, "Don’t read about hacking."],
  ["h1", "2.25rem", 600, "Author a Nuclei template"],
  ["h2", "1.75rem", 600, "Gaining a web shell"],
  ["body", "1rem", 400, "Drive an uploaded web shell with curl and parse the id output."],
  ["caption", "0.8125rem", 500, "BHBash · Ch.5 Fuzzing"],
] as const;

const DURATIONS = [
  ["--dur-instant", "80ms"],
  ["--dur-fast", "140ms · hover/press"],
  ["--dur-base", "220ms · panels"],
  ["--dur-slow", "360ms · reveals"],
  ["--dur-ambient", "8s · loops"],
];

const SPACING: [string, number][] = [
  ["1", 4],
  ["2", 8],
  ["3", 12],
  ["4", 16],
  ["6", 24],
  ["8", 32],
  ["12", 48],
  ["16", 64],
];

const RADII: [string, number, string][] = [
  ["xs", 4, "chips"],
  ["sm", 6, "buttons"],
  ["md", 10, "cards"],
  ["lg", 14, "panels"],
  ["xl", 20, "hero"],
  ["full", 9999, "pills"],
];

const ELEV = [
  ["e2", "var(--e2)", "card"],
  ["e3", "var(--e3)", "overlay"],
  ["e4", "var(--e4)", "modal"],
];

export default function TokensPage() {
  return (
    <main className="max-w-[1180px] mx-auto px-6 py-12 space-y-14">
      <Reveals />

      <section className="reveal">
        <div className="text-[12px] mono tracking-[0.14em] uppercase" style={{ color: "var(--accent-info-dim)" }}>
          RangeForge · Foundations
        </div>
        <h1 className="mt-3 text-[clamp(2rem,5vw,3rem)] font-bold tracking-tight leading-[1.04]">
          Design Tokens <span style={{ color: "var(--accent-primary)" }}>·</span> <span className="grad-text">Cyber-Noir</span>
        </h1>
        <p className="mt-4 max-w-[68ch] text-[16px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          Every value is a CSS custom property in <span className="mono" style={{ color: "var(--accent-primary-dim)" }}>app/globals.css</span> and mapped into{" "}
          <span className="mono">tailwind.config.ts</span>. Toggle the theme (top-right) to verify light parity.
        </p>
      </section>

      {/* surfaces */}
      <section className="reveal">
        <div className="sec-label mb-3">Surfaces</div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {SURFACES.map(([n, v, d]) => (
            <div key={n} className="rounded-lg overflow-hidden swatch" style={{ border: "1px solid var(--border-subtle)" }}>
              <div className="h-20" style={{ background: `var(${v})` }} />
              <div className="p-3" style={{ background: "var(--bg-raised)" }}>
                <div className="mono text-[12px]">{n}</div>
                <div className="text-[11px] mt-1" style={{ color: "var(--text-muted)" }}>
                  {d}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* accents */}
      <section className="reveal">
        <div className="sec-label mb-3">Semantic accents</div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {ACCENTS.map(([n, v, d]) => (
            <div key={n} className="rounded-lg overflow-hidden swatch" style={{ border: "1px solid var(--border-subtle)" }}>
              <div className="h-16" style={{ background: `var(${v})` }} />
              <div className="p-3" style={{ background: "var(--bg-raised)" }}>
                <div className="mono text-[12px]">{n}</div>
                <div className="text-[11px] mt-1 leading-snug" style={{ color: "var(--text-muted)" }}>
                  {d}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* langs */}
      <section className="reveal">
        <div className="sec-label mb-3">Language identity hues — tags / edges only, always with a mono glyph</div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {LANGS.map(([n, v, g]) => (
            <div
              key={n}
              className="rounded-lg p-4 flex items-center gap-3"
              style={{ background: "var(--bg-raised)", border: "1px solid var(--border-subtle)", borderLeft: `3px solid var(${v})` }}
            >
              <span
                className="mono text-[13px] font-semibold w-7 h-7 grid place-items-center rounded"
                style={{ color: `var(${v})`, background: `color-mix(in srgb,var(${v}) 14%,transparent)` }}
              >
                {g}
              </span>
              <div>
                <div className="mono text-[12px]">{n}</div>
                <div className="mono text-[11px]" style={{ color: "var(--text-muted)" }}>
                  {v.replace("--lang-", "lang/")}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* type + motion */}
      <section className="reveal grid lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <div className="sec-label mb-4">Typography — Inter + JetBrains Mono</div>
          <div className="space-y-3">
            {TYPE.map(([n, sz, w, sample]) => (
              <div key={n} className="flex items-baseline gap-4 border-b pb-3" style={{ borderColor: "var(--border-subtle)" }}>
                <span className="mono text-[11px] w-16 shrink-0" style={{ color: "var(--text-muted)" }}>
                  {n}
                </span>
                <span className="truncate" style={{ fontSize: sz, fontWeight: w, lineHeight: 1.1, letterSpacing: "-0.01em" }}>
                  {sample}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="card p-6">
          <div className="sec-label mb-4">Motion durations</div>
          <ul className="space-y-2 text-[13px] mono" style={{ color: "var(--text-secondary)" }}>
            {DURATIONS.map(([n, d]) => (
              <li key={n}>
                {n} <span style={{ color: "var(--text-muted)" }}>{d}</span>
              </li>
            ))}
          </ul>
          <div className="sec-label mt-5 mb-2">Easings</div>
          <ul className="space-y-1.5 text-[13px] mono" style={{ color: "var(--text-secondary)" }}>
            <li>
              --ease-out <span style={{ color: "var(--text-muted)" }}>(.2,.8,.2,1)</span>
            </li>
            <li>
              --ease-emph <span style={{ color: "var(--text-muted)" }}>(.16,1,.3,1) · reveals</span>
            </li>
          </ul>
        </div>
      </section>

      {/* spacing + radii + elevation */}
      <section className="reveal grid lg:grid-cols-3 gap-6">
        <div className="card p-6">
          <div className="sec-label mb-4">Spacing · 4px base</div>
          <div className="space-y-2.5">
            {SPACING.map(([n, px]) => (
              <div key={n} className="flex items-center gap-4">
                <span className="mono text-[12px] w-8" style={{ color: "var(--text-muted)" }}>
                  {n}
                </span>
                <span className="mono text-[11px] w-12" style={{ color: "var(--text-muted)" }}>
                  {px}px
                </span>
                <span className="h-4 rounded-sm" style={{ width: `${px}px`, background: "var(--accent-info-dim)" }} />
              </div>
            ))}
          </div>
        </div>
        <div className="card p-6">
          <div className="sec-label mb-4">Radii</div>
          <div className="grid grid-cols-3 gap-3">
            {RADII.map(([n, px, d]) => (
              <div key={n} className="text-center">
                <div
                  className="h-12 mb-2"
                  style={{ background: "color-mix(in srgb,var(--accent-info) 14%,var(--bg-raised))", border: "1.5px solid var(--accent-info-dim)", borderRadius: `${px}px` }}
                />
                <div className="mono text-[12px]">{n}</div>
                <div className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                  {d}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="card p-6">
          <div className="sec-label mb-4">Elevation</div>
          <div className="space-y-4">
            {ELEV.map(([n, v, d]) => (
              <div key={n} className="rounded-lg p-4" style={{ background: "var(--bg-raised)", boxShadow: v, border: "1px solid var(--border-subtle)" }}>
                <div className="mono text-[12px]">{n}</div>
                <div className="text-[11px] mt-1" style={{ color: "var(--text-muted)" }}>
                  {d}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
