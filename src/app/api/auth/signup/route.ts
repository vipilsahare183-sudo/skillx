import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import {
  cookieOptions,
  createSession,
  hashPassword,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";
import { signupSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const db = getDb();
    const existing = db
      .prepare("SELECT id FROM users WHERE email = ?")
      .get(email) as { id: string } | undefined;

    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const userId = crypto.randomUUID();
    const now = new Date().toISOString();
    const passwordHash = hashPassword(parsed.data.password);
    const role = parsed.data.role === "teacher" ? "teacher" : "learner";

    db.prepare(
      "INSERT INTO users (id, email, password_hash, created_at) VALUES (?, ?, ?, ?)"
    ).run(userId, email, passwordHash, now);

    db.prepare(
      `INSERT INTO learner_profiles
        (user_id, display_name, role, learning_level, language, onboarding_completed, active_roadmap_id, xp, streak_days, longest_streak, hearts, updated_at)
       VALUES (?, ?, ?, 'beginner', ?, ?, NULL, 0, 0, 0, 5, ?)`
    ).run(userId, parsed.data.displayName, role, parsed.data.language, role === "teacher" ? 1 : 0, now);

    const { token, expiresAt } = createSession(userId);
    const response = NextResponse.json(
      {
        user: {
          id: userId,
          email,
          displayName: parsed.data.displayName,
          role,
          learningLevel: "beginner",
          language: parsed.data.language,
          onboardingCompleted: role === "teacher",
          activeRoadmapId: null,
          xp: 0,
          streakDays: 0,
          longestStreak: 0,
          hearts: 5,
        },
      },
      { status: 201 }
    );
    response.cookies.set(SESSION_COOKIE_NAME, token, cookieOptions(expiresAt));
    return response;
  } catch (err) {
    console.error("Signup error:", err);
    return NextResponse.json(
      { error: "Unable to create account right now." },
      { status: 500 }
    );
  }
}
