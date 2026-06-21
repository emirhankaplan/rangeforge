import { NextResponse } from "next/server";
import { gradeFlag } from "@/lib/server/grader";

/* POST /api/ctf/submit  { challengeId, flag }
   Flag grading by SHA-256 flagHash equality (§9.5 mode 1), server-side so the
   flag plaintext never has to be trusted on the client. */
export async function POST(req: Request) {
  let body: { challengeId?: unknown; flag?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
  if (typeof body.challengeId !== "string" || typeof body.flag !== "string") {
    return NextResponse.json({ error: "challengeId and flag (strings) required" }, { status: 400 });
  }
  return NextResponse.json(gradeFlag(body.challengeId, body.flag));
}
