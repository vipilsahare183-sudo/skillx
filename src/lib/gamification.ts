import crypto from "node:crypto";
import type { DatabaseSync } from "node:sqlite";

export const XP_REWARDS = {
  activity: 15,
  quiz_correct: 15,
  lesson_complete: 50,
  project_complete: 100,
  mentor_ask: 5,
  heart_refill: 5,
} as const;

export const MAX_HEARTS = 5;

const LEVELS = [
  { level: 1, titleEn: "Explorer", titleHi: "खोजकर्ता", minXp: 0, maxXp: 99 },
  { level: 2, titleEn: "Builder", titleHi: "निर्माता", minXp: 100, maxXp: 249 },
  { level: 3, titleEn: "Maker", titleHi: "मेकर", minXp: 250, maxXp: 449 },
  { level: 4, titleEn: "Innovator", titleHi: "इनोवेटर", minXp: 450, maxXp: 699 },
  { level: 5, titleEn: "Architect", titleHi: "आर्किटेक्ट", minXp: 700, maxXp: 999 },
  { level: 6, titleEn: "Master", titleHi: "मास्टर", minXp: 1000, maxXp: 99999 },
];

export function getLevelInfo(xp: number) {
  const safeXp = Math.max(0, xp);
  const current =
    LEVELS.find((l) => safeXp >= l.minXp && safeXp <= l.maxXp) ||
    LEVELS[LEVELS.length - 1];
  const next = LEVELS.find((l) => l.level === current.level + 1) ?? null;
  const span = next ? next.minXp - current.minXp : 1;
  const progress = next
    ? Math.min(100, Math.round(((safeXp - current.minXp) / span) * 100))
    : 100;

  return {
    level: current.level,
    titleEn: current.titleEn,
    titleHi: current.titleHi,
    xp: safeXp,
    nextLevelXp: next ? next.minXp : safeXp,
    progressPercent: progress,
  };
}

function todayKey(d = new Date()): string {
  return d.toISOString().slice(0, 10);
}

function yesterdayKey(): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - 1);
  return todayKey(d);
}

