import { Reveals } from "@/components/util/Reveals";
import { Button } from "@/components/ui/Button";
import { Callout } from "@/components/ui/Callout";
import {
  Led,
  LangTag,
  PythonSplitTag,
  StatusChip,
  STATUS_CHIPS,
} from "@/components/ui/Chips";
import { AnimatedTerminal } from "@/components/ui/AnimatedTerminal";
import { EgressPanel } from "@/components/ui/EgressPanel";
import { CtfCard } from "@/components/ui/CtfCard";
import { BadgeRack } from "@/components/ui/BadgeRack";
import { HintLadder } from "@/components/ui/HintLadder";
import { EthicsGate } from "@/components/ui/EthicsGate";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/States";
import { badges, ctfChallenges } from "@/lib/content";

const NUCLEI_OUTPUTS = [
  '<span style="color:var(--text-muted)">[INF] nuclei v3 · rate-limit: 50/s</span>',
  '<span style="color:var(--accent-primary)">[git-finder]</span> <span style="color:var(--accent-info)">172.16.10.11</span> <span style="color:var(--accent-primary)">✓</span>',
  '<span style="color:var(--text-muted)">decoys: p-web-02, p-ftp-01 silent ✓</span>',
];

export default function ComponentsPage() {
  return (
    <main className="max-w-[1180px] mx-auto px-6 py-12 space-y-16">
      <Reveals />

      <div className="reveal">
        <div className="text-[12px] mono tracking-[0.14em] uppercase" style={{ color: "var(--accent-info-dim)" }}>
          RangeForge · Foundations
        </div>
        <h1 className="mt-3 text-[clamp(1.9rem,4vw,2.6rem)] font-bold tracking-tight">Component Library</h1>
        <p className="mt-3 max-w-[70ch] text-[16px]" style={{ color: "var(--text-secondary)" }}>
          Cinematic Cyber-Noir, animated: hover lifts, staggered reveals, a terminal that types → runs → streams →
          stamps its exit code, and the egress-denied block as a real red-flash + shake +{" "}
          <span className="mono" style={{ color: "var(--accent-danger)" }}>
            DENIED
          </span>{" "}
          stamp. All mock ACME-range data — now wired as live React components.
        </p>
      </div>

      {/* BUTTONS */}
      <section className="reveal">
        <div className="sec-label mb-4">Buttons &amp; controls — lift + glow on hover, scale on press</div>
        <div className="card p-6 flex flex-wrap items-center gap-3">
          <Button variant="primary">▶ Run in lab</Button>
          <Button variant="secondary">Copy command</Button>
          <Button variant="ghost">Reveal solution</Button>
          <Button variant="danger">■ Tear down range</Button>
          <Button variant="primary" disabled>
            Affirm &amp; Unlock
          </Button>
          <span className="w-px h-7" style={{ background: "var(--border-subtle)" }} />
          <Button variant="secondary">
            <span className="w-2 h-2 rounded-full pulse" style={{ background: "var(--accent-primary)" }} /> running…
          </Button>
          <kbd
            className="mono text-[12px] px-2 py-1 rounded-md"
            style={{ background: "var(--bg-inset)", border: "1px solid var(--border-default)", color: "var(--text-secondary)" }}
          >
            ⌘K
          </kbd>
        </div>
      </section>

      {/* CHIPS */}
      <section className="reveal">
        <div className="sec-label mb-4">Chips · status pills · language tags (Python dual-hue)</div>
        <div className="card p-6 space-y-5">
          <div className="flex flex-wrap items-center gap-2.5">
            {STATUS_CHIPS.map((c) => (
              <StatusChip key={c.label} {...c} />
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <LangTag language="bash" />
            <LangTag language="go" />
            <LangTag language="python" />
            <LangTag language="csharp" />
            <LangTag language="graphql" />
            <PythonSplitTag />
            <span className="text-[11px] ml-1" style={{ color: "var(--text-muted)" }}>
              ↑ gold tick = Py2.5/ctypes split
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
            <Led label="p-web-01 up" color="var(--accent-primary)" blink />
            <Led label="throttling" color="var(--accent-warn)" />
            <Led label="c-db-01 down" color="var(--accent-danger)" />
            <Led label="DVGA idle" color="var(--text-muted)" />
          </div>
        </div>
      </section>

      {/* CALLOUTS */}
      <section className="reveal">
        <div className="sec-label mb-4">Callouts — Note · Defense · Warn · Danger</div>
        <div className="grid md:grid-cols-2 gap-4">
          <Callout
            kind="note"
            html='Per-port files land in <span class="mono">recon/&lt;ip&gt;/</span>. Re-running nmap merges, never overwrites.'
          />
          <Callout
            kind="defense"
            html='WAF alert on bulk <span class="mono">/.git/</span> 200s; log + rate-limit. Every offensive atom carries this beat.'
          />
          <Callout
            kind="warn"
            html='Throttling active — DVGA returns 429 above 20 req/min. Tune <span class="mono">-rl</span> to stay under cost limits.'
          />
          <Callout
            kind="danger"
            html='Aggressive scans/payloads can crash low-powered hosts — lab targets only, never a system you don’t own or aren’t authorized to test. Use <span class="mono">-rl</span> to throttle.'
          />
        </div>
      </section>

      {/* TERMINAL + EGRESS */}
      <section className="reveal">
        <div className="sec-label mb-4">
          Animated terminal — type → run → stream → exit stamp · egress-denied block
        </div>
        <div className="grid lg:grid-cols-2 gap-4">
          <AnimatedTerminal command="nuclei -t git-finder.yaml -silent -rl 50" outputs={NUCLEI_OUTPUTS} />
          <EgressPanel />
        </div>
      </section>

      {/* CTF + HINTS + MENTOR */}
      <section className="reveal">
        <div className="sec-label mb-4">
          CTF challenge card · hint ladder · mentor message{" "}
          <span style={{ color: "var(--accent-primary-dim)", textTransform: "none", letterSpacing: 0 }}>
            — submit a flag to see the capture burst
          </span>
        </div>
        <div className="grid lg:grid-cols-2 gap-4">
          <CtfCard challenge={ctfChallenges[0]} />
          <div className="card p-5" style={{ borderColor: "color-mix(in srgb,var(--accent-mentor) 22%,var(--border-subtle))" }}>
            <div className="flex items-center gap-2 mb-3">
              <span
                className="w-6 h-6 rounded grid place-items-center text-[12px]"
                style={{ background: "color-mix(in srgb,var(--accent-mentor) 18%,transparent)", color: "var(--accent-mentor)" }}
              >
                ◈
              </span>
              <span className="text-[14px] font-semibold">Mentor</span>
              <span
                className="ml-auto mono text-[11px] px-2 py-0.5 rounded"
                style={{ background: "var(--bg-inset)", color: "var(--text-muted)" }}
              >
                ctx: editor · p-web-01 term
              </span>
            </div>
            <p className="text-[13.5px] leading-relaxed mb-2" style={{ color: "var(--text-secondary)" }}>
              Your <span className="mono" style={{ color: "var(--accent-info-dim)" }}>words</span> matcher hits the decoy
              too — anchor on <span className="mono">/.git/HEAD</span> plus{" "}
              <span className="mono" style={{ color: "var(--accent-primary-dim)" }}>
                &quot;ref: refs/heads&quot;
              </span>
              .
            </p>
            <div
              className="rounded-md p-2.5 mb-3 text-[12.5px] flex items-start gap-2"
              style={{
                background: "color-mix(in srgb,var(--accent-defense) 10%,transparent)",
                border: "1px solid color-mix(in srgb,var(--accent-defense) 28%,transparent)",
              }}
            >
              <span style={{ color: "var(--accent-defense)" }}>🛡</span>
              <span style={{ color: "var(--text-secondary)" }}>
                <b style={{ color: "var(--accent-defense-dim)" }}>Defense:</b> a WAF flags repeated{" "}
                <span className="mono">/.git/HEAD</span> 200s.
              </span>
            </div>
            <HintLadder />
          </div>
        </div>
      </section>

      {/* BADGES */}
      <section className="reveal">
        <div className="sec-label mb-4">
          Badges — hex medallions, earned / locked{" "}
          <span style={{ color: "var(--accent-primary-dim)", textTransform: "none", letterSpacing: 0 }}>
            — click a locked badge to earn it
          </span>
        </div>
        <div className="card p-6 flex flex-wrap gap-6">
          <BadgeRack badges={badges} />
        </div>
      </section>

      {/* ETHICS GATE */}
      <section className="reveal">
        <div className="sec-label mb-4">
          Ethics gate / authorization affirmation — calm, never a distracting animation (safety-critical)
        </div>
        <EthicsGate />
      </section>

      {/* STATES */}
      <section className="reveal">
        <div className="sec-label mb-4">Empty · Loading · Error</div>
        <div className="grid md:grid-cols-3 gap-4">
          <EmptyState />
          <LoadingState />
          <ErrorState />
        </div>
      </section>

      <Footer />
    </main>
  );
}

function Footer() {
  return (
    <footer className="border-t" style={{ borderColor: "var(--border-subtle)" }}>
      <div
        className="py-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] mono"
        style={{ color: "var(--text-muted)" }}
      >
        <span style={{ color: "var(--accent-primary-dim)" }}>◆ RangeForge</span>
        <span>components · cyber-noir v2</span>
        <span>·</span>
        <span>172.16.10.0/24 · 10.1.0.0/24</span>
        <span>·</span>
        <span>no egress</span>
      </div>
    </footer>
  );
}
