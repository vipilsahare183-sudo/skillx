import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { listRoadmapsForUser } from "@/lib/learning-queries";

export async function GET() {
  const user = await getCurrentUser();
  const roadmaps = listRoadmapsForUser(user?.id ?? null);
  return NextResponse.json({
    roadmaps,
    activeRoadmapId: user?.activeRoadmapId ?? null,
  });
}
