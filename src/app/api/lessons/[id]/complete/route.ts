import { NextResponse } from "next/server";
import { AuthError, requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { awardXp, XP_REWARDS } from "@/lib/gamification";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id: lessonId } = await context.params;
    const db = getDb();

    const exists = db.prepare("SELECT id FROM lessons WHERE id = ?").get(lessonId);
    if (!exists) {
      return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
    }

    const prog = db
      .prepare(
        "SELECT activity_completed, lesson_completed FROM lesson_progress WHERE user_id = ? AND lesson_id = ?"
      )
      .get(user.id, lessonId) as
      | { activity_completed: number; lesson_completed: number }
      | undefined;

    if (!prog || prog.activity_completed !== 1) {
      return NextResponse.json(
        { error: "Please complete the practical activity first." },
        { status: 400 }
      );
    }

    const quizTotal = db
      .prepare("SELECT COUNT(*) AS count FROM quiz_questions WHERE lesson_id = ?")
      .get(lessonId) as { count: number };

    if (quizTotal.count > 0) {
      const answered = db
        .prepare(
          "SELECT COUNT(DISTINCT question_id) AS count FROM quiz_attempts WHERE user_id = ? AND lesson_id = ?"
        )
        .get(user.id, lessonId) as { count: number };
      if (answered.count < quizTotal.count) {
        return NextResponse.json(
          { error: "Please attempt all knowledge-check questions before completing." },
          { status: 400 }
        );
      }
    }

    const now = new Date().toISOString();
    db.prepare(
      `UPDATE lesson_progress
       SET lesson_completed = 1, completed_at = ?, updated_at = ?
       WHERE user_id = ? AND lesson_id = ?`
    ).run(now, now, user.id, lessonId);

    const reward =
      prog.lesson_completed !== 1
        ? awardXp(db, user.id, "lesson_complete", XP_REWARDS.lesson_complete, { lessonId })
        : null;

    return NextResponse.json({
      ok: true,
      lessonCompleted: true,
      completedAt: now,
      xpAwarded: reward?.xpAwarded ?? 0,
      totalXp: reward?.totalXp,
      streakDays: reward?.streakDays,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to complete lesson" }, { status: 500 });
  }
}
