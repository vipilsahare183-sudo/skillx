import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { seedCuratedContent } from "./seed-data";

const globalForDb = globalThis as unknown as {
  __skillxDb?: DatabaseSync;
  __skillxSeeded?: boolean;
};

function resolveDbPath(): string {
  const configured = process.env.SKILLX_DB_PATH?.trim();
  if (configured) {
    return path.isAbsolute(configured)
      ? configured
      : path.join(/*turbopackIgnore: true*/ process.cwd(), configured);
  }
  if (process.env.VERCEL) {
    return "/tmp/skillx.db";
  }
  return path.join(/*turbopackIgnore: true*/ process.cwd(), "data", "skillx.db");
}

function safeAddColumn(db: DatabaseSync, table: string, columnDef: string): void {
  try {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${columnDef};`);
  } catch {
    // Column already exists
  }
}

function initSchema(db: DatabaseSync): void {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token_hash);

    CREATE TABLE IF NOT EXISTS roadmaps (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title_en TEXT NOT NULL,
      title_hi TEXT NOT NULL,
      category TEXT NOT NULL,
      summary_en TEXT NOT NULL,
      summary_hi TEXT NOT NULL,
      level TEXT NOT NULL,
      estimated_hours INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS roadmap_stages (
      id TEXT PRIMARY KEY,
      roadmap_id TEXT NOT NULL,
      order_index INTEGER NOT NULL,
      title_en TEXT NOT NULL,
      title_hi TEXT NOT NULL,
      description_en TEXT NOT NULL,
      description_hi TEXT NOT NULL,
      FOREIGN KEY (roadmap_id) REFERENCES roadmaps(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS modules (
      id TEXT PRIMARY KEY,
      stage_id TEXT NOT NULL,
      order_index INTEGER NOT NULL,
      title_en TEXT NOT NULL,
      title_hi TEXT NOT NULL,
      FOREIGN KEY (stage_id) REFERENCES roadmap_stages(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS lessons (
      id TEXT PRIMARY KEY,
      module_id TEXT NOT NULL,
      order_index INTEGER NOT NULL,
      title_en TEXT NOT NULL,
      title_hi TEXT NOT NULL,
      objective_en TEXT NOT NULL,
      objective_hi TEXT NOT NULL,
      explanation_en TEXT NOT NULL,
      explanation_hi TEXT NOT NULL,
      examples_json TEXT NOT NULL,
      summary_en TEXT NOT NULL,
      summary_hi TEXT NOT NULL,
      estimated_minutes INTEGER NOT NULL,
      FOREIGN KEY (module_id) REFERENCES modules(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS activities (
      id TEXT PRIMARY KEY,
      lesson_id TEXT NOT NULL,
      order_index INTEGER NOT NULL,
      title_en TEXT NOT NULL,
      title_hi TEXT NOT NULL,
      instructions_en TEXT NOT NULL,
      instructions_hi TEXT NOT NULL,
      starter_code TEXT,
      activity_type TEXT NOT NULL,
      FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS quiz_questions (
      id TEXT PRIMARY KEY,
      lesson_id TEXT NOT NULL,
      order_index INTEGER NOT NULL,
      prompt_en TEXT NOT NULL,
      prompt_hi TEXT NOT NULL,
      options_json TEXT NOT NULL,
      correct_index INTEGER NOT NULL,
      explanation_en TEXT NOT NULL,
      explanation_hi TEXT NOT NULL,
      FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      roadmap_id TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      title_en TEXT NOT NULL,
      title_hi TEXT NOT NULL,
      description_en TEXT NOT NULL,
      description_hi TEXT NOT NULL,
      expected_outcome_en TEXT NOT NULL,
      expected_outcome_hi TEXT NOT NULL,
      instructions_json TEXT NOT NULL,
      checklist_json TEXT NOT NULL,
      criteria_json TEXT NOT NULL,
      FOREIGN KEY (roadmap_id) REFERENCES roadmaps(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS learner_profiles (
      user_id TEXT PRIMARY KEY,
      display_name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'learner',
      learning_level TEXT NOT NULL DEFAULT 'beginner',
      language TEXT NOT NULL DEFAULT 'en',
      onboarding_completed INTEGER NOT NULL DEFAULT 0,
      active_roadmap_id TEXT,
      xp INTEGER NOT NULL DEFAULT 0,
      streak_days INTEGER NOT NULL DEFAULT 0,
      longest_streak INTEGER NOT NULL DEFAULT 0,
      hearts INTEGER NOT NULL DEFAULT 5,
      last_active_date TEXT,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (active_roadmap_id) REFERENCES roadmaps(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS xp_events (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      event_type TEXT NOT NULL,
      points INTEGER NOT NULL,
      meta_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_xp_events_user ON xp_events(user_id, created_at);

    CREATE TABLE IF NOT EXISTS classes (
      id TEXT PRIMARY KEY,
      teacher_id TEXT NOT NULL,
      name TEXT NOT NULL,
      join_code TEXT NOT NULL UNIQUE,
      roadmap_id TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (roadmap_id) REFERENCES roadmaps(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_classes_teacher ON classes(teacher_id);

    CREATE TABLE IF NOT EXISTS class_enrollments (
      class_id TEXT NOT NULL,
      learner_id TEXT NOT NULL,
      joined_at TEXT NOT NULL,
      PRIMARY KEY (class_id, learner_id),
      FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
      FOREIGN KEY (learner_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS class_assignments (
      id TEXT PRIMARY KEY,
      class_id TEXT NOT NULL,
      teacher_id TEXT NOT NULL,
      title TEXT NOT NULL,
      lesson_id TEXT,
      due_note TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
      FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS learning_goals (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      raw_goal TEXT NOT NULL,
      identified_skill TEXT NOT NULL,
      experience_level TEXT NOT NULL,
      follow_up_answers_json TEXT NOT NULL,
      recommended_roadmap_id TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (recommended_roadmap_id) REFERENCES roadmaps(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_goals_user ON learning_goals(user_id);

    CREATE TABLE IF NOT EXISTS lesson_progress (
      user_id TEXT NOT NULL,
      lesson_id TEXT NOT NULL,
      activity_completed INTEGER NOT NULL DEFAULT 0,
      activity_response TEXT NOT NULL DEFAULT '',
      lesson_completed INTEGER NOT NULL DEFAULT 0,
      completed_at TEXT,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (user_id, lesson_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS quiz_attempts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      lesson_id TEXT NOT NULL,
      question_id TEXT NOT NULL,
      selected_index INTEGER NOT NULL,
      is_correct INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE,
      FOREIGN KEY (question_id) REFERENCES quiz_questions(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_quiz_attempts_user_lesson ON quiz_attempts(user_id, lesson_id);

    CREATE TABLE IF NOT EXISTS project_submissions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      project_id TEXT NOT NULL,
      checked_items_json TEXT NOT NULL,
      explanation TEXT NOT NULL DEFAULT '',
      self_status TEXT NOT NULL DEFAULT 'draft',
      feedback_text TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL,
      UNIQUE (user_id, project_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS ai_conversations (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      roadmap_id TEXT,
      lesson_id TEXT,
      title TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_ai_conv_user ON ai_conversations(user_id);

    CREATE TABLE IF NOT EXISTS ai_messages (
      id TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      provider TEXT,
      model TEXT,
      is_fallback INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (conversation_id) REFERENCES ai_conversations(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_ai_msg_conv ON ai_messages(conversation_id);
  `);

  // Safe migrations for existing v1 databases
  safeAddColumn(db, "learner_profiles", "role TEXT NOT NULL DEFAULT 'learner'");
  safeAddColumn(db, "learner_profiles", "xp INTEGER NOT NULL DEFAULT 0");
  safeAddColumn(db, "learner_profiles", "streak_days INTEGER NOT NULL DEFAULT 0");
  safeAddColumn(db, "learner_profiles", "longest_streak INTEGER NOT NULL DEFAULT 0");
  safeAddColumn(db, "learner_profiles", "hearts INTEGER NOT NULL DEFAULT 5");
  safeAddColumn(db, "learner_profiles", "last_active_date TEXT");
}

export function getDb(): DatabaseSync {
  if (!globalForDb.__skillxDb) {
    const dbPath = resolveDbPath();
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    const db = new DatabaseSync(dbPath);
    initSchema(db);
    globalForDb.__skillxDb = db;
  }
  if (!globalForDb.__skillxSeeded) {
    seedCuratedContent(globalForDb.__skillxDb);
    globalForDb.__skillxSeeded = true;
  }
  return globalForDb.__skillxDb;
}
