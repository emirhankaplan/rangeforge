import { NextResponse } from "next/server";
import { gradeAtom } from "@/lib/server/grader";

/* POST /api/grade  { atomId, submission }
   Oracle harness grading (§9.5 modes 2/3). The deterministic result is
   authoritative; a rubric LLM (when wired) only adds bonus stars. */
export async function POST(req: Request) {
  let body: { atomId?: unknown; submission?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
  if (typeof body.atomId !== "string" || typeof body.submission !== "string") {
    return NextResponse.json({ error: "atomId and submission (strings) required" }, { status: 400 });
  }
  return NextResponse.json(gradeAtom(body.atomId, body.submission));
}
