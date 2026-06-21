import { NextResponse } from "next/server";
import { mentorReply } from "@/lib/server/mentor";
import { HINT_LADDER, type HintRung } from "@/lib/mentor";

/* POST /api/mentor  { atomId, rung, editorBuffer?, terminalTail? }
   Returns the mentor message. The §8.4 refusal stack runs server-side; the
   model is pinned to claude-opus-4-8 but currently answers from the mock. */
export async function POST(req: Request) {
  let body: { atomId?: unknown; rung?: unknown; editorBuffer?: unknown; terminalTail?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
  if (typeof body.atomId !== "string") {
    return NextResponse.json({ error: "atomId (string) required" }, { status: 400 });
  }
  const rung = body.rung as HintRung;
  if (!HINT_LADDER.some((h) => h.rung === rung)) {
    return NextResponse.json({ error: "rung must be nudge|concept|partial|spoiler" }, { status: 400 });
  }
  const result = await mentorReply({
    atomId: body.atomId,
    rung,
    editorBuffer: typeof body.editorBuffer === "string" ? body.editorBuffer : undefined,
    terminalTail: typeof body.terminalTail === "string" ? body.terminalTail : undefined,
  });
  return NextResponse.json(result);
}
