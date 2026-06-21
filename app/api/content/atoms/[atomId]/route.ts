import { NextResponse } from "next/server";
import { getAtom, getLesson } from "@/lib/content";

/* GET /api/content/atoms/:atomId
   Serves the atom + its parent lesson from the content graph (stands in for
   the NestJS content API over Postgres). */
export async function GET(_req: Request, { params }: { params: { atomId: string } }) {
  const atom = getAtom(params.atomId);
  if (!atom) return NextResponse.json({ error: "atom not found" }, { status: 404 });
  const lesson = getLesson(atom.lessonId) ?? null;
  // Never leak grading internals to the client.
  const { oracleSpec, ...safeAtom } = atom;
  return NextResponse.json({ atom: safeAtom, lesson, gradeable: oracleSpec !== null });
}
