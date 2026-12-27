import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { AuthError, requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { createClassSchema } from "@/lib/validation";

function generateJoinCode(): string {
  const digits = crypto.randomInt(1000, 9999);
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const a = chars[crypto.randomInt(0, chars.length)];
  const b = chars[crypto.randomInt(0, chars.length)];
  return `SX-${a}${b}${digits}`;
}

export async function GET() {
  try {
    const user = await requireUser();
    if (user.role !== "teacher") {
      return NextResponse.json(
        { error: "Teacher role required to access Teacher Studio." },
        { status: 403 }
      );
    }

    const db = getDb();
    const classes = db
      .prepare(
        `SELECT c.id, c.name, c.join_code, c.roadmap_id, c.created_at,
                r.title_en AS roadmap_title_en, r.title_hi AS roadmap_title_hi
         FROM classes c
         LEFT JOIN roadmaps r ON r.id = c.roadmap_id
         WHERE c.teacher_id = ?
         ORDER BY c.created_at DESC`
      )
      .all(user.id) as Array<Record<string, string | null>>;

    const enriched = classes.map((c) => {
      // Strictly anonymized learner progress: NO email, NO password, NO private mentor chats!
      const learners = db
        .prepare(
          `SELECT
             p.display_name,
             COALESCE(p.xp, 0) AS xp,
             COALESCE(p.streak_days, 0) AS streak_days,
             (SELECT COUNT(*) FROM lesson_progress lp WHERE lp.user_id = ce.learner_id AND lp.lesson_completed = 1) AS lessons_completed,
             (SELECT COUNT(*) FROM project_submissions ps WHERE ps.user_id = ce.learner_id AND ps.self_status = 'completed') AS projects_completed
           FROM class_enrollments ce
           JOIN learner_profiles p ON p.user_id = ce.learner_id
           WHERE ce.class_id = ?
           ORDER BY p.xp DESC`
        )
        .all(c.id as string);

      const assignments = db
        .prepare(
          `SELECT ca.id, ca.title, ca.lesson_id, ca.due_note, ca.created_at,
                  l.title_en AS lesson_title_en, l.title_hi AS lesson_title_hi
           FROM class_assignments ca
           LEFT JOIN lessons l ON l.id = ca.lesson_id
           WHERE ca.class_id = ? AND ca.teacher_id = ?
           ORDER BY ca.created_at DESC`
        )
        .all(c.id as string, user.id);

      return {
        id: c.id,
        name: c.name,
        joinCode: c.join_code,
        roadmapId: c.roadmap_id,
        roadmapTitleEn: c.roadmap_title_en,
        roadmapTitleHi: c.roadmap_title_hi,
        createdAt: c.created_at,
        learners,
        assignments,
      };
    });

    const lessons = db
      .prepare(
        `SELECT l.id, l.title_en, l.title_hi, r.title_en AS roadmap_title
         FROM lessons l
         JOIN modules m ON m.id = l.module_id
         JOIN roadmap_stages s ON s.id = m.stage_id
         JOIN roadmaps r ON r.id = s.roadmap_id
         ORDER BY r.id, s.order_index, m.order_index, l.order_index`
      )
      .all();

    return NextResponse.json({ classes: enriched, availableLessons: lessons });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to load classes" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    if (user.role !== "teacher") {
      return NextResponse.json(
        { error: "Teacher role required to create classes." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const parsed = createClassSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid class data" },
        { status: 400 }
      );
    }

    const db = getDb();
    let roadmapId: string | null = null;
    if (parsed.data.roadmapId) {
      const rm = db
        .prepare("SELECT id FROM roadmaps WHERE id = ? OR slug = ?")
        .get(parsed.data.roadmapId, parsed.data.roadmapId) as
        | { id: string }
        | undefined;
      roadmapId = rm?.id ?? null;
    }

    const classId = crypto.randomUUID();
    const joinCode = generateJoinCode();
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO classes (id, teacher_id, name, join_code, roadmap_id, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(classId, user.id, parsed.data.name, joinCode, roadmapId, now);

    return NextResponse.json(
      { ok: true, id: classId, name: parsed.data.name, joinCode },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to create class" }, { status: 500 });
  }
}
