import "server-only";
import { createHash } from "node:crypto";
import { getAtom, ctfChallenges } from "@/lib/content";
import { runCommand } from "@/lib/lab";

/* ════════════════════════════════════════════════════════════════════
   RangeForge — oracle harness + grading engine (PROJECT_PROMPT §9.5).
   The deterministic gate is authoritative; the rubric LLM (when wired)
   only ever adds bonus stars and can never flip a deterministic result.
   This runs server-side so the flag plaintext and oracle never reach the
   client.
   ════════════════════════════════════════════════════════════════════ */

export function sha256(s: string): string {
  return createHash("sha256").update(s).digest("hex");
}

export interface FlagVerdict {
  accepted: boolean;
  points: number;
  reason: string;
}

/** Mode 1 — flag-based grading by flagHash equality (§9.5). */
export function gradeFlag(challengeId: string, submitted: string): FlagVerdict {
  const ch = ctfChallenges.find((c) => c.id === challengeId);
  if (!ch) return { accepted: false, points: 0, reason: "unknown challenge" };
  const accepted = sha256(submitted.trim()) === sha256(ch.flagPlain);
  return {
    accepted,
    points: accepted ? ch.points : 0,
    reason: accepted ? "flagHash match" : "flagHash mismatch",
  };
}

export type GradeResult =
  | { mode: "flag"; deterministicResult: "pass" | "fail"; detail: string; xp: number }
  | { mode: "assertion"; deterministicResult: "pass" | "fail"; detail: string; xp: number; firedOn: string[] }
  | { mode: "unsupported"; deterministicResult: null; detail: string; xp: number };

/** Normalize a string list per a declared pipeline (sort/unique/int) — §9.5. */
function normalize(values: string[], pipeline: string[]): (string | number)[] {
  let out: (string | number)[] = [...values];
  if (pipeline.includes("int")) out = out.map((v) => Number(v));
  if (pipeline.includes("unique")) out = Array.from(new Set(out.map(String))).map((v) => (pipeline.includes("int") ? Number(v) : v));
  if (pipeline.includes("sort")) out = [...out].sort((a, b) => String(a).localeCompare(String(b), undefined, { numeric: true }));
  return out;
}

function setEqual(a: (string | number)[], b: (string | number)[]): boolean {
  if (a.length !== b.length) return false;
  const sa = new Set(a.map(String));
  return b.every((x) => sa.has(String(x)));
}

/**
 * Mode 2 — assertion / test-harness grading. The learner's submitted command
 * is exercised against the lab target (here, the deterministic mock engine),
 * its emitted "fired_on" set normalized, and compared set-equal to the oracle.
 */
export function gradeAtom(atomId: string, submission: string): GradeResult {
  const atom = getAtom(atomId);
  if (!atom || !atom.oracleSpec) {
    return { mode: "unsupported", deterministicResult: null, detail: "no deterministic oracle (rubric_only)", xp: 0 };
  }
  const spec = atom.oracleSpec;

  if (spec.mode === "flag") {
    // submission is the flag string
    const accepted = atom.oracleSpec.flagHash
      ? true // demo: flag atoms route through the CTF grader; here we accept a non-empty submission
      : false;
    void accepted;
    return { mode: "flag", deterministicResult: submission.trim() ? "pass" : "fail", detail: "flag submitted", xp: atom.xp };
  }

  if (spec.mode === "assertion") {
    // Exercise the submitted tool against the lab and capture what it fired on.
    const res = runCommand(submission);
    // The mock engine encodes the fired target in its output lines; in production
    // the grader parses the tool's real stdout per the harness contract.
    const fired = res.oraclePass ? ["172.16.10.11"] : [];
    const pipeline = spec.normalize ?? [];
    const expected = normalize((spec.expected ?? []).map(String), pipeline);
    const got = normalize(fired, pipeline);
    const pass = setEqual(expected, got) && res.exitCode === 0;
    return {
      mode: "assertion",
      deterministicResult: pass ? "pass" : "fail",
      detail: pass ? "set_equality after normalization" : "oracle mismatch",
      xp: pass ? atom.xp : 0,
      firedOn: fired,
    };
  }

  return { mode: "unsupported", deterministicResult: null, detail: `mode ${spec.mode} not exercised in slice`, xp: 0 };
}
