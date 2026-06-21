import type { Atom, Chapter, Lesson } from "./types";
import { bashAtoms, bashChapters, bashLessons } from "./seed/bash";
import { bashAdvAtoms, bashAdvChapters, bashAdvLessons } from "./seed/bash-advanced";
import { goAtoms, goChapters, goLessons } from "./seed/go";
import { graphqlAtoms, graphqlChapters, graphqlLessons } from "./seed/graphql";
import { csharpAtoms, csharpChapters, csharpLessons } from "./seed/csharp";
import { pythonAtoms, pythonChapters, pythonLessons } from "./seed/python";
import { capstoneAtoms, capstoneChapters, capstoneLessons } from "./seed/capstone";
import { blueteamAtoms, blueteamChapters, blueteamLessons } from "./seed/blueteam";
import {
  badges,
  books,
  ctfChallenges,
  paths,
  skillTree,
  srsCards,
} from "./seed/platform";

/* Aggregated content graph + selectors. In production these resolve against
   the NestJS content API / Postgres; here they read the in-repo seed.
   Five fully-authored book paths (Bash A1–A13, Go B1–B14, GraphQL C1–C10,
   C# D1–D14, Python E1–E12) — adding a 6th/7th book is one more import. */

export const allChapters: Chapter[] = [
  ...bashChapters,
  ...bashAdvChapters,
  ...goChapters,
  ...graphqlChapters,
  ...csharpChapters,
  ...pythonChapters,
  ...capstoneChapters,
  ...blueteamChapters,
];
export const allLessons: Lesson[] = [
  ...bashLessons,
  ...bashAdvLessons,
  ...goLessons,
  ...graphqlLessons,
  ...csharpLessons,
  ...pythonLessons,
  ...capstoneLessons,
  ...blueteamLessons,
];
export const allAtoms: Atom[] = [
  ...bashAtoms,
  ...bashAdvAtoms,
  ...goAtoms,
  ...graphqlAtoms,
  ...csharpAtoms,
  ...pythonAtoms,
  ...capstoneAtoms,
  ...blueteamAtoms,
];

export { badges, books, ctfChallenges, paths, skillTree, srsCards };

export function getLesson(id: string): Lesson | undefined {
  return allLessons.find((l) => l.id === id);
}

export function getAtom(id: string): Atom | undefined {
  return allAtoms.find((a) => a.id === id);
}

export function atomsForLesson(lessonId: string): Atom[] {
  return allAtoms.filter((a) => a.lessonId === lessonId);
}

export function getChapter(id: string): Chapter | undefined {
  return allChapters.find((c) => c.id === id);
}

export function getPath(code: string) {
  return paths.find((p) => p.code === code.toUpperCase());
}

/** Resolve a curriculum module code (e.g. "A5") to a fully-authored lesson, if one exists. */
export function lessonByModule(moduleCode: string): Lesson | undefined {
  return allLessons.find((l) => l.moduleCode === moduleCode);
}

/** The atom URL to open for a lesson (its first atom). */
export function openAtomForLesson(lesson: Lesson): string | undefined {
  return lesson.atomIds[0];
}

/** Per-book coverage matrix (PROJECT_PROMPT §3.3) — the real Definition-of-Done gate. */
export function coverageFor(bookSlug: string) {
  const book = books.find((b) => b.slug === bookSlug);
  const chapters = allChapters.filter((c) => c.bookSlug === bookSlug);
  const lessons = allLessons.filter((l) =>
    chapters.some((c) => c.id === l.chapterId),
  );
  const atoms = allAtoms.filter((a) => a.sourceCitation.bookSlug === bookSlug);
  const buildAtoms = atoms.filter((a) => a.kind === "codeListing");
  const gradedBuilds = buildAtoms.filter((a) => a.triple);
  return {
    book,
    chaptersCovered: chapters.length,
    chaptersTotal: book?.chapterCount ?? chapters.length,
    lessons: lessons.length,
    atoms: atoms.length,
    buildAtoms: buildAtoms.length,
    gradedBuilds: gradedBuilds.length,
  };
}

/** Totals for the dashboard header. */
export function learnerStats() {
  const captured = allAtoms.filter((a) => a.state === "captured");
  const xp = captured.reduce((sum, a) => sum + a.xp, 0) + 250; // + first CTF capture
  return {
    xp,
    atomsCaptured: captured.length,
    atomsTotal: allAtoms.length,
    badgesEarned: badges.filter((b) => b.earned).length,
    srsDue: srsCards.filter((c) => c.dueInDays === 0).length,
  };
}
