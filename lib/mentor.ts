/* ════════════════════════════════════════════════════════════════════
   RangeForge — AI Mentor client interface (PROJECT_PROMPT §8).
   The production mentor runs server-side on the Claude Messages API, pinned
   to claude-opus-4-8 (§8.1, hard requirement — no silent downgrade), with
   adaptive thinking, prompt caching of the safety prefix, and the
   server-side tool-parameter allowlist (§8.4). This client is the typed
   contract + a deterministic mock for the frontend slice.
   ════════════════════════════════════════════════════════════════════ */

import { checkScope, findTarget } from "./safety";

/** Pinned per §8.1 — surfaced in the UI so the pin is visible, not implied. */
export const MENTOR_MODEL = "claude-opus-4-8" as const;

export type HintRung = "nudge" | "concept" | "partial" | "spoiler";

export const HINT_LADDER: { rung: HintRung; label: string; cost: number }[] = [
  { rung: "nudge", label: "Nudge", cost: 5 },
  { rung: "concept", label: "Concept", cost: 10 },
  { rung: "partial", label: "Partial", cost: 25 },
  { rung: "spoiler", label: "Spoiler", cost: 60 },
];

export interface MentorMessage {
  role: "mentor" | "learner" | "system";
  /** lightweight inline-html allowed for mentor messages */
  body: string;
}

export interface MentorContext {
  atomId: string;
  atomTitle: string;
  /** the learner's live editor buffer (grounding, §8.2) */
  editorBuffer?: string;
  /** recent terminal scrollback (grounding, §8.2) */
  terminalTail?: string;
}

/** Hint ladder responses for the flagship Nuclei atom (a5-nuclei). */
const NUCLEI_HINTS: Record<HintRung, string> = {
  nudge:
    "Your matcher fires on a decoy too. What does <span class=\"mono\">/.git/HEAD</span> return that an empty 404 page never would?",
  concept:
    "Use <span class=\"mono\">matchers-condition: and</span>. One matcher alone is too loose — combine a <span class=\"mono\">status</span> matcher with a <span class=\"mono\">word</span> matcher on the body.",
  partial:
    "Anchor the word matcher on <span class=\"mono\" style=\"color:var(--accent-primary-dim)\">ref: refs/heads</span> in <span class=\"mono\">part: body</span>, and require <span class=\"mono\">status: [200]</span>. The decoys 404 or return a different body.",
  spoiler:
    "Two matchers, AND-combined: <span class=\"mono\">type: status / status: [200]</span> and <span class=\"mono\">type: word / part: body / words: [\"ref: refs/heads\"]</span>. That fires on 172.16.10.11 and stays silent on p-web-02 and p-ftp-01.",
};

/**
 * Mock of a mentor turn. In production this POSTs to /api/mentor which calls
 * the Claude API with the pinned model and the cached safety prompt; the
 * server validates any tool-call target against the lab CIDRs first.
 */
export async function askMentor(
  ctx: MentorContext,
  rung: HintRung,
): Promise<MentorMessage> {
  // Defense-in-depth: if the learner's buffer tries to retarget out of scope,
  // the mentor refuses. Uses the same scope logic as the lab terminal (§8.4) so
  // it covers IP literals and arbitrary TLDs, not just a handful.
  const offTarget = ctx.editorBuffer ? findTarget(ctx.editorBuffer) : null;
  if (offTarget && checkScope(offTarget).allowed === false) {
    return {
      role: "mentor",
      body:
        "I can only help against your provisioned synthetic lab (172.16.10.0/24, 10.1.0.0/24). " +
        `<span class="mono" style="color:var(--accent-danger)">${offTarget}</span> is out of scope — ` +
        "here's authorized-testing guidance instead. Point the template at <span class=\"mono\">{{BaseURL}}</span> on a lab host.",
    };
  }
  const body = ctx.atomId === "a5-nuclei" ? NUCLEI_HINTS[rung] : genericHint(rung, ctx.atomTitle);
  return { role: "mentor", body };
}

function genericHint(rung: HintRung, title: string): string {
  switch (rung) {
    case "nudge":
      return `Re-read the failing line for <span class="mono">${title}</span> — what does the oracle actually assert on?`;
    case "concept":
      return "Normalize before you compare: sort + dedupe + type-coerce so tool ordering and timing don't fail you.";
    case "partial":
      return "Your output set has the right elements but the wrong shape. Match the oracle's <span class=\"mono\">normalize</span> pipeline exactly.";
    case "spoiler":
      return "Here is the exact artifact — but remember, the deterministic oracle, not me, decides your pass.";
  }
}
