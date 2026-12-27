import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getDb } from "./db";

export const SESSION_COOKIE_NAME = "skillx_session";
const SESSION_TTL_DAYS = 14;

export type UserRole = "learner" | "teacher";

export type SafeUser = {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  learningLevel: "beginner" | "some-experience" | "intermediate";
  language: "en" | "hi";
  onboardingCompleted: boolean;
  activeRoadmapId: string | null;
  xp: number;
  streakDays: number;
  longestStreak: number;
  hearts: number;
};

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, originalHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, "hex");
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

function hashSessionToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function createSession(userId: string): { token: string; expiresAt: Date } {
  const db = getDb();
  const token = crypto.randomBytes(32).toString("base64url");
  const tokenHash = hashSessionToken(token);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);

  db.prepare("DELETE FROM sessions WHERE expires_at < ?").run(now.toISOString());

  db.prepare(
    "INSERT INTO sessions (id, user_id, token_hash, expires_at, created_at) VALUES (?, ?, ?, ?, ?)"
  ).run(
    crypto.randomUUID(),
    userId,
    tokenHash,
    expiresAt.toISOString(),
    now.toISOString()
  );

  return { token, expiresAt };
}

export function deleteSessionByToken(token: string): void {
  const db = getDb();
  db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashSessionToken(token));
}

export function cookieOptions(expiresAt: Date) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    expires: expiresAt,
    secure: process.env.COOKIE_SECURE === "true",
  };
}

export function getUserBySessionToken(token: string | undefined | null): SafeUser | null {
  if (!token) return null;
  const db = getDb();
  const tokenHash = hashSessionToken(token);
  const nowIso = new Date().toISOString();

  const row = db
    .prepare(
      `SELECT
         u.id,
         u.email,
         COALESCE(p.display_name, '') AS display_name,
         COALESCE(p.role, 'learner') AS role,
         COALESCE(p.learning_level, 'beginner') AS learning_level,
         COALESCE(p.language, 'en') AS language,
         COALESCE(p.onboarding_completed, 0) AS onboarding_completed,
         p.active_roadmap_id,
         COALESCE(p.xp, 0) AS xp,
         COALESCE(p.streak_days, 0) AS streak_days,
         COALESCE(p.longest_streak, 0) AS longest_streak,
         COALESCE(p.hearts, 5) AS hearts
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       LEFT JOIN learner_profiles p ON p.user_id = u.id
       WHERE s.token_hash = ? AND s.expires_at > ?`
    )
    .get(tokenHash, nowIso) as
    | {
        id: string;
        email: string;
        display_name: string;
        role: string;
        learning_level: string;
        language: string;
        onboarding_completed: number;
        active_roadmap_id: string | null;
        xp: number;
        streak_days: number;
        longest_streak: number;
        hearts: number;
      }
    | undefined;

  if (!row) return null;

  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name || "Learner",
    role: row.role === "teacher" ? "teacher" : "learner",
    learningLevel:
      row.learning_level === "intermediate" || row.learning_level === "some-experience"
        ? row.learning_level
        : "beginner",
    language: row.language === "hi" ? "hi" : "en",
    onboardingCompleted: row.onboarding_completed === 1,
    activeRoadmapId: row.active_roadmap_id ?? null,
    xp: row.xp ?? 0,
    streakDays: row.streak_days ?? 0,
    longestStreak: row.longest_streak ?? 0,
    hearts: row.hearts ?? 5,
  };
}

export async function getCurrentUser(): Promise<SafeUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  return getUserBySessionToken(token);
}

export async function requireUser(): Promise<SafeUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new AuthError("Authentication required");
  }
  return user;
}

export class AuthError extends Error {
  status = 401;
  constructor(message = "Unauthorized") {
    super(message);
    this.name = "AuthError";
  }
}
