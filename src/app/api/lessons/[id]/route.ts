import { NextResponse } from "next/server";
import { AuthError, requireUser } from "@/lib/auth";
import { getLessonDetailForUser } from "@/lib/learning-queries";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const lesson = getLessonDetailForUser(id, user.id);
    if (!lesson) {
      return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
    }
    return NextResponse.json({ lesson });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to load lesson" }, { status: 500 });
  }
}
