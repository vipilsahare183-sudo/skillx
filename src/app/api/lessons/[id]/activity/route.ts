import { NextResponse } from "next/server";
import { AuthError, requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { awardXp, XP_REWARDS } from "@/lib/gamification";
import { lessonActivitySchema } from "@/lib/validation";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id: lessonId } = await context.params;
    const body = await request.json();
    const parsed = lessonActivitySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid activity response" },
        { status: 400 }
      );
    }

    const db = getDb();
    const exists = db.prepare("SELECT id FROM lessons WHERE id = ?").get(lessonId);
    if (!exists) {
      return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
    }

    const prev = db
      .prepare(
        "SELECT activity_completed FROM lesson_progress WHERE user_id = ? AND lesson_id = ?"
      )
      .get(user.id, lessonId) as { activity_completed: number } | undefined;

    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO lesson_progress
        (user_id, lesson_id, activity_completed, activity_response, lesson_completed, updated_at)
       VALUES (?, ?, 1, ?, 0, ?)
       ON CONFLICT(user_id, lesson_id) DO UPDATE SET
         activity_completed = 1,
         activity_response = excluded.activity_response,
         updated_at = excluded.updated_at`
    ).run(user.id, lessonId, parsed.data.response, now);

    const reward =
      !prev || prev.activity_completed !== 1
        ? awardXp(db, user.id, "activity", XP_REWARDS.activity, { lessonId })
        : null;

    return NextResponse.json({
      ok: true,
      activityCompleted: true,
      xpAwarded: reward?.xpAwarded ?? 0,
      totalXp: reward?.totalXp,
      streakDays: reward?.streakDays,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to save activity" }, { status: 500 });
  }
}
