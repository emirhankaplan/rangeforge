import { NextResponse } from "next/server";
import { MENTOR_MODEL } from "@/lib/mentor";
import { LAB_CIDRS } from "@/lib/safety";
import { learnerStats } from "@/lib/content";

/* GET /api/health — liveness + backend posture for the frontend/ops. */
export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "rangeforge-api",
    mentor: { model: MENTOR_MODEL, live: false, note: "mocked — live Claude API not wired yet" },
    labCidrs: LAB_CIDRS,
    content: learnerStats(),
  });
}
