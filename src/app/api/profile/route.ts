import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { AuthError, requireUser, SESSION_COOKIE_NAME } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getGamificationSummary } from "@/lib/gamification";
import { profileUpdateSchema } from "@/lib/validation";

export async function GET() {
  try {
    const user = await requireUser();
    const db = getDb();
    const goal = db
      .prepare(
        `SELECT id, raw_goal, identified_skill, experience_level, recommended_roadmap_id, created_at
         FROM learning_goals WHERE user_id = ? ORDER BY created_at DESC LIMIT 1`
      )
      .get(user.id);

    const totals = db
      .prepare(
        `SELECT
           (SELECT COUNT(*) FROM lesson_progress WHERE user_id = ? AND lesson_completed = 1) AS lessons_completed,
           (SELECT COUNT(*) FROM lesson_progress WHERE user_id = ? AND activity_completed = 1) AS activities_completed,
           (SELECT COUNT(*) FROM quiz_attempts WHERE user_id = ?) AS quiz_attempts,
           (SELECT COUNT(*) FROM quiz_attempts WHERE user_id = ? AND is_correct = 1) AS quiz_correct,
           (SELECT COUNT(*) FROM project_submissions WHERE user_id = ? AND self_status = 'completed') AS projects_completed`
      )
      .get(user.id, user.id, user.id, user.id, user.id) as {
      lessons_completed: number;
      activities_completed: number;
      quiz_attempts: number;
      quiz_correct: number;
      projects_completed: number;
    };

    return NextResponse.json({
      user,
      latestGoal: goal ?? null,
      totals,
      gamification: getGamificationSummary(db, user.id),
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to load profile" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const parsed = profileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid profile update" },
        { status: 400 }
      );
    }

    const db = getDb();
    if (parsed.data.activeRoadmapId) {
      const rm = db
        .prepare("SELECT id FROM roadmaps WHERE id = ? OR slug = ?")
        .get(parsed.data.activeRoadmapId, parsed.data.activeRoadmapId) as
        | { id: string }
        | undefined;
      if (!rm) {
        return NextResponse.json({ error: "Roadmap not found" }, { status: 404 });
      }
      parsed.data.activeRoadmapId = rm.id;
    }

    const now = new Date().toISOString();
    db.prepare(
      `UPDATE learner_profiles
       SET
         display_name = COALESCE(?, display_name),
         role = COALESCE(?, role),
         learning_level = COALESCE(?, learning_level),
         language = COALESCE(?, language),
         active_roadmap_id = COALESCE(?, active_roadmap_id),
         onboarding_completed = COALESCE(?, onboarding_completed),
         updated_at = ?
       WHERE user_id = ?`
    ).run(
      parsed.data.displayName ?? null,
      parsed.data.role ?? null,
      parsed.data.learningLevel ?? null,
      parsed.data.language ?? null,
      parsed.data.activeRoadmapId ?? null,
      parsed.data.onboardingCompleted === undefined
        ? null
        : parsed.data.onboardingCompleted
          ? 1
          : 0,
      now,
      user.id
    );

    const updated = await requireUser();
    return NextResponse.json({ user: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const user = await requireUser();
    const db = getDb();
    db.prepare("DELETE FROM users WHERE id = ?").run(user.id);

    const store = await cookies();
    const token = store.get(SESSION_COOKIE_NAME)?.value;
    if (token) {
      db.prepare("DELETE FROM sessions WHERE user_id = ?").run(user.id);
    }

    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE_NAME, "", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      expires: new Date(0),
    });
    return response;
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to delete account" }, { status: 500 });
  }
}
