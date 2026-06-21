import Link from "next/link";
import { Reveals } from "@/components/util/Reveals";
import { StatStrip } from "@/components/dashboard/StatStrip";
import { SkillTree } from "@/components/skilltree/SkillTree";
import { CtfCard } from "@/components/ui/CtfCard";
import { LangTag } from "@/components/ui/Chips";
import {
  books,
  coverageFor,
  ctfChallenges,
  learnerStats,
  paths,
  srsCards,
} from "@/lib/content";
import type { LearningPath } from "@/lib/content/types";

export default function Dashboard() {
  const stats = learnerStats();
  return (
    <main className="max-w-[1180px] mx-auto px-6 py-12 space-y-14">
      <Reveals />

      {/* hero */}
      <section className="reveal" style={{ position: "relative" }}>
        <div className="text-[12px] mono tracking-[0.14em] uppercase" style={{ color: "var(--accent-info-dim)" }}>
          Learn-by-doing · five books · network-isolated labs
        </div>
        <h1 className="mt-3 text-[clamp(2rem,5vw,3.2rem)] font-bold tracking-tight leading-[1.05]">
          Don&apos;t read about hacking. <span className="grad-text">Forge it.</span>
        </h1>
        <p className="mt-4 max-w-[68ch] text-[16.5px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          RangeForge turns every chapter, command, and code listing from Black Hat Bash, Go, GraphQL, Gray Hat C# and
          Python into an interactive lesson backed by a runnable, default-deny lab. You write the one-liners, fire the
          exploits at fabricated targets, then build the detection that catches you.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/learn/a5-nuclei" className="btn btn-primary focusring">
            ▶ Resume — Author a Nuclei template
          </Link>
          <Link href="/components" className="btn btn-secondary focusring">
            Component library
          </Link>
        </div>
      </section>

      {/* instrument readout */}
      <section className="reveal">
        <StatStrip
          stats={[
            { label: "XP earned", value: stats.xp, color: "var(--accent-primary)" },
            { label: `atoms captured / ${stats.atomsTotal}`, value: stats.atomsCaptured, color: "var(--accent-info)" },
            { label: "badges earned", value: stats.badgesEarned, color: "var(--accent-mentor)" },
            { label: "SRS reviews due", value: stats.srsDue, color: "var(--accent-warn)" },
          ]}
        />
      </section>

      {/* paths */}
      <section className="reveal">
        <div className="flex items-baseline gap-3 mb-4">
          <h2 className="text-[20px] font-semibold tracking-tight">Learning paths</h2>
          <span className="mono text-[12px]" style={{ color: "var(--text-muted)" }}>
            7 paths · one cross-language DAG
          </span>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {paths.map((p) => (
            <PathCard key={p.id} path={p} />
          ))}
        </div>
      </section>

      {/* skill tree */}
      <section className="reveal">
        <div className="flex items-baseline gap-3 mb-4">
          <h2 className="text-[20px] font-semibold tracking-tight">Skill tree</h2>
          <span className="mono text-[12px]" style={{ color: "var(--text-muted)" }}>
            roots → leaves · convergence partial-credit
          </span>
        </div>
        <SkillTree />
      </section>

      {/* CTF */}
      <section className="reveal">
        <div className="flex items-baseline gap-3 mb-4">
          <h2 className="text-[20px] font-semibold tracking-tight">CTF challenges</h2>
          <span className="mono text-[12px]" style={{ color: "var(--text-muted)" }}>
            flag-graded · first-blood bonuses
          </span>
        </div>
        <div className="grid lg:grid-cols-3 gap-4">
          {ctfChallenges.map((c) => (
            <CtfCard key={c.id} challenge={c} />
          ))}
        </div>
      </section>

      {/* coverage + SRS */}
      <section className="reveal grid lg:grid-cols-2 gap-4">
        <div className="card p-5">
          <div className="sec-label mb-3">Coverage matrix — the Definition-of-Done gate (§3.3)</div>
          <div className="space-y-2.5">
            {books.map((b) => {
              const cov = coverageFor(b.slug);
              const pct = Math.round((cov.chaptersCovered / cov.chaptersTotal) * 100);
              return (
                <div key={b.slug} className="flex items-center gap-3">
                  <span className="w-[150px] shrink-0 text-[12.5px] truncate">{b.title}</span>
                  <div className="flex-1 h-2.5 rounded-full overflow-hidden" style={{ background: "var(--bg-inset)" }}>
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${pct}%`, background: `var(--lang-${b.language === "cross" ? "bash" : b.language})` }}
                    />
                  </div>
                  <span className="mono text-[11px] w-[92px] text-right" style={{ color: "var(--text-muted)" }}>
                    {cov.chaptersCovered}/{cov.chaptersTotal} ch · {cov.atoms} atoms
                  </span>
                </div>
              );
            })}
          </div>
          <p className="text-[11.5px] mt-3" style={{ color: "var(--text-muted)" }}>
            Bash Ch.1–6 is the MVP slice (§13.1). The pipeline is built for seven books — the count is data, not code.
          </p>
        </div>

        <div className="card p-5">
          <div className="sec-label mb-3">FSRS review queue — due now</div>
          <div className="space-y-2">
            {srsCards.map((c) => (
              <div
                key={c.atomId}
                className="flex items-center gap-3 rounded-md px-3 py-2"
                style={{ background: "var(--bg-inset)" }}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ background: c.dueInDays === 0 ? "var(--accent-warn)" : "var(--text-muted)" }}
                />
                <span className="mono text-[12px] flex-1 truncate">{c.atomId}</span>
                <span className="mono text-[10.5px]" style={{ color: "var(--text-muted)" }}>
                  S {c.stability.toFixed(1)} · D {c.difficulty.toFixed(1)} ·{" "}
                  {c.dueInDays === 0 ? "due" : `+${c.dueInDays}d`}
                </span>
              </div>
            ))}
          </div>
          <p className="text-[11.5px] mt-3" style={{ color: "var(--text-muted)" }}>
            FSRS state (stability/difficulty), not SM-2 (§5.4). Failing a review drives stability down and re-surfaces
            the atom sooner.
          </p>
        </div>
      </section>

      <Footer />
    </main>
  );
}

function PathCard({ path }: { path: LearningPath }) {
  const pct = Math.round((path.completedModules / path.moduleCount) * 100);
  const locked = path.belt === "locked";
  return (
    <Link
      href={`/paths/${path.code}`}
      className="card p-5 block focusring transition-transform hover:-translate-y-0.5"
      style={{ opacity: locked ? 0.78 : 1 }}
    >
      <div className="flex items-center gap-2 mb-2">
        <span
          className="mono text-[11px] w-6 h-6 grid place-items-center rounded"
          style={{ background: "var(--bg-inset)", color: "var(--text-secondary)" }}
        >
          {path.code}
        </span>
        {path.language !== "cross" ? (
          <LangTag language={path.language} />
        ) : (
          <span
            className="mono text-[11px] px-2 py-1 rounded"
            style={{ background: "color-mix(in srgb,var(--accent-defense) 13%,transparent)", color: "var(--accent-defense-dim)" }}
          >
            cross
          </span>
        )}
        <span className="ml-auto mono text-[11px]" style={{ color: "var(--text-muted)" }}>
          {path.belt}
        </span>
      </div>
      <h3 className="text-[15.5px] font-semibold tracking-tight">{path.title}</h3>
      <p className="text-[12.5px] mt-1 mb-3" style={{ color: "var(--text-secondary)" }}>
        {path.blurb}
      </p>
      <div className="h-2 rounded-full overflow-hidden" style={{ background: "var(--bg-inset)" }}>
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: "var(--accent-primary)" }} />
      </div>
      <div className="flex justify-between mt-1.5 mono text-[11px]" style={{ color: "var(--text-muted)" }}>
        <span>
          {path.completedModules}/{path.moduleCount} modules
        </span>
        <span>{pct}%</span>
      </div>
    </Link>
  );
}

function Footer() {
  return (
    <footer className="border-t" style={{ borderColor: "var(--border-subtle)" }}>
      <div className="py-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] mono" style={{ color: "var(--text-muted)" }}>
        <span style={{ color: "var(--accent-primary-dim)" }}>◆ RangeForge</span>
        <span>cyber-noir v2</span>
        <span>·</span>
        <span>mentor pinned: claude-opus-4-8</span>
        <span>·</span>
        <span>no egress</span>
      </div>
    </footer>
  );
}
