"use client";

import { useRef, useState } from "react";
import type { CtfChallenge } from "@/lib/content/types";
import { LangTag } from "./Chips";

function burst(x: number, y: number) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let i = 0; i < 14; i++) {
    const p = document.createElement("span");
    const ang = (Math.PI * 2 * i) / 14 + Math.random() * 0.4;
    const dist = 30 + Math.random() * 42;
    p.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:6px;height:6px;border-radius:50%;pointer-events:none;z-index:90;background:${i % 2 ? "var(--accent-primary)" : "var(--accent-info)"};box-shadow:0 0 8px currentColor;transition:transform .7s var(--ease-out),opacity .7s;`;
    document.body.appendChild(p);
    requestAnimationFrame(() => {
      p.style.transform = `translate(${Math.cos(ang) * dist}px,${Math.sin(ang) * dist}px) scale(0)`;
      p.style.opacity = "0";
    });
    setTimeout(() => p.remove(), 720);
  }
}

const DIFF_DOTS: Record<string, string> = { beginner: "● easy", intermediate: "●● medium", advanced: "●●● hard" };

export function CtfCard({ challenge }: { challenge: CtfChallenge }) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");
  const [captured, setCaptured] = useState(false);
  const [rejected, setRejected] = useState(false);

  function reject() {
    setRejected(true);
    inputRef.current?.classList.remove("shake");
    void inputRef.current?.offsetWidth;
    inputRef.current?.classList.add("shake");
    setTimeout(() => setRejected(false), 1500);
  }

  function succeed() {
    const b = btnRef.current;
    if (b) {
      const r = b.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2);
    }
    setCaptured(true);
  }

  async function capture() {
    const v = value.trim();
    // Empty submit = showcase affordance: demo the capture burst without grading.
    if (v === "") {
      setValue(challenge.flagPlain);
      succeed();
      return;
    }
    // Real submit → server-side SHA-256 flagHash grading (§9.5 mode 1).
    const verdict = await fetch("/api/ctf/submit", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ challengeId: challenge.id, flag: v }),
    })
      .then((r) => r.json())
      .catch(() => ({ accepted: false }));
    if (verdict.accepted) succeed();
    else reject();
  }

  return (
    <div className="card overflow-hidden">
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span
                className="mono text-[11px] px-2 py-0.5 rounded"
                style={{
                  background: "color-mix(in srgb,var(--accent-info) 14%,transparent)",
                  color: "var(--accent-info-dim)",
                }}
              >
                {challenge.category}
              </span>
              {challenge.language !== "cross" && <LangTag language={challenge.language} />}
            </div>
            <h3 className="text-[17px] font-semibold tracking-tight">{challenge.title}</h3>
          </div>
          <div className="text-right shrink-0">
            <div className="mono text-[22px] font-bold" style={{ color: "var(--accent-primary)" }}>
              {challenge.points}
            </div>
            <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              points
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3 mt-3 text-[12px] flex-wrap" style={{ color: "var(--text-muted)" }}>
          {challenge.firstBlood && (
            <span className="flex items-center gap-1.5">
              <span
                className="w-5 h-5 rounded-full grid place-items-center mono text-[10px]"
                style={{ background: "var(--accent-danger)", color: "#fff" }}
              >
                {challenge.firstBlood.initials}
              </span>
              first blood · {challenge.firstBlood.handle}
            </span>
          )}
          <span>·</span>
          <span>{challenge.solves} solves</span>
          <span>·</span>
          <span style={{ color: "var(--accent-warn-dim)" }}>{DIFF_DOTS[challenge.difficulty]}</span>
        </div>
      </div>
      <div className="px-5 pb-5">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && capture()}
            aria-label={`Flag for ${challenge.title}`}
            className="flex-1 mono text-[13px] px-3 h-10 rounded-md focusring"
            placeholder={challenge.flagFormat}
            style={{
              background: "var(--bg-terminal)",
              border: `1px solid ${rejected ? "var(--accent-danger)" : captured ? "var(--accent-primary)" : "var(--border-default)"}`,
              color: rejected ? "var(--accent-danger)" : "var(--accent-primary)",
              boxShadow: captured ? "var(--glow-primary)" : undefined,
            }}
          />
          <button ref={btnRef} onClick={capture} className="btn btn-primary focusring">
            {captured ? "captured ✓" : "submit"}
          </button>
        </div>
        <div
          className="mt-2.5 flex items-center gap-1.5 text-[12px]"
          style={{ color: rejected ? "var(--accent-danger)" : "var(--accent-primary-dim)" }}
          role="status"
          aria-live="polite"
        >
          <span
            className="w-2 h-2 rounded-full"
            style={{ background: rejected ? "var(--accent-danger)" : "var(--accent-primary)" }}
          />
          {rejected
            ? "flag rejected · flagHash mismatch"
            : captured
              ? `flag accepted · +${challenge.points} pts · first solve recorded`
              : "in progress · graded by flagHash equality"}
        </div>
      </div>
    </div>
  );
}
