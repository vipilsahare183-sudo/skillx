import { NextResponse } from "next/server";
import { AuthError, requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { joinClassSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const parsed = joinClassSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid join code" },
        { status: 400 }
      );
    }

    const code = parsed.data.joinCode.toUpperCase();
    const db = getDb();
    const cls = db
      .prepare("SELECT id, name, roadmap_id FROM classes WHERE UPPER(join_code) = ?")
      .get(code) as { id: string; name: string; roadmap_id: string | null } | undefined;

    if (!cls) {
      return NextResponse.json(
        { error: "No class found with that join code." },
        { status: 404 }
      );
    }

    const now = new Date().toISOString();
    db.prepare(
      `INSERT OR IGNORE INTO class_enrollments (class_id, learner_id, joined_at)
       VALUES (?, ?, ?)`
    ).run(cls.id, user.id, now);

    if (cls.roadmap_id && !user.activeRoadmapId) {
      db.prepare(
        "UPDATE learner_profiles SET active_roadmap_id = ?, onboarding_completed = 1, updated_at = ? WHERE user_id = ?"
      ).run(cls.roadmap_id, now, user.id);
    }

    return NextResponse.json({ ok: true, classId: cls.id, className: cls.name });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to join class" }, { status: 500 });
  }
}
