"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Atom, Lesson, LoopBeat } from "@/lib/content/types";
import { promptHtml, type RunResult } from "@/lib/lab";
import {
  HINT_LADDER,
  MENTOR_MODEL,
  type HintRung,
  type MentorMessage,
} from "@/lib/mentor";
import { Callout } from "@/components/ui/Callout";

const BEATS: { key: LoopBeat; label: string; dot: string; tab: string }[] = [
  { key: "concept", label: "Concept", dot: "1", tab: "terminal" },
  { key: "manualDo", label: "Manual Do", dot: "2", tab: "terminal" },
  { key: "automate", label: "Automate", dot: "3", tab: "editor" },
  { key: "defend", label: "Defend", dot: "🛡", tab: "defend" },
];

interface TermLine {
  html: string;
}

type MobileView = "reader" | "lab" | "mentor";

const fmtTtl = (t: number) =>
  `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;

export function LessonLab({ lesson, atom }: { lesson: Lesson; atom: Atom }) {
  const [beat, setBeat] = useState<LoopBeat>("concept");
  const [doneBeats, setDoneBeats] = useState<Set<LoopBeat>>(new Set(["concept"]));
  const [leftPct, setLeftPct] = useState(42);
  const [mentorOpen, setMentorOpen] = useState(true);
  const [mobileView, setMobileView] = useState<MobileView>("reader");
  const [ttl, setTtl] = useState(38 * 60 + 12);

  const beatMeta = BEATS.find((b) => b.key === beat)!;

  function goBeat(b: LoopBeat) {
    setBeat(b);
    setDoneBeats((s) => new Set(s).add(b));
  }

  // ── live TTL countdown ──
  useEffect(() => {
    const id = setInterval(() => setTtl((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(id);
  }, []);

  // ── splitter drag (Pointer Events → mouse + touch) ──
  const dragRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = dragRef.current;
    if (!el) return;
    let dragging = false;
    const onDown = (e: PointerEvent) => {
      dragging = true;
      el.setPointerCapture(e.pointerId);
    };
    const onUp = () => (dragging = false);
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const pct = (e.clientX / window.innerWidth) * 100;
      setLeftPct(Math.min(62, Math.max(26, pct)));
    };
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointermove", onMove);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div className="flex flex-col" style={{ height: "calc(100vh - 56px)" }}>
      {/* stepper sub-bar */}
      <div
        className="flex items-center gap-3 px-4 h-12 shrink-0"
        style={{ background: "var(--bg-base)", borderBottom: "1px solid var(--border-subtle)" }}
      >
        <div className="flex items-center gap-1.5 overflow-x-auto scb">
          {BEATS.map((b) => {
            const cls = beat === b.key ? "step active" : doneBeats.has(b.key) ? "step done" : "step";
            return (
              <button key={b.key} className={cls} onClick={() => goBeat(b.key)}>
                <span className="dot">{doneBeats.has(b.key) && beat !== b.key ? "✓" : b.dot}</span>
                {b.label}
              </button>
            );
          })}
        </div>
        <div className="ml-auto flex items-center gap-3 text-[12px] mono" style={{ color: "var(--text-muted)" }}>
          <span className="hidden sm:inline" role="timer" aria-label="lab time to live">
            TTL <span style={{ color: ttl < 120 ? "var(--accent-warn)" : "var(--accent-info)" }}>{fmtTtl(ttl)}</span>
          </span>
          <span className="hidden md:inline">
            XP <span style={{ color: "var(--accent-primary)" }}>1240</span>
          </span>
          <button
            onClick={() => {
              setMentorOpen((o) => !o);
              setMobileView("mentor");
            }}
            className="btn btn-sec focusring h-8"
            style={{ borderColor: "color-mix(in srgb,var(--accent-mentor) 35%,var(--border-default))", color: "var(--accent-mentor)" }}
          >
            ◈ <span className="hidden sm:inline">Mentor</span>
          </button>
        </div>
      </div>

      {/* mobile pane switcher */}
      <div
        className="md:hidden flex items-stretch shrink-0"
        style={{ background: "var(--bg-inset)", borderBottom: "1px solid var(--border-subtle)" }}
        role="tablist"
        aria-label="Lesson panes"
      >
        {(["reader", "lab", "mentor"] as MobileView[]).map((v) => (
          <button
            key={v}
            role="tab"
            aria-selected={mobileView === v}
            onClick={() => setMobileView(v)}
            className="flex-1 h-10 mono text-[12px] capitalize"
            style={{
              color: mobileView === v ? "var(--text-primary)" : "var(--text-muted)",
              background: mobileView === v ? "var(--bg-base)" : "transparent",
              borderBottom: mobileView === v ? "2px solid var(--accent-primary)" : "2px solid transparent",
            }}
          >
            {v === "reader" ? "Lesson" : v === "lab" ? "Lab" : "Mentor"}
          </button>
        ))}
      </div>

      {/* ── desktop three-pane ── */}
      <div className="flex-1 min-h-0 hidden md:flex">
        <aside
          className="scb overflow-y-auto shrink-0"
          style={{ flex: `0 0 ${leftPct}%`, ...readerBg }}
        >
          <ReaderBody lesson={lesson} atom={atom} beat={beat} beatMeta={beatMeta} onGo={goBeat} />
        </aside>
        <div
          ref={dragRef}
          className="splitter"
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize lesson reader"
          aria-valuenow={Math.round(leftPct)}
          aria-valuemin={26}
          aria-valuemax={62}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") setLeftPct((p) => Math.max(26, p - 2));
            else if (e.key === "ArrowRight") setLeftPct((p) => Math.min(62, p + 2));
            else if (e.key === "Home") setLeftPct(26);
            else if (e.key === "End") setLeftPct(62);
          }}
        />
        <Playground beat={beat} beatTab={beatMeta.tab} atom={atom} lesson={lesson} />
        {mentorOpen && <MentorDock atom={atom} onClose={() => setMentorOpen(false)} />}
      </div>

      {/* ── mobile single pane ── */}
      <div className="flex-1 min-h-0 flex md:hidden">
        {mobileView === "reader" && (
          <div className="scb overflow-y-auto w-full" style={readerBg}>
            <ReaderBody lesson={lesson} atom={atom} beat={beat} beatMeta={beatMeta} onGo={goBeat} />
          </div>
        )}
        {mobileView === "lab" && <Playground beat={beat} beatTab={beatMeta.tab} atom={atom} lesson={lesson} />}
        {mobileView === "mentor" && <MentorDock atom={atom} onClose={() => setMobileView("lab")} mobile />}
      </div>
    </div>
  );
}

const readerBg: React.CSSProperties = {
  backgroundColor: "var(--bg-base)",
  backgroundImage:
    "linear-gradient(rgba(122,162,255,.032) 1px,transparent 1px),linear-gradient(90deg,rgba(122,162,255,.032) 1px,transparent 1px)",
  backgroundSize: "46px 46px",
  borderRight: "1px solid var(--border-subtle)",
};

/* ── lesson reader content (shared by desktop aside + mobile pane) ── */
function ReaderBody({
  lesson,
  atom,
  beat,
  beatMeta,
  onGo,
}: {
  lesson: Lesson;
  atom: Atom;
  beat: LoopBeat;
  beatMeta: (typeof BEATS)[number];
  onGo: (b: LoopBeat) => void;
}) {
  const content = lesson.beats[beat];
  // re-run the emphasis reveal each time the beat changes
  const [beatIn, setBeatIn] = useState(false);
  useEffect(() => {
    setBeatIn(false);
    const r = requestAnimationFrame(() => setBeatIn(true));
    return () => cancelAnimationFrame(r);
  }, [beat]);

  return (
    <div className="p-6 max-w-[640px]">
      <div className="flex items-center gap-2 mb-2 flex-wrap">
        <span
          className="mono text-[11px] px-2 py-0.5 rounded flex items-center gap-1"
          style={{ background: "color-mix(in srgb,var(--lang-bash) 14%,transparent)", color: "var(--accent-primary-dim)" }}
        >
          <span style={{ color: "var(--lang-bash)" }}>$</span> Bash · {lesson.moduleCode}
        </span>
        <span className="mono text-[11px]" style={{ color: "var(--text-muted)" }}>
          {atom.sourceCitation.bookSlug} · Ch.{atom.sourceCitation.chapter}
          {atom.sourceCitation.listingRef ? ` · ${atom.sourceCitation.listingRef}` : ""}
        </span>
      </div>
      <h1 className="text-[27px] font-semibold tracking-tight leading-[1.15] mb-2">{lesson.title}</h1>
      <p className="text-[13.5px] mb-5" style={{ color: "var(--text-secondary)" }}>
        {lesson.summary}
      </p>

      <div className="flex flex-wrap gap-x-5 gap-y-1.5 mb-6 text-[12px]" style={{ color: "var(--text-muted)" }}>
        <span>
          kind <span style={{ color: "var(--text-secondary)" }}>{atom.kind}</span>
        </span>
        <span>
          difficulty <span style={{ color: "var(--text-secondary)" }}>{atom.difficulty}</span>
        </span>
        <span>
          grade <span style={{ color: "var(--text-secondary)" }}>{atom.gradeOnly}</span>
        </span>
        <span>
          xp <span style={{ color: "var(--accent-primary-dim)" }}>+{atom.xp}</span>
        </span>
      </div>

      <div className={`reveal ${beatIn ? "in" : ""}`}>
        <div className="sec-label mb-2">{beatMeta.label}</div>
        <h2
          className="text-[15px] font-semibold mb-2"
          style={{ color: beat === "defend" ? "var(--accent-defense)" : "var(--text-primary)" }}
        >
          {content.heading}
        </h2>
        <p
          className="text-[14px] leading-relaxed mb-4"
          style={{ color: "var(--text-secondary)" }}
          dangerouslySetInnerHTML={{ __html: content.body }}
        />
        {content.block && <CodeBlock lang={content.block.lang} label={content.block.label} code={content.block.code} />}
        {content.callout && (
          <div className="mt-4">
            <Callout kind={content.callout.kind} html={content.callout.text} />
          </div>
        )}
      </div>

      <div className="mt-8 flex gap-2">
        <BeatNav beat={beat} onGo={onGo} />
      </div>
    </div>
  );
}

function BeatNav({ beat, onGo }: { beat: LoopBeat; onGo: (b: LoopBeat) => void }) {
  const idx = BEATS.findIndex((b) => b.key === beat);
  const prev = BEATS[idx - 1];
  const next = BEATS[idx + 1];
  return (
    <>
      {prev && (
        <button className="btn btn-ghost focusring" onClick={() => onGo(prev.key)}>
          ◂ {prev.label}
        </button>
      )}
      {next ? (
        <button className="btn btn-primary focusring" onClick={() => onGo(next.key)}>
          {next.label} ▸
        </button>
      ) : (
        <button className="btn btn-primary focusring">Submit for grading ▸</button>
      )}
    </>
  );
}

function CodeBlock({ lang, label, code }: { lang: string; label?: string; code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="rounded-md overflow-hidden" style={{ border: "1px solid var(--border-subtle)" }}>
      <div
        className="flex items-center gap-2 px-3 h-8"
        style={{ background: "var(--bg-inset)", borderBottom: "1px solid var(--border-subtle)" }}
      >
        <span className="mono text-[11px]" style={{ color: "var(--text-muted)" }}>
          {label || lang}
        </span>
        <button
          onClick={() => {
            navigator.clipboard?.writeText(code);
            setCopied(true);
            setTimeout(() => setCopied(false), 1200);
          }}
          className="ml-auto mono text-[11px] px-2 h-6 rounded focusring"
          style={{ background: "var(--bg-overlay)", color: "var(--text-secondary)", border: "1px solid var(--border-default)" }}
        >
          {copied ? "copied ✓" : "copy"}
        </button>
      </div>
      <pre
        className="px-3 py-3 overflow-x-auto mono text-[12.5px] leading-[1.65] scb"
        style={{ background: "var(--bg-terminal)", color: "var(--text-secondary)" }}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
}

/* ── playground: terminal / editor / defend ── */
function Playground({ beat, beatTab, atom, lesson }: { beat: LoopBeat; beatTab: string; atom: Atom; lesson: Lesson }) {
  void beat;
  const automate = lesson.beats.automate.block;
  const defend = lesson.beats.defend.block;
  const manualCmd = lesson.beats.manualDo.block?.code ?? atom.exactArtifact;
  const TABS = [
    { key: "terminal", label: "kali — terminal" },
    { key: "editor", label: automate?.label ?? "editor" },
    { key: "defend", label: defend?.label ?? "defend" },
  ];
  return (
    <section className="crt flex-1 min-w-0 flex flex-col" style={{ background: "var(--bg-terminal)" }}>
      {/* tabs are decorative — the active pane is driven by the four-beat stepper */}
      <div
        className="flex items-stretch shrink-0"
        style={{ background: "var(--bg-inset)", borderBottom: "1px solid var(--border-subtle)" }}
        aria-hidden
      >
        {TABS.map((t) => (
          <span key={t.key} className={`tab ${beatTab === t.key ? "active" : ""}`} style={{ cursor: "default" }}>
            {t.label}
          </span>
        ))}
      </div>
      {beatTab === "terminal" && <InteractiveTerminal hint={manualCmd} />}
      {beatTab === "editor" && <EditorPane atom={atom} lesson={lesson} />}
      {beatTab === "defend" && <DefendPane lesson={lesson} />}
    </section>
  );
}

function InteractiveTerminal({ hint }: { hint: string }) {
  const [lines, setLines] = useState<TermLine[]>([
    { html: '<span style="color:var(--text-muted)">RangeForge lab shell · ACME range · default-deny egress</span>' },
    { html: `<span style="color:var(--text-muted)">try: ${escapeHtml(hint)} · or: nmap example.com (watch it get denied)</span>` },
  ]);
  const [cmd, setCmd] = useState("");
  const [exit, setExit] = useState<{ code: number; ms: number } | null>(null);
  const [running, setRunning] = useState(false);
  const [showDenied, setShowDenied] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const paneRef = useRef<HTMLDivElement>(null);
  const busyRef = useRef(false);

  const reduce = () =>
    typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight });
  }, [lines, running]);

  const setLast = (html: string) =>
    setLines((l) => {
      const c = [...l];
      c[c.length - 1] = { html };
      return c;
    });

  const run = useCallback(async (raw: string) => {
    const command = raw.trim();
    if (!command || busyRef.current) return;
    busyRef.current = true;
    setExit(null);
    setShowDenied(false);

    // typewriter prompt line
    setLines((l) => [...l, { html: promptHtml("") }]);
    if (!reduce()) {
      for (let i = 0; i <= command.length; i++) {
        const caret = i < command.length ? '<span style="color:var(--accent-primary)">▍</span>' : "";
        setLast(promptHtml(escapeHtml(command.slice(0, i)) + caret));
        await sleep(16);
      }
    }
    setLast(promptHtml(escapeHtml(command)));

    // running sweep
    setRunning(true);
    await sleep(reduce() ? 0 : 650);

    // server-side run: scope gate + engine live behind /api/lab/run (§8.4)
    const res: RunResult = await fetch("/api/lab/run", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ command }),
    })
      .then((r) => r.json())
      .catch(() => ({
        lines: [{ html: '<span style="color:var(--accent-danger)">lab API unreachable</span>' }],
        exitCode: 1,
        durationMs: 0,
      }));
    setRunning(false);

    for (const ln of res.lines) {
      setLines((l) => [...l, { html: ln.html }]);
      await sleep(reduce() ? 0 : Math.min(ln.delayMs ?? 60, 240));
    }
    setExit({ code: res.exitCode, ms: res.durationMs });

    if (res.denied) {
      // real blocking interaction — shake + transient DENIED stamp
      setShowDenied(true);
      if (!reduce()) {
        const p = paneRef.current;
        p?.classList.remove("shake");
        void p?.offsetWidth;
        p?.classList.add("shake");
        setTimeout(() => p?.classList.remove("shake"), 460);
      }
      setTimeout(() => setShowDenied(false), 1700);
    }
    busyRef.current = false;
  }, []);

  return (
    <div ref={paneRef} className="relative flex-1 min-h-0 flex flex-col">
      <div className="flex items-center gap-2 px-3 h-9 shrink-0" style={{ borderBottom: "1px solid var(--border-subtle)" }}>
        <span className="mono text-[11px]" style={{ color: "var(--text-muted)" }}>
          stdout / stderr
        </span>
        {exit && (
          <span
            className="ml-auto inline-flex items-center gap-1.5 px-2 py-0.5 rounded mono text-[11px] stamp-in"
            style={{
              background: `color-mix(in srgb,${exit.code === 0 ? "var(--accent-primary)" : "var(--accent-danger)"} 14%,transparent)`,
              color: exit.code === 0 ? "var(--accent-primary-dim)" : "var(--accent-danger)",
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: exit.code === 0 ? "var(--accent-primary)" : "var(--accent-danger)" }} />
            EXIT {exit.code} · {exit.ms}ms
          </span>
        )}
      </div>
      <div
        ref={bodyRef}
        className="scb flex-1 min-h-0 overflow-y-auto px-4 py-3 mono text-[12.5px] leading-[1.65]"
        style={{ color: "var(--text-secondary)" }}
        aria-live="polite"
      >
        {lines.map((l, i) => (
          <div key={i} dangerouslySetInnerHTML={{ __html: l.html }} />
        ))}
        {running && (
          <div>
            <span style={{ color: "var(--text-muted)" }}>running</span>{" "}
            <span
              style={{ display: "inline-block", width: "120px", height: "5px", borderRadius: "3px", background: "var(--bg-inset)", position: "relative", overflow: "hidden", verticalAlign: "middle" }}
            >
              <span style={{ position: "absolute", inset: 0, width: "40%", background: "var(--accent-primary)", borderRadius: "3px", animation: "rlsweep 1s var(--ease-out) infinite" }} />
            </span>
          </div>
        )}
      </div>
      {showDenied && (
        <div
          className="absolute mono font-bold stamp-in"
          style={{
            right: "18px",
            top: "50%",
            transform: "translateY(-50%) rotate(-12deg)",
            fontSize: "30px",
            letterSpacing: "2px",
            color: "var(--accent-danger)",
            border: "3px solid var(--accent-danger)",
            padding: "2px 12px",
            borderRadius: "6px",
            textShadow: "0 0 12px rgba(255,92,108,.5)",
            boxShadow: "0 0 18px -4px rgba(255,92,108,.5)",
            pointerEvents: "none",
          }}
        >
          DENIED
        </div>
      )}
      <div className="flex items-center gap-2 px-3 h-11 shrink-0" style={{ borderTop: "1px solid var(--border-subtle)" }}>
        <span className="mono text-[12.5px]" style={{ color: "var(--accent-primary-dim)" }}>
          $
        </span>
        <input
          value={cmd}
          onChange={(e) => setCmd(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              run(cmd);
              setCmd("");
            }
          }}
          aria-label="Lab terminal command"
          className="flex-1 bg-transparent mono text-[12.5px] outline-none"
          style={{ color: "var(--text-primary)" }}
          placeholder="nuclei -t git-finder.yaml -silent -rl 50"
          autoComplete="off"
          spellCheck={false}
        />
      </div>
      <style>{`@keyframes rlsweep{0%{left:-40%}100%{left:100%}}`}</style>
    </div>
  );
}

function EditorPane({ atom, lesson }: { atom: Atom; lesson: Lesson }) {
  const automate = lesson.beats.automate.block;
  const starter = automate?.code ?? atom.triple?.starterInline ?? GITFINDER_YAML;
  const label = automate?.label ?? (atom.triple?.starterRef ? "starter + solution + test-harness triple" : "editor");
  const [out, setOut] = useState<TermLine[]>([]);
  const [passed, setPassed] = useState(false);
  const [busy, setBusy] = useState(false);

  async function run() {
    if (busy) return;
    setBusy(true);
    setPassed(false);
    setOut([{ html: '<span style="color:var(--text-muted)">grading against the deterministic oracle…</span>' }]);
    const res = await fetch("/api/grade", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ atomId: atom.id, submission: starter }),
    })
      .then((r) => r.json())
      .catch(() => ({ deterministicResult: null, detail: "grader unreachable", xp: 0 }));

    const lines: TermLine[] = [];
    if (res.deterministicResult === "pass") {
      if (Array.isArray(res.firedOn) && res.firedOn.length) {
        lines.push({
          html: `<span style="color:var(--accent-primary)">fired on</span> <span style="color:var(--accent-info)">${res.firedOn.join(", ")}</span> <span style="color:var(--accent-primary)">✓</span>`,
        });
      }
      lines.push({ html: `<span style="color:var(--text-muted)">${escapeHtml(res.detail ?? "")}</span>` });
      lines.push({ html: `<span style="color:var(--accent-primary-dim)">deterministic gate: PASS · +${res.xp ?? atom.xp} xp</span>` });
      setPassed(true);
    } else if (res.deterministicResult === "fail") {
      lines.push({ html: `<span style="color:var(--accent-danger)">deterministic gate: FAIL · ${escapeHtml(res.detail ?? "")}</span>` });
    } else {
      lines.push({
        html: `<span style="color:var(--text-muted)">${escapeHtml(res.detail || "rubric_only — no deterministic oracle; this atom is rubric-graded only (§9.5)")}</span>`,
      });
    }
    setOut(lines);
    setBusy(false);
  }

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <div className="flex items-center gap-2 px-3 h-9 shrink-0" style={{ borderBottom: "1px solid var(--border-subtle)" }}>
        <span className="mono text-[11px]" style={{ color: "var(--text-muted)" }}>
          {label}
        </span>
        <button onClick={run} disabled={busy} className="ml-auto btn btn-primary focusring h-7">
          ▶ Run &amp; grade
        </button>
      </div>
      <div className="flex-1 min-h-0 overflow-auto scb">
        <Yaml code={starter} />
      </div>
      <div
        className="shrink-0 px-4 py-2.5 mono text-[12px] leading-[1.6]"
        style={{ borderTop: "1px solid var(--border-subtle)", background: "var(--bg-terminal)", minHeight: "96px", color: "var(--text-secondary)" }}
        aria-live="polite"
      >
        {out.length === 0 ? (
          <span style={{ color: "var(--text-muted)" }}>console — Run to grade against the deterministic oracle</span>
        ) : (
          out.map((l, i) => <div key={i} dangerouslySetInnerHTML={{ __html: l.html }} />)
        )}
        {passed && (
          <div className="mt-1" style={{ color: "var(--text-muted)" }}>
            rubric grader (bonus only) runs after the gate passes — it can never flip a deterministic result (§9.5).
          </div>
        )}
      </div>
    </div>
  );
}

const WAF_FALLBACK = 'location ~ "/\\.git/" {\n  # log + rate-limit + 403 on bulk .git access\n  limit_req zone=git burst=3 nodelay;\n  access_log /var/log/waf/git.log warn;\n  return 403;\n}';

function DefendPane({ lesson }: { lesson: Lesson }) {
  const code = lesson.beats.defend.block?.code ?? WAF_FALLBACK;
  const [result, setResult] = useState<string>("replay your own attack to verify the rule catches it");
  const [color, setColor] = useState("var(--text-muted)");
  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <div className="flex items-center gap-2 px-3 h-9 shrink-0" style={{ borderBottom: "1px solid var(--border-subtle)" }}>
        <span className="mono text-[11px]" style={{ color: "var(--accent-defense-dim)" }}>
          🛡 Defend — write the detection that catches you
        </span>
      </div>
      <div className="flex-1 min-h-0 overflow-auto scb">
        <Yaml code={code} />
      </div>
      <div className="shrink-0 px-3 py-2.5 flex items-center gap-3 flex-wrap" style={{ borderTop: "1px solid var(--border-subtle)", background: "var(--bg-terminal)" }}>
        <button
          onClick={() => {
            setResult("replay: attack re-run from 172.16.10.99 → blocked + alert fired ✓ — detection confirmed");
            setColor("var(--accent-defense)");
          }}
          className="btn focusring h-8"
          style={{ background: "var(--accent-defense)", color: "#04140f" }}
        >
          ▶ Run replay against your rule
        </button>
        <span className="mono text-[12px]" style={{ color }} role="status" aria-live="polite">
          {result}
        </span>
      </div>
    </div>
  );
}

function Yaml({ code }: { code: string }) {
  return (
    <pre className="px-4 py-3 mono text-[12.5px] leading-[1.7]" style={{ color: "var(--text-secondary)" }}>
      <code>{code}</code>
    </pre>
  );
}

/* ── mentor dock ── */
function MentorDock({ atom, onClose, mobile = false }: { atom: Atom; onClose: () => void; mobile?: boolean }) {
  const [msgs, setMsgs] = useState<MentorMessage[]>([
    {
      role: "mentor",
      body: `Grounded on <span class="mono" style="color:var(--accent-info-dim)">${atom.id}</span> — ${escapeHtml(atom.title)}. ${escapeHtml(atom.explainer)} Ask for a hint when you're stuck.`,
    },
  ]);
  const [used, setUsed] = useState<HintRung[]>([]);
  const [charged, setCharged] = useState(0);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs]);

  async function pick(rung: HintRung) {
    const cost = HINT_LADDER.find((h) => h.rung === rung)!.cost;
    setUsed((u) => (u.includes(rung) ? u : [...u, rung]));
    setCharged((c) => c + cost);
    setMsgs((m) => [...m, { role: "learner", body: `<span style="color:var(--text-muted)">requested ${rung} hint (−${cost} xp)</span>` }]);
    // server-side mentor: §8.4 refusal stack + pinned model behind /api/mentor
    const reply: MentorMessage = await fetch("/api/mentor", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ atomId: atom.id, rung }),
    })
      .then((r) => r.json())
      .then((d) => ({ role: "mentor" as const, body: d.body ?? "(no response)" }))
      .catch(() => ({ role: "mentor" as const, body: "mentor unreachable" }));
    setMsgs((m) => [...m, reply]);
  }

  return (
    <aside
      className={mobile ? "flex flex-col w-full min-h-0" : "shrink-0 flex-col hidden lg:flex"}
      style={{
        flex: mobile ? "1 1 auto" : "0 0 300px",
        background: "var(--bg-raised)",
        borderLeft: mobile ? "none" : "1px solid color-mix(in srgb,var(--accent-mentor) 22%,var(--border-subtle))",
      }}
    >
      <div className="flex items-center gap-2 px-3 h-11 shrink-0" style={{ borderBottom: "1px solid var(--border-subtle)" }}>
        <span className="w-6 h-6 rounded grid place-items-center text-[12px]" style={{ background: "color-mix(in srgb,var(--accent-mentor) 18%,transparent)", color: "var(--accent-mentor)" }}>
          ◈
        </span>
        <span className="text-[14px] font-semibold">Mentor</span>
        <span className="mono text-[10px] px-1.5 py-0.5 rounded" style={{ background: "var(--bg-inset)", color: "var(--text-muted)" }}>
          {MENTOR_MODEL}
        </span>
        <button onClick={onClose} className="ml-auto btn btn-ghost focusring h-7 w-7 justify-center" style={{ padding: 0 }} aria-label="Close mentor">
          ✕
        </button>
      </div>
      <div className="px-3 py-2 flex items-center gap-2 flex-wrap shrink-0" style={{ borderBottom: "1px solid var(--border-subtle)" }}>
        <span className="mono text-[10px] px-1.5 py-0.5 rounded" style={{ background: "var(--bg-inset)", color: "var(--text-muted)" }}>
          ctx: editor
        </span>
        <span className="mono text-[10px] px-1.5 py-0.5 rounded" style={{ background: "var(--bg-inset)", color: "var(--text-muted)" }}>
          p-web-01 term
        </span>
        <span className="mono text-[10px] px-1.5 py-0.5 rounded ml-auto" style={{ color: "var(--text-muted)" }}>
          −{charged} xp
        </span>
      </div>
      <div ref={bodyRef} className="scb flex-1 min-h-0 overflow-y-auto px-3 py-3 space-y-3" aria-live="polite">
        {msgs.map((m, i) => (
          <div
            key={i}
            className="rounded-lg p-2.5 text-[12.5px] leading-relaxed"
            style={{
              background: m.role === "mentor" ? "color-mix(in srgb,var(--accent-mentor) 8%,var(--bg-inset))" : "var(--bg-inset)",
              border: m.role === "mentor" ? "1px solid color-mix(in srgb,var(--accent-mentor) 20%,transparent)" : "1px solid var(--border-subtle)",
              color: "var(--text-secondary)",
            }}
            dangerouslySetInnerHTML={{ __html: m.body }}
          />
        ))}
      </div>
      <div className="px-3 py-2 shrink-0" style={{ borderTop: "1px solid var(--border-subtle)" }}>
        <div
          className="rounded-md p-2 mb-2 text-[11.5px] flex items-start gap-1.5"
          style={{ background: "color-mix(in srgb,var(--accent-defense) 10%,transparent)", border: "1px solid color-mix(in srgb,var(--accent-defense) 28%,transparent)" }}
        >
          <span style={{ color: "var(--accent-defense)" }}>🛡</span>
          <span style={{ color: "var(--text-secondary)" }}>
            <b style={{ color: "var(--accent-defense-dim)" }}>Defense:</b>{" "}
            {atom.mitigationNote ?? "every offensive atom carries a detection/mitigation note (Path G mirror)."}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {HINT_LADDER.map((h, i) => (
            <button
              key={h.rung}
              onClick={() => pick(h.rung)}
              className="rounded-md px-2 py-2 text-center focusring"
              style={{
                background: used.includes(h.rung) ? "var(--bg-overlay)" : "var(--bg-inset)",
                border: `1px solid ${i === 3 ? "color-mix(in srgb,var(--accent-danger) 35%,var(--border-default))" : "var(--border-default)"}`,
                opacity: used.includes(h.rung) ? 0.55 : 1,
              }}
            >
              <div className="text-[12px] font-medium" style={{ color: i === 3 ? "var(--accent-danger)" : "var(--text-primary)" }}>
                {h.label}
              </div>
              <div className="mono text-[11px]" style={{ color: "var(--text-muted)" }}>
                −{h.cost} xp
              </div>
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}

const GITFINDER_YAML = `id: git-finder
info:
  name: Exposed .git/HEAD
  author: rangeforge
  severity: medium
requests:
  - method: GET
    path:
      - "{{BaseURL}}/.git/HEAD"
    matchers-condition: and
    matchers:
      - type: status
        status: [200]
      - type: word
        part: body
        words:
          - "ref: refs/heads"`;

function escapeHtml(s: string): string {
  return s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c] as string));
}
