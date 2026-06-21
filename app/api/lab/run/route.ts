import { NextResponse } from "next/server";
import { runCommand } from "@/lib/lab";

/* POST /api/lab/run  { command: string }
   The server-side enforcement point (PROJECT_PROMPT §8.4): every command is
   scope-gated here before it "runs". In production this dispatches to the Go
   control-plane / sandbox; the slice runs the deterministic mock engine. */
export async function POST(req: Request) {
  let body: { command?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
  if (typeof body.command !== "string") {
    return NextResponse.json({ error: "command (string) required" }, { status: 400 });
  }
  const result = runCommand(body.command);
  return NextResponse.json(result);
}
