import { NextResponse } from "next/server";
import { REGION_LAW } from "@/lib/safety";

/* POST /api/ethics/ack  { region, affirmed, typed }
   Records the authorization affirmation (EthicsGateAck, §12.2). Gates the
   weaponization tier; here it returns the ack record (in production it is
   persisted as a prerequisite edge on tier-unlock atoms). */
export async function POST(req: Request) {
  let body: { region?: unknown; affirmed?: unknown; typed?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
  const region = String(body.region ?? "US");
  const law = REGION_LAW[region] ?? REGION_LAW.US;
  const affirmed = body.affirmed === true;
  const typedOk = String(body.typed ?? "").trim().toUpperCase() === "AUTHORIZED";

  if (!affirmed || !typedOk) {
    return NextResponse.json(
      { accepted: false, reason: "must affirm and type AUTHORIZED", law: law.name },
      { status: 422 },
    );
  }
  return NextResponse.json({
    accepted: true,
    region,
    law: law.name,
    // acceptedAt is stamped server-side in production; omitted here (no Date in build).
    unlocks: ["persistence", "lateral-movement", "exfiltration"],
  });
}
