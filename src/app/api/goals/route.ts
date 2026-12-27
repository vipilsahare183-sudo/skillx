import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { AuthError, requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { analyzeLearningGoal } from "@/lib/goal-discovery";
import { goalDiscoverySchema } from "@/lib/validation";

export async function GET() {
  try {
    const user = await requireUser();
    const db = getDb();
    const goals = db
      .prepare(
        `SELECT id, raw_goal, identified_skill, experience_level, follow_up_answers_json, recommended_roadmap_id, created_at
         FROM learning_goals WHERE user_id = ? ORDER BY created_at DESC LIMIT 10`
      )
      .all(user.id);
    return NextResponse.json({ goals });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to fetch goals" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const parsed = goalDiscoverySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid goal input" },
        { status: 400 }
      );
    }

    const analysis = analyzeLearningGoal(parsed.data.rawGoal, parsed.data.experienceLevel);
    const db = getDb();
    const now = new Date().toISOString();

    let chosenRoadmapId = analysis.recommendedRoadmapId;
    if (parsed.data.selectRoadmapId) {
      const rm = db
        .prepare("SELECT id FROM roadmaps WHERE id = ? OR slug = ?")
        .get(parsed.data.selectRoadmapId, parsed.data.selectRoadmapId) as
        | { id: string }
        | undefined;
      if (rm) chosenRoadmapId = rm.id;
    }

    const goalId = crypto.randomUUID();
    db.prepare(
      `INSERT INTO learning_goals
        (id, user_id, raw_goal, identified_skill, experience_level, follow_up_answers_json, recommended_roadmap_id, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      goalId,
      user.id,
      parsed.data.rawGoal,
      analysis.identifiedSkill,
      parsed.data.experienceLevel,
      JSON.stringify(parsed.data.followUpAnswers),
      chosenRoadmapId,
      now
    );

    if (parsed.data.selectRoadmapId) {
      db.prepare(
        `UPDATE learner_profiles
         SET active_roadmap_id = ?, learning_level = ?, onboarding_completed = 1, updated_at = ?
         WHERE user_id = ?`
      ).run(chosenRoadmapId, parsed.data.experienceLevel, now, user.id);
    }

    return NextResponse.json({ goalId, analysis, activeRoadmapId: chosenRoadmapId });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to save learning goal" }, { status: 500 });
  }
}
