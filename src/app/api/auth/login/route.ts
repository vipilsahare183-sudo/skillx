import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import {
  cookieOptions,
  createSession,
  SESSION_COOKIE_NAME,
  verifyPassword,
} from "@/lib/auth";
import { loginSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const db = getDb();
    const row = db
      .prepare(
        `SELECT u.id, u.email, u.password_hash,
                p.display_name, COALESCE(p.role, 'learner') AS role,
                p.learning_level, p.language, p.onboarding_completed, p.active_roadmap_id,
                COALESCE(p.xp, 0) AS xp, COALESCE(p.streak_days, 0) AS streak_days,
                COALESCE(p.longest_streak, 0) AS longest_streak, COALESCE(p.hearts, 5) AS hearts
         FROM users u
         LEFT JOIN learner_profiles p ON p.user_id = u.id
         WHERE u.email = ?`
      )
      .get(email) as
      | {
          id: string;
          email: string;
          password_hash: string;
          display_name: string | null;
          role: string;
          learning_level: string | null;
          language: string | null;
          onboarding_completed: number | null;
          active_roadmap_id: string | null;
          xp: number;
          streak_days: number;
          longest_streak: number;
          hearts: number;
        }
      | undefined;

    if (!row || !verifyPassword(parsed.data.password, row.password_hash)) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const { token, expiresAt } = createSession(row.id);
    const response = NextResponse.json({
      user: {
        id: row.id,
        email: row.email,
        displayName: row.display_name || "Learner",
        role: row.role === "teacher" ? "teacher" : "learner",
        learningLevel: row.learning_level || "beginner",
        language: row.language === "hi" ? "hi" : "en",
        onboardingCompleted: row.onboarding_completed === 1,
        activeRoadmapId: row.active_roadmap_id ?? null,
        xp: row.xp ?? 0,
        streakDays: row.streak_days ?? 0,
        longestStreak: row.longest_streak ?? 0,
        hearts: row.hearts ?? 5,
      },
    });
    response.cookies.set(SESSION_COOKIE_NAME, token, cookieOptions(expiresAt));
    return response;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Unable to sign in right now." },
      { status: 500 }
    );
  }
}
