/* ════════════════════════════════════════════════════════════════════
   RangeForge — Content Data Model (frontend mirror of PROJECT_PROMPT §11).
   These types are the contract between the (future) NestJS content API and
   the UI. The seed data in ./seed/* implements them for the Bash MVP path.
   Extensible by design: adding a 6th/7th book is new rows, never a schema
   change (PROJECT_PROMPT §2.3, §11).
   ════════════════════════════════════════════════════════════════════ */

export type Language = "bash" | "go" | "python" | "csharp" | "graphql" | "cross";

export type AtomKind =
  | "concept"
  | "command"
  | "codeListing"
  | "toolInvocation"
  | "technique";

export type Difficulty = "beginner" | "intermediate" | "advanced";

/** The four-beat lesson loop (PROJECT_PROMPT §5.1). */
export type LoopBeat = "concept" | "manualDo" | "automate" | "defend";

export type AtomState = "captured" | "in_progress" | "available" | "locked";

export type SkillNodeState = "mastered" | "partially_credited" | "available" | "locked";

/** Deterministic grading mode (PROJECT_PROMPT §9.5). */
export type GradeMode = "flag" | "assertion" | "artifactDiff" | "rubric";

export interface SourceCitation {
  bookSlug: string;
  chapter: number;
  /** listing / figure reference, e.g. "Listing 5-7" */
  listingRef?: string;
}

/** Typed expected-output + normalize pipeline (PROJECT_PROMPT §9.5). */
export interface OracleSpec {
  mode: "assertion" | "flag" | "artifact_diff";
  /** e.g. set_equality | canonical_hash | flag_hash */
  match?: string;
  field?: string;
  expected?: (string | number)[];
  /** normalization pipeline applied before comparison, e.g. ["sort","unique","int"] */
  normalize?: string[];
  flagHash?: string;
  canonicalizer?: string;
  /** for inherently-partial labs */
  threshold?: { min_true_positives?: number; max_false_positives?: number };
}

/** Starter + solution + test-harness triple (object-store refs in prod). */
export interface ArtifactTriple {
  starterRef: string;
  solutionRef: string;
  testHarnessRef: string;
  /** the verbatim starter shown in the editor for the slice */
  starterInline?: string;
}

/** The smallest interactive unit — maps 1:1 to a corpus element (§3.1). */
export interface Atom {
  id: string;
  lessonId: string;
  skillNodeId: string;
  kind: AtomKind;
  title: string;
  sourceCitation: SourceCitation;
  /** the verbatim command/code from the book */
  exactArtifact: string;
  /** starter with blanks the learner completes */
  fillGapVariant?: string;
  triple?: ArtifactTriple;
  oracleSpec: OracleSpec | null; // null for rubric_only
  targetBindingId?: string;
  /** Claude-authored "why" */
  explainer: string;
  /** REQUIRED on offensive atoms — seeds the Path G mirror (§4.7, §5.1) */
  mitigationNote?: string;
  ethicsGateFlag: boolean;
  /** post-exploitation/persistence/evasion/exfil/RAT/driver-BSOD */
  tierUnlockFlag: boolean;
  /** true if it runs on the book's exact tool; false → substitute banner */
  toolVerbatim: boolean;
  gradeOnly: "deterministic" | "rubric_only";
  srsEligible: boolean;
  difficulty: Difficulty;
  state: AtomState;
  xp: number;
}

/** A four-beat lesson. Beats reference atoms by id. */
export interface Lesson {
  id: string;
  chapterId: string;
  title: string;
  order: number;
  /** short module code from the curriculum tables, e.g. "A5" */
  moduleCode: string;
  summary: string;
  /** atoms that make up this lesson, in order */
  atomIds: string[];
  /** the four beats, each a chunk of authored markdown-ish content */
  beats: Record<LoopBeat, LessonBeat>;
}

export interface LessonBeat {
  heading: string;
  /** authored body, lightweight inline-html allowed */
  body: string;
  /** an optional command/code block surfaced in this beat */
  block?: { lang: string; code: string; label?: string };
  /** required danger/defense callout for offensive beats */
  callout?: { kind: CalloutKind; text: string };
}

export type CalloutKind = "note" | "defense" | "warn" | "danger";

export interface Chapter {
  id: string;
  bookSlug: string;
  number: number;
  title: string;
  summary: string;
  order: number;
  lessonIds: string[];
}

export interface Book {
  slug: string;
  title: string;
  author: string;
  language: Language;
  order: number;
  /** total real chapters in the book (coverage denominator) */
  chapterCount: number;
}

/** Cross-language DAG node (§9.1). */
export interface SkillNode {
  id: string;
  label: string;
  language: Language;
  prereqs: string[];
  unlocks: string[];
  isConvergence: boolean;
  partialCreditSiblings: string[];
  partialCreditWeight: number; // [0,1], default 0.5
  state: SkillNodeState;
  /** the lesson/module this node maps to */
  moduleCode?: string;
  /** weaponization nodes require the ethics gate (§9.1) */
  requiresEthicsGate: boolean;
}

/** A learning path = one book/language track (§4). */
export interface LearningPath {
  id: string;
  code: string; // "A".."G"
  title: string;
  language: Language;
  bookSlug?: string;
  blurb: string;
  /** belt / mastery label */
  belt: string;
  moduleCount: number;
  completedModules: number;
}

/** CTF challenge surfaced after a module's lessons (§5.2, §9.5). */
export interface CtfChallenge {
  id: string;
  title: string;
  language: Language;
  category: string;
  points: number;
  difficulty: Difficulty;
  solves: number;
  firstBlood?: { initials: string; handle: string };
  state: AtomState;
  flagFormat: string;
  /** the synthetic flag value (never real) for the local mock grader */
  flagPlain: string;
}

export interface Badge {
  id: string;
  label: string;
  language: Language;
  earned: boolean;
  /** outcome that earns it */
  criterion: string;
}

/** FSRS card state (§5.4, §11) — NOT SM-2. */
export interface SrsCard {
  atomId: string;
  stability: number;
  difficulty: number;
  dueInDays: number;
  reps: number;
  lapses: number;
}