export function awardXp(
  db: DatabaseSync,
  userId: string,
  eventType: keyof typeof XP_REWARDS,
  points: number,
  meta: Record<string, string | number | boolean> = {}
) {
  const now = new Date().toISOString();
  const today = todayKey();
  const yest = yesterdayKey();

  const row = db
    .prepare(
      "SELECT xp, streak_days, longest_streak, last_active_date, hearts FROM learner_profiles WHERE user_id = ?"
    )
    .get(userId) as
    | {
        xp: number;
        streak_days: number;
        longest_streak: number;
        last_active_date: string | null;
        hearts: number;
      }
    | undefined;

  if (!row) return { xpAwarded: 0, totalXp: 0, streakDays: 0, hearts: MAX_HEARTS };

  let nextStreak = row.streak_days || 0;
  if (row.last_active_date === today) {
    nextStreak = Math.max(1, nextStreak);
  } else if (row.last_active_date === yest) {
    nextStreak = nextStreak + 1;
  } else {
    nextStreak = 1;
  }

  const nextLongest = Math.max(row.longest_streak || 0, nextStreak);
  const nextXp = (row.xp || 0) + points;

  db.prepare(
    `UPDATE learner_profiles
     SET xp = ?, streak_days = ?, longest_streak = ?, last_active_date = ?, updated_at = ?
     WHERE user_id = ?`
  ).run(nextXp, nextStreak, nextLongest, today, now, userId);

  db.prepare(
    `INSERT INTO xp_events (id, user_id, event_type, points, meta_json, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(crypto.randomUUID(), userId, eventType, points, JSON.stringify(meta), now);

  return {
    xpAwarded: points,
    totalXp: nextXp,
    streakDays: nextStreak,
    hearts: row.hearts ?? MAX_HEARTS,
  };
}

export function deductHeart(db: DatabaseSync, userId: string): number {
  const row = db
    .prepare("SELECT hearts FROM learner_profiles WHERE user_id = ?")
    .get(userId) as { hearts: number } | undefined;
  const next = Math.max(0, (row?.hearts ?? MAX_HEARTS) - 1);
  db.prepare("UPDATE learner_profiles SET hearts = ?, updated_at = ? WHERE user_id = ?").run(
    next,
    new Date().toISOString(),
    userId
  );
  return next;
}

export function refillHearts(db: DatabaseSync, userId: string): number {
  db.prepare("UPDATE learner_profiles SET hearts = ?, updated_at = ? WHERE user_id = ?").run(
    MAX_HEARTS,
    new Date().toISOString(),
    userId
  );
  return MAX_HEARTS;
}

export function getGamificationSummary(db: DatabaseSync, userId: string) {
  const profile = db
    .prepare(
      `SELECT COALESCE(xp, 0) AS xp,
              COALESCE(streak_days, 0) AS streak_days,
              COALESCE(longest_streak, 0) AS longest_streak,
              COALESCE(hearts, 5) AS hearts
       FROM learner_profiles WHERE user_id = ?`
    )
    .get(userId) as
    | { xp: number; streak_days: number; longest_streak: number; hearts: number }
    | undefined;

  const xp = profile?.xp ?? 0;
  const streakDays = profile?.streak_days ?? 0;
  const longestStreak = profile?.longest_streak ?? 0;
  const hearts = profile?.hearts ?? MAX_HEARTS;
  const todayPrefix = `${todayKey()}%`;

  const todayStats = db
    .prepare(
      `SELECT
         COALESCE(SUM(CASE WHEN event_type = 'lesson_complete' THEN 1 ELSE 0 END), 0) AS lessons_today,
         COALESCE(SUM(CASE WHEN event_type = 'quiz_correct' THEN 1 ELSE 0 END), 0) AS quiz_today,
         COALESCE(SUM(points), 0) AS xp_today
       FROM xp_events
       WHERE user_id = ? AND created_at LIKE ?`
    )
    .get(userId, todayPrefix) as {
    lessons_today: number;
    quiz_today: number;
    xp_today: number;
  };

  const totals = db
    .prepare(
      `SELECT
         (SELECT COUNT(*) FROM lesson_progress WHERE user_id = ? AND lesson_completed = 1) AS lessons_done,
         (SELECT COUNT(*) FROM project_submissions WHERE user_id = ? AND self_status = 'completed') AS projects_done,
         (SELECT COUNT(*) FROM quiz_attempts WHERE user_id = ? AND is_correct = 1) AS quiz_correct,
         (SELECT COUNT(*) FROM ai_messages WHERE user_id = ? AND role = 'user') AS mentor_asks`
    )
    .get(userId, userId, userId, userId) as {
    lessons_done: number;
    projects_done: number;
    quiz_correct: number;
    mentor_asks: number;
  };

  const quests = [
    {
      id: "q-xp",
      titleEn: "Earn 40 XP today",
      titleHi: "आज 40 XP कमाएं",
      current: Math.min(40, todayStats.xp_today),
      target: 40,
      done: todayStats.xp_today >= 40,
    },
    {
      id: "q-lesson",
      titleEn: "Complete 1 lesson",
      titleHi: "1 पाठ पूरा करें",
      current: Math.min(1, todayStats.lessons_today),
      target: 1,
      done: todayStats.lessons_today >= 1,
    },
    {
      id: "q-quiz",
      titleEn: "Get 2 quiz answers right",
      titleHi: "2 क्विज़ उत्तर सही करें",
      current: Math.min(2, todayStats.quiz_today),
      target: 2,
      done: todayStats.quiz_today >= 2,
    },
  ];

  const badges = [
    {
      id: "b-first",
      icon: "rocket",
      titleEn: "First Step",
      titleHi: "पहला कदम",
      descEn: "Finish your first lesson",
      descHi: "पहला पाठ पूरा करें",
      unlocked: totals.lessons_done >= 1,
    },
    {
      id: "b-streak",
      icon: "flame",
      titleEn: "On Fire",
      titleHi: "निरंतरता",
      descEn: "Reach a 3-day streak",
      descHi: "3 दिन की स्ट्रीक बनाएं",
      unlocked: longestStreak >= 3,
    },
    {
      id: "b-quiz",
      icon: "target",
      titleEn: "Sharp Mind",
      titleHi: "तेज़ दिमाग",
      descEn: "Answer 3 quizzes correctly",
      descHi: "3 क्विज़ सही करें",
      unlocked: totals.quiz_correct >= 3,
    },
    {
      id: "b-project",
      icon: "trophy",
      titleEn: "Project Builder",
      titleHi: "प्रोजेक्ट बिल्डर",
      descEn: "Complete a practical project",
      descHi: "एक प्रोजेक्ट पूरा करें",
      unlocked: totals.projects_done >= 1,
    },
    {
      id: "b-mentor",
      icon: "sparkles",
      titleEn: "Curious Mind",
      titleHi: "जिज्ञासु छात्र",
      descEn: "Ask the AI Mentor a question",
      descHi: "AI मेंटर से सवाल पूछें",
      unlocked: totals.mentor_asks >= 1,
    },
    {
      id: "b-xp",
      icon: "crown",
      titleEn: "Rising Star",
      titleHi: "उभरता सितारा",
      descEn: "Reach 100+ XP (Level 2)",
      descHi: "100+ XP तक पहुंचें",
      unlocked: xp >= 100,
    },
  ];

  return {
    xp,
    streakDays,
    longestStreak,
    hearts,
    maxHearts: MAX_HEARTS,
    xpToday: todayStats.xp_today,
    level: getLevelInfo(xp),
    quests,
    badges,
  };
}
