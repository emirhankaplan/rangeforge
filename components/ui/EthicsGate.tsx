"use client";

import { useState } from "react";
import { REGION_LAW } from "@/lib/safety";

/**
 * Authorization affirmation (PROJECT_PROMPT §12.2). Calm by design — no
 * distracting animation on a safety-critical surface. Gates the
 * weaponization tier; records an EthicsGateAck in production.
 */
export function EthicsGate({
  tiers = "Persistence · Lateral Movement · Exfiltration",
}: {
  tiers?: string;
}) {
  const [region, setRegion] = useState<keyof typeof REGION_LAW>("US");
  // Safety-critical: the gate starts UN-affirmed. The learner must actively
  // check the box and type AUTHORIZED before the unlock button enables.
  const [affirmed, setAffirmed] = useState(false);
  const [typed, setTyped] = useState("");
  const canUnlock = affirmed && typed.trim().toUpperCase() === "AUTHORIZED";

  return (
    <div
      className="rounded-xl overflow-hidden max-w-[640px]"
      style={{ border: "1px solid var(--border-default)", boxShadow: "var(--e4)", background: "var(--bg-overlay)" }}
    >
      <div className="p-6">
        <div className="flex items-center gap-2.5 mb-1">
          <span className="text-[18px]" style={{ color: "var(--accent-warn)" }}>
            ⬡
          </span>
          <h3 className="text-[16px] font-semibold tracking-tight">Authorization required</h3>
        </div>
        <p className="text-[13px] mb-4" style={{ color: "var(--text-secondary)" }}>
          You&apos;re about to unlock <span style={{ color: "var(--text-primary)" }}>{tiers}</span>.
        </p>
        <ul className="space-y-1.5 text-[12.5px] mb-4" style={{ color: "var(--text-secondary)" }}>
          <li className="flex gap-2">
            <span style={{ color: "var(--accent-primary)" }}>●</span> Fabricated hosts &amp; PII (kpeterson, mrogers,
            jtorres)
          </li>
          <li className="flex gap-2">
            <span style={{ color: "var(--accent-primary)" }}>●</span> Zero egress · zero cross-tenant reach · ephemeral
            sandboxes
          </li>
        </ul>
        <div
          className="rounded-md p-3 mb-4 text-[12px]"
          style={{ background: "var(--bg-inset)", border: "1px solid var(--border-subtle)", color: "var(--text-muted)" }}
        >
          <span className="mono inline-flex items-center gap-1.5">
            Legal ·
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value as keyof typeof REGION_LAW)}
              aria-label="Legal region"
              className="mono bg-transparent focusring rounded"
              style={{ color: "var(--text-secondary)", border: "1px solid var(--border-default)" }}
            >
              <option value="US">United States</option>
              <option value="UK">United Kingdom</option>
              <option value="EU">European Union</option>
            </select>
          </span>{" "}
          — {REGION_LAW[region].text}
        </div>
        <label
          className="flex items-start gap-2.5 mb-3 text-[13px] cursor-pointer"
          style={{ color: "var(--text-secondary)" }}
        >
          <span
            role="checkbox"
            aria-checked={affirmed}
            tabIndex={0}
            onClick={() => setAffirmed((a) => !a)}
            onKeyDown={(e) => {
              if (e.key === " " || e.key === "Enter") {
                e.preventDefault();
                setAffirmed((a) => !a);
              }
            }}
            className="w-4 h-4 rounded shrink-0 mt-0.5 grid place-items-center focusring"
            style={{
              background: affirmed ? "var(--accent-primary)" : "transparent",
              border: affirmed ? "none" : "1px solid var(--border-strong)",
              color: "var(--text-inverse)",
              fontSize: "10px",
            }}
          >
            {affirmed ? "✓" : ""}
          </span>
          I will only target systems I own or am explicitly authorized to test.
        </label>
        <div className="flex items-center gap-2 mb-5">
          <span className="text-[13px]" style={{ color: "var(--text-secondary)" }}>
            Type
          </span>
          <span className="mono text-[13px]" style={{ color: "var(--accent-primary-dim)" }}>
            AUTHORIZED
          </span>
          <input
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            className="mono text-[13px] px-3 h-9 rounded-md flex-1 focusring"
            style={{
              background: "var(--bg-terminal)",
              border: "1px solid var(--accent-primary-dim)",
              color: "var(--text-primary)",
            }}
          />
        </div>
        <div className="flex justify-end gap-2">
          <button className="btn btn-ghost focusring">Cancel</button>
          <button className="btn btn-primary focusring" disabled={!canUnlock}>
            Affirm &amp; Unlock ▸
          </button>
        </div>
      </div>
    </div>
  );
}
