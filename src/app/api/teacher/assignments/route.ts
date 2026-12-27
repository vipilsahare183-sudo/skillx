import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { AuthError, requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { createAssignmentSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    if (user.role !== "teacher") {
      return NextResponse.json(
        { error: "Teacher role required." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const parsed = createAssignmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid assignment" },
        { status: 400 }
      );
    }

    const db = getDb();
    const owned = db
      .prepare("SELECT id FROM classes WHERE id = ? AND teacher_id = ?")
      .get(parsed.data.classId, user.id);
    if (!owned) {
      return NextResponse.json({ error: "Class not found" }, { status: 404 });
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO class_assignments (id, class_id, teacher_id, title, lesson_id, due_note, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      parsed.data.classId,
      user.id,
      parsed.data.title,
      parsed.data.lessonId || null,
      parsed.data.dueNote,
      now
    );

    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to create assignment" }, { status: 500 });
  }
}
