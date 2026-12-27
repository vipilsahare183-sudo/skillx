import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { AuthError, requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { awardXp, XP_REWARDS } from "@/lib/gamification";
import { projectSubmitSchema } from "@/lib/validation";

export async function GET() {
  try {
    const user = await requireUser();
    const db = getDb();
    const rows = db
      .prepare(
        `SELECT
           p.*,
           r.slug AS roadmap_slug, r.title_en AS roadmap_title_en, r.title_hi AS roadmap_title_hi,
           ps.checked_items_json, ps.explanation, ps.self_status, ps.feedback_text, ps.updated_at AS submission_updated_at
         FROM projects p
         JOIN roadmaps r ON r.id = p.roadmap_id
         LEFT JOIN project_submissions ps ON ps.project_id = p.id AND ps.user_id = ?
         ORDER BY CASE WHEN r.id = ? THEN 0 ELSE 1 END, p.id`
      )
      .all(user.id, user.activeRoadmapId ?? "") as Array<Record<string, string | null>>;

    const projects = rows.map((row) => ({
      id: row.id,
      roadmapId: row.roadmap_id,
      roadmapSlug: row.roadmap_slug,
      roadmapTitleEn: row.roadmap_title_en,
      roadmapTitleHi: row.roadmap_title_hi,
      isActiveRoadmap: row.roadmap_id === user.activeRoadmapId,
      slug: row.slug,
      titleEn: row.title_en,
      titleHi: row.title_hi,
      descriptionEn: row.description_en,
      descriptionHi: row.description_hi,
      expectedOutcomeEn: row.expected_outcome_en,
      expectedOutcomeHi: row.expected_outcome_hi,
      instructions: JSON.parse(row.instructions_json || "[]") as Array<{
        en: string;
        hi: string;
      }>,
      checklist: JSON.parse(row.checklist_json || "[]") as Array<{
        id: string;
        en: string;
        hi: string;
      }>,
      criteria: JSON.parse(row.criteria_json || "[]") as Array<{
        en: string;
        hi: string;
      }>,
      submission: {
        checkedItems: JSON.parse(row.checked_items_json || "[]") as string[],
        explanation: row.explanation ?? "",
        status: row.self_status ?? "not-started",
        feedback: row.feedback_text ?? "",
        updatedAt: row.submission_updated_at ?? null,
      },
    }));

    return NextResponse.json({ projects });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to load projects" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const projectId = typeof body?.projectId === "string" ? body.projectId : "";
    const parsed = projectSubmitSchema.safeParse(body);
    if (!projectId || !parsed.success) {
      return NextResponse.json(
        { error: parsed.success ? "Project ID required" : parsed.error.issues[0]?.message },
        { status: 400 }
      );
    }

    const db = getDb();
    const project = db
      .prepare("SELECT id, checklist_json FROM projects WHERE id = ?")
      .get(projectId) as { id: string; checklist_json: string } | undefined;
    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const prevSub = db
      .prepare(
        "SELECT self_status FROM project_submissions WHERE user_id = ? AND project_id = ?"
      )
      .get(user.id, project.id) as { self_status: string } | undefined;

    const checklist = JSON.parse(project.checklist_json) as Array<{ id: string }>;
    const validIds = new Set(checklist.map((c) => c.id));
    const filteredChecked = Array.from(
      new Set(parsed.data.checkedItems.filter((id) => validIds.has(id)))
    );

    if (parsed.data.status === "completed") {
      if (filteredChecked.length < checklist.length) {
        return NextResponse.json(
          { error: "Check off all checklist items before marking the project complete." },
          { status: 400 }
        );
      }
      if (parsed.data.explanation.trim().length < 20) {
        return NextResponse.json(
          { error: "Please write a brief explanation (at least 20 characters) of what you built and tested." },
          { status: 400 }
        );
      }
    }

    const doneRatio =
      checklist.length > 0 ? `${filteredChecked.length}/${checklist.length}` : "0/0";
    const feedback =
      parsed.data.status === "completed"
        ? `Checklist completed (${doneRatio}) with your written reflection saved. Honest note: this is self-verified completion — SkillX MVP does not automatically inspect external code or files.`
        : `Draft saved (${doneRatio} checklist items checked). Keep going and add a short explanation of what you tested when ready.`;

    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO project_submissions
        (id, user_id, project_id, checked_items_json, explanation, self_status, feedback_text, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id, project_id) DO UPDATE SET
         checked_items_json = excluded.checked_items_json,
         explanation = excluded.explanation,
         self_status = excluded.self_status,
         feedback_text = excluded.feedback_text,
         updated_at = excluded.updated_at`
    ).run(
      crypto.randomUUID(),
      user.id,
      project.id,
      JSON.stringify(filteredChecked),
      parsed.data.explanation,
      parsed.data.status,
      feedback,
      now
    );

    const reward =
      parsed.data.status === "completed" && prevSub?.self_status !== "completed"
        ? awardXp(db, user.id, "project_complete", XP_REWARDS.project_complete, {
            projectId: project.id,
          })
        : null;

    return NextResponse.json({
      ok: true,
      xpAwarded: reward?.xpAwarded ?? 0,
      submission: {
        checkedItems: filteredChecked,
        explanation: parsed.data.explanation,
        status: parsed.data.status,
        feedback,
        updatedAt: now,
      },
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to save project" }, { status: 500 });
  }
}
