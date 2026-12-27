import { NextResponse } from "next/server";
import { AuthError, requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { awardXp, refillHearts, XP_REWARDS } from "@/lib/gamification";

export async function POST() {
  try {
    const user = await requireUser();
    const db = getDb();
    const hearts = refillHearts(db, user.id);
    const reward = awardXp(db, user.id, "heart_refill", XP_REWARDS.heart_refill);
    return NextResponse.json({ ok: true, hearts, xpAwarded: reward.xpAwarded });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to refill hearts" }, { status: 500 });
  }
}
