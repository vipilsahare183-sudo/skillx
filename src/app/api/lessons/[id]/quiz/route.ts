import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { AuthError, requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { awardXp, deductHeart, XP_REWARDS } from "@/lib/gamification";
import { quizSubmitSchema } from "@/lib/validation";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id: lessonId } = await context.params;
    const body = await request.json();
    const parsed = quizSubmitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid quiz submission" },
        { status: 400 }
      );
    }

    const db = getDb();
    const questions = db
      .prepare(
        `SELECT id, correct_index, explanation_en, explanation_hi
         FROM quiz_questions WHERE lesson_id = ?`
      )
      .all(lessonId) as Array<{
      id: string;
      correct_index: number;
      explanation_en: string;
      explanation_hi: string;
    }>;

    if (questions.length === 0) {
      return NextResponse.json({ error: "No quiz found for this lesson" }, { status: 404 });
    }

    const qMap = new Map(questions.map((q) => [q.id, q]));
    const now = new Date().toISOString();
    const insertAttempt = db.prepare(
      `INSERT INTO quiz_attempts (id, user_id, lesson_id, question_id, selected_index, is_correct, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );

    const results = [];
    let correctCount = 0;
    let xpEarned = 0;
    let heartsLeft = user.hearts;

    for (const ans of parsed.data.answers) {
      const q = qMap.get(ans.questionId);
      if (!q) continue;
      const isCorrect = ans.selectedIndex === q.correct_index;
      if (isCorrect) {
        correctCount += 1;
        const r = awardXp(db, user.id, "quiz_correct", XP_REWARDS.quiz_correct, {
          lessonId,
          questionId: q.id,
        });
        xpEarned += r.xpAwarded;
      } else {
        heartsLeft = deductHeart(db, user.id);
      }

      insertAttempt.run(
        crypto.randomUUID(),
        user.id,
        lessonId,
        q.id,
        ans.selectedIndex,
        isCorrect ? 1 : 0,
        now
      );
      results.push({
        questionId: q.id,
        selectedIndex: ans.selectedIndex,
        correctIndex: q.correct_index,
        isCorrect,
        explanationEn: q.explanation_en,
        explanationHi: q.explanation_hi,
      });
    }

    const total = questions.length;
    const scorePercent = Math.round((correctCount / total) * 100);
    const recommendation =
      scorePercent === 100
        ? "ready"
        : scorePercent >= 50
          ? "review-wrong"
          : "revise-lesson";

    return NextResponse.json({
      results,
      correctCount,
      total,
      scorePercent,
      recommendation,
      xpAwarded: xpEarned,
      hearts: heartsLeft,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to submit quiz" }, { status: 500 });
  }
}
