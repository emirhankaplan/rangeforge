"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { promptHtml } from "@/lib/lab";

interface AnimatedTerminalProps {
  command: string;
  outputs: string[];
  exitLabel?: string;
  title?: string;
}

/**
 * The component-library terminal: types the command, shows a running sweep,
 * streams the outputs with a stagger, then stamps the exit chip. Autoplays
 * once visible; replayable. Collapses cleanly under prefers-reduced-motion.
 */
export function AnimatedTerminal({
  command,
  outputs,
  exitLabel = "EXIT 0 · 118ms",
  title = "kali",
}: AnimatedTerminalProps) {
  const termRef = useRef<HTMLDivElement>(null);
  const playedRef = useRef(false);
  const aliveRef = useRef(true);
  const runIdRef = useRef(0);
  const [showExit, setShowExit] = useState(false);

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
    };
  }, []);

  const reduce = () =>
    typeof matchMedia !== "undefined" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches;

  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

  const play = useCallback(async () => {
    const term = termRef.current;
    if (!term) return;
    const myId = ++runIdRef.current; // newer runs / unmount cancel this one
    const live = () => aliveRef.current && runIdRef.current === myId;
    term.innerHTML = "";
    setShowExit(false);
    const line = document.createElement("div");
    term.appendChild(line);

    if (reduce()) {
      line.innerHTML = promptHtml(escapeHtml(command));
      for (const o of outputs) {
        const d = document.createElement("div");
        d.innerHTML = o;
        term.appendChild(d);
      }
      setShowExit(true);
      return;
    }

    for (let i = 0; i <= command.length; i++) {
      if (!live()) return;
      line.innerHTML =
        promptHtml(escapeHtml(command.slice(0, i))) +
        '<span style="color:var(--accent-primary)">▍</span>';
      await sleep(26);
    }
    if (!live()) return;
    line.innerHTML = promptHtml(escapeHtml(command));

    const run = document.createElement("div");
    run.innerHTML =
      '<span style="color:var(--text-muted)">running</span> <span style="display:inline-block;width:120px;height:5px;border-radius:3px;background:var(--bg-inset);position:relative;overflow:hidden;vertical-align:middle"><span style="position:absolute;inset:0;width:40%;background:var(--accent-primary);border-radius:3px;animation:rl 1s var(--ease-out) infinite"></span></span>';
    term.appendChild(run);
    await sleep(900);
    if (!live()) return;
    run.remove();

    for (const o of outputs) {
      if (!live()) return;
      const d = document.createElement("div");
      d.innerHTML = o;
      d.style.opacity = "0";
      d.style.transform = "translateY(4px)";
      d.style.transition = "all 200ms var(--ease-emph)";
      term.appendChild(d);
      await sleep(40);
      d.style.opacity = "1";
      d.style.transform = "none";
      await sleep(150);
    }
    if (!live()) return;
    setShowExit(true);
  }, [command, outputs]);

  useEffect(() => {
    function maybePlay() {
      if (playedRef.current) return;
      const term = termRef.current;
      if (!term) return;
      const r = term.getBoundingClientRect();
      if (r.top < (window.innerHeight || 800) * 0.85 && r.bottom > 0) {
        playedRef.current = true;
        play();
      }
    }
    maybePlay();
    window.addEventListener("scroll", maybePlay, { passive: true });
    const t = setTimeout(maybePlay, 700);
    return () => {
      window.removeEventListener("scroll", maybePlay);
      clearTimeout(t);
    };
  }, [play]);

  return (
    <div
      className="rounded-md overflow-hidden"
      style={{ border: "1px solid var(--border-subtle)", boxShadow: "var(--e2)" }}
    >
      <div
        className="flex items-center gap-2 px-3 h-9"
        style={{ background: "var(--bg-inset)", borderBottom: "1px solid var(--border-subtle)" }}
      >
        <span className="mono text-[12px]" style={{ color: "var(--text-secondary)" }}>
          {title}
        </span>
        {showExit && (
          <span
            className="ml-auto mono text-[11px] inline-flex items-center gap-1.5 px-2 h-6 rounded stamp-in"
            style={{
              background: "color-mix(in srgb,var(--accent-primary) 14%,transparent)",
              color: "var(--accent-primary-dim)",
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--accent-primary)" }} />
            {exitLabel}
          </span>
        )}
        <button
          onClick={() => {
            playedRef.current = true;
            play();
          }}
          className={`mono text-[11px] px-2 h-6 rounded focusring ${showExit ? "" : "ml-auto"}`}
          style={{
            background: "var(--bg-overlay)",
            color: "var(--text-secondary)",
            border: "1px solid var(--border-default)",
          }}
        >
          ▶ replay
        </button>
      </div>
      <div
        ref={termRef}
        className="p-4 mono text-[12.5px] leading-[1.7] h-[150px] overflow-hidden"
        style={{ background: "var(--bg-terminal)", color: "var(--text-secondary)" }}
      />
      <style>{`@keyframes rl{0%{left:-40%}100%{left:100%}}`}</style>
    </div>
  );
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c] as string));
}
