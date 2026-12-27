import { NextResponse } from "next/server";
import { AuthError, requireUser } from "@/lib/auth";
import { getRoadmapDetail } from "@/lib/learning-queries";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const user = await requireUser();
    const { slug } = await context.params;
    const roadmap = getRoadmapDetail(slug, user.id);
    if (!roadmap) {
      return NextResponse.json({ error: "Roadmap not found" }, { status: 404 });
    }
    return NextResponse.json({
      roadmap,
      isActive: user.activeRoadmapId === roadmap.id,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to load roadmap" }, { status: 500 });
  }
}
