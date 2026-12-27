import { getDb } from "./db";
import type { Lang } from "./i18n";

export type RoadmapSummary = {
  id: string;
  slug: string;
  titleEn: string;
  titleHi: string;
  category: string;
  summaryEn: string;
  summaryHi: string;
  level: string;
  estimatedHours: number;
  totalLessons: number;
  completedLessons: number;
  progressPercent: number;
};

export function listRoadmapsForUser(userId?: string | null): RoadmapSummary[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT
         r.id, r.slug, r.title_en, r.title_hi, r.category,
         r.summary_en, r.summary_hi, r.level, r.estimated_hours,
         COUNT(DISTINCT l.id) AS total_lessons
       FROM roadmaps r
       LEFT JOIN roadmap_stages s ON s.roadmap_id = r.id
       LEFT JOIN modules m ON m.stage_id = s.id
       LEFT JOIN lessons l ON l.module_id = m.id
       GROUP BY r.id
       ORDER BY r.id`
    )
    .all() as Array<{
    id: string;
    slug: string;
    title_en: string;
    title_hi: string;
    category: string;
    summary_en: string;
    summary_hi: string;
    level: string;
    estimated_hours: number;
    total_lessons: number;
  }>;

  const completedMap = new Map<string, number>();
  if (userId) {
    const progRows = db
      .prepare(
        `SELECT r.id AS roadmap_id, COUNT(DISTINCT lp.lesson_id) AS completed
         FROM lesson_progress lp
         JOIN lessons l ON l.id = lp.lesson_id
         JOIN modules m ON m.id = l.module_id
         JOIN roadmap_stages s ON s.id = m.stage_id
         JOIN roadmaps r ON r.id = s.roadmap_id
         WHERE lp.user_id = ? AND lp.lesson_completed = 1
         GROUP BY r.id`
      )
      .all(userId) as Array<{ roadmap_id: string; completed: number }>;
    for (const p of progRows) completedMap.set(p.roadmap_id, p.completed);
  }

  return rows.map((r) => {
    const completed = completedMap.get(r.id) ?? 0;
    const total = r.total_lessons || 0;
    return {
      id: r.id,
      slug: r.slug,
      titleEn: r.title_en,
      titleHi: r.title_hi,
      category: r.category,
      summaryEn: r.summary_en,
      summaryHi: r.summary_hi,
      level: r.level,
      estimatedHours: r.estimated_hours,
      totalLessons: total,
      completedLessons: completed,
      progressPercent: total > 0 ? Math.round((completed / total) * 100) : 0,
    };
  });
}

export function getRoadmapDetail(slugOrId: string, userId: string) {
  const db = getDb();
  const rm = db
    .prepare(
      `SELECT id, slug, title_en, title_hi, category, summary_en, summary_hi, level, estimated_hours
       FROM roadmaps WHERE slug = ? OR id = ?`
    )
    .get(slugOrId, slugOrId) as
    | {
        id: string;
        slug: string;
        title_en: string;
        title_hi: string;
        category: string;
        summary_en: string;
        summary_hi: string;
        level: string;
        estimated_hours: number;
      }
    | undefined;

  if (!rm) return null;

  const stages = db
    .prepare(
      `SELECT id, order_index, title_en, title_hi, description_en, description_hi
       FROM roadmap_stages WHERE roadmap_id = ? ORDER BY order_index`
    )
    .all(rm.id) as Array<{
    id: string;
    order_index: number;
    title_en: string;
    title_hi: string;
    description_en: string;
    description_hi: string;
  }>;

  const progressRows = db
    .prepare(
      `SELECT lesson_id, activity_completed, lesson_completed
       FROM lesson_progress WHERE user_id = ?`
    )
    .all(userId) as Array<{
    lesson_id: string;
    activity_completed: number;
    lesson_completed: number;
  }>;
  const progressMap = new Map(progressRows.map((p) => [p.lesson_id, p]));

  const quizRows = db
    .prepare(
      `SELECT lesson_id,
              COUNT(*) AS attempts,
              SUM(is_correct) AS correct
       FROM (
         SELECT lesson_id, question_id, is_correct, MAX(created_at) AS latest
         FROM quiz_attempts
         WHERE user_id = ?
         GROUP BY lesson_id, question_id
       )
       GROUP BY lesson_id`
    )
    .all(userId) as Array<{ lesson_id: string; attempts: number; correct: number }>;
  const quizMap = new Map(quizRows.map((q) => [q.lesson_id, q]));

  let totalLessons = 0;
  let completedLessons = 0;
  let nextLessonId: string | null = null;

  const enrichedStages = stages.map((st) => {
    const mods = db
      .prepare(
        `SELECT id, order_index, title_en, title_hi
         FROM modules WHERE stage_id = ? ORDER BY order_index`
      )
      .all(st.id) as Array<{
      id: string;
      order_index: number;
      title_en: string;
      title_hi: string;
    }>;

    let stageTotal = 0;
    let stageDone = 0;
    let stageQuizCorrect = 0;
    let stageQuizAttempts = 0;

    const enrichedModules = mods.map((m) => {
      const lessons = db
        .prepare(
          `SELECT id, order_index, title_en, title_hi, objective_en, objective_hi, estimated_minutes
           FROM lessons WHERE module_id = ? ORDER BY order_index`
        )
        .all(m.id) as Array<{
        id: string;
        order_index: number;
        title_en: string;
        title_hi: string;
        objective_en: string;
        objective_hi: string;
        estimated_minutes: number;
      }>;

      const enrichedLessons = lessons.map((l) => {
        totalLessons += 1;
        stageTotal += 1;
        const p = progressMap.get(l.id);
        const q = quizMap.get(l.id);
        const isDone = p?.lesson_completed === 1;
        if (isDone) {
          completedLessons += 1;
          stageDone += 1;
        } else if (!nextLessonId) {
          nextLessonId = l.id;
        }
        if (q) {
          stageQuizAttempts += q.attempts;
          stageQuizCorrect += q.correct ?? 0;
        }

        return {
          id: l.id,
          titleEn: l.title_en,
          titleHi: l.title_hi,
          objectiveEn: l.objective_en,
          objectiveHi: l.objective_hi,
          estimatedMinutes: l.estimated_minutes,
          activityCompleted: p?.activity_completed === 1,
          lessonCompleted: isDone,
          quizLatestCorrect: q?.correct ?? 0,
          quizLatestAnswered: q?.attempts ?? 0,
        };
      });

      return {
        id: m.id,
        titleEn: m.title_en,
        titleHi: m.title_hi,
        lessons: enrichedLessons,
      };
    });

    const readiness =
      stageTotal > 0 && stageDone === stageTotal
        ? stageQuizAttempts > 0 && stageQuizCorrect / stageQuizAttempts < 0.6
          ? "revise"
          : "ready"
        : "in-progress";

    return {
      id: st.id,
      titleEn: st.title_en,
      titleHi: st.title_hi,
      descriptionEn: st.description_en,
      descriptionHi: st.description_hi,
      completedLessons: stageDone,
      totalLessons: stageTotal,
      readiness,
      modules: enrichedModules,
    };
  });

  const projectRow = db
    .prepare(
      `SELECT id, slug, title_en, title_hi, description_en, description_hi
       FROM projects WHERE roadmap_id = ? LIMIT 1`
    )
    .get(rm.id) as
    | {
        id: string;
        slug: string;
        title_en: string;
        title_hi: string;
        description_en: string;
        description_hi: string;
      }
    | undefined;

  let projectStatus: "not-started" | "draft" | "completed" = "not-started";
  if (projectRow) {
    const sub = db
      .prepare(
        `SELECT self_status FROM project_submissions WHERE user_id = ? AND project_id = ?`
      )
      .get(userId, projectRow.id) as { self_status: string } | undefined;
    if (sub?.self_status === "completed") projectStatus = "completed";
    else if (sub?.self_status === "draft") projectStatus = "draft";
  }

  return {
    id: rm.id,
    slug: rm.slug,
    titleEn: rm.title_en,
    titleHi: rm.title_hi,
    category: rm.category,
    summaryEn: rm.summary_en,
    summaryHi: rm.summary_hi,
    level: rm.level,
    estimatedHours: rm.estimated_hours,
    totalLessons,
    completedLessons,
    progressPercent: totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0,
    nextLessonId,
    stages: enrichedStages,
    project: projectRow
      ? {
          id: projectRow.id,
          slug: projectRow.slug,
          titleEn: projectRow.title_en,
          titleHi: projectRow.title_hi,
          descriptionEn: projectRow.description_en,
          descriptionHi: projectRow.description_hi,
          status: projectStatus,
        }
      : null,
  };
}

export function getLessonDetailForUser(lessonId: string, userId: string) {
  const db = getDb();
  const lesson = db
    .prepare(
      `SELECT
         l.*,
         m.title_en AS module_title_en, m.title_hi AS module_title_hi,
         s.title_en AS stage_title_en, s.title_hi AS stage_title_hi,
         r.id AS roadmap_id, r.slug AS roadmap_slug,
         r.title_en AS roadmap_title_en, r.title_hi AS roadmap_title_hi,
         r.category AS roadmap_category
       FROM lessons l
       JOIN modules m ON m.id = l.module_id
       JOIN roadmap_stages s ON s.id = m.stage_id
       JOIN roadmaps r ON r.id = s.roadmap_id
       WHERE l.id = ?`
    )
    .get(lessonId) as Record<string, string | number> | undefined;

  if (!lesson) return null;

  const activity = db
    .prepare(
      `SELECT id, title_en, title_hi, instructions_en, instructions_hi, starter_code, activity_type
       FROM activities WHERE lesson_id = ? ORDER BY order_index LIMIT 1`
    )
    .get(lessonId) as
    | {
        id: string;
        title_en: string;
        title_hi: string;
        instructions_en: string;
        instructions_hi: string;
        starter_code: string | null;
        activity_type: string;
      }
    | undefined;

  const quizzes = db
    .prepare(
      `SELECT id, prompt_en, prompt_hi, options_json, correct_index, explanation_en, explanation_hi
       FROM quiz_questions WHERE lesson_id = ? ORDER BY order_index`
    )
    .all(lessonId) as Array<{
    id: string;
    prompt_en: string;
    prompt_hi: string;
    options_json: string;
    correct_index: number;
    explanation_en: string;
    explanation_hi: string;
  }>;

  const progress = db
    .prepare(
      `SELECT activity_completed, activity_response, lesson_completed, completed_at
       FROM lesson_progress WHERE user_id = ? AND lesson_id = ?`
    )
    .get(userId, lessonId) as
    | {
        activity_completed: number;
        activity_response: string;
        lesson_completed: number;
        completed_at: string | null;
      }
    | undefined;

  const latestAttempts = db
    .prepare(
      `SELECT qa.question_id, qa.selected_index, qa.is_correct, qa.created_at
       FROM quiz_attempts qa
       INNER JOIN (
         SELECT question_id, MAX(created_at) AS max_t
         FROM quiz_attempts
         WHERE user_id = ? AND lesson_id = ?
         GROUP BY question_id
       ) latest ON latest.question_id = qa.question_id AND latest.max_t = qa.created_at
       WHERE qa.user_id = ? AND qa.lesson_id = ?`
    )
    .all(userId, lessonId, userId, lessonId) as Array<{
    question_id: string;
    selected_index: number;
    is_correct: number;
  }>;
  const attemptMap = new Map(latestAttempts.map((a) => [a.question_id, a]));

  const siblingLessons = db
    .prepare(
      `SELECT l.id, l.title_en, l.title_hi
       FROM lessons l
       JOIN modules m ON m.id = l.module_id
       JOIN roadmap_stages s ON s.id = m.stage_id
       WHERE s.roadmap_id = ?
       ORDER BY s.order_index, m.order_index, l.order_index`
    )
    .all(String(lesson.roadmap_id)) as Array<{
    id: string;
    title_en: string;
    title_hi: string;
  }>;
  const currentIdx = siblingLessons.findIndex((s) => s.id === lessonId);
  const prevLesson = currentIdx > 0 ? siblingLessons[currentIdx - 1] : null;
  const nextLesson =
    currentIdx >= 0 && currentIdx < siblingLessons.length - 1
      ? siblingLessons[currentIdx + 1]
      : null;

  return {
    id: String(lesson.id),
    roadmapId: String(lesson.roadmap_id),
    roadmapSlug: String(lesson.roadmap_slug),
    roadmapCategory: String(lesson.roadmap_category),
    roadmapTitleEn: String(lesson.roadmap_title_en),
    roadmapTitleHi: String(lesson.roadmap_title_hi),
    stageTitleEn: String(lesson.stage_title_en),
    stageTitleHi: String(lesson.stage_title_hi),
    moduleTitleEn: String(lesson.module_title_en),
    moduleTitleHi: String(lesson.module_title_hi),
    titleEn: String(lesson.title_en),
    titleHi: String(lesson.title_hi),
    objectiveEn: String(lesson.objective_en),
    objectiveHi: String(lesson.objective_hi),
    explanationEn: String(lesson.explanation_en),
    explanationHi: String(lesson.explanation_hi),
    summaryEn: String(lesson.summary_en),
    summaryHi: String(lesson.summary_hi),
    estimatedMinutes: Number(lesson.estimated_minutes),
    examples: JSON.parse(String(lesson.examples_json)) as Array<{
      title_en: string;
      title_hi: string;
      code?: string;
      explanation_en: string;
      explanation_hi: string;
    }>,
    activity: activity
      ? {
          id: activity.id,
          titleEn: activity.title_en,
          titleHi: activity.title_hi,
          instructionsEn: activity.instructions_en,
          instructionsHi: activity.instructions_hi,
          starterCode: activity.starter_code ?? "",
          activityType: activity.activity_type,
        }
      : null,
    quizzes: quizzes.map((q) => {
      const parsed = JSON.parse(q.options_json) as { en: string[]; hi: string[] };
      const attempt = attemptMap.get(q.id);
      return {
        id: q.id,
        promptEn: q.prompt_en,
        promptHi: q.prompt_hi,
        optionsEn: parsed.en,
        optionsHi: parsed.hi,
        lastAttempt: attempt
          ? {
              selectedIndex: attempt.selected_index,
              isCorrect: attempt.is_correct === 1,
              explanationEn: q.explanation_en,
              explanationHi: q.explanation_hi,
              correctIndex: q.correct_index,
            }
          : null,
      };
    }),
    progress: {
      activityCompleted: progress?.activity_completed === 1,
      activityResponse: progress?.activity_response ?? "",
      lessonCompleted: progress?.lesson_completed === 1,
      completedAt: progress?.completed_at ?? null,
    },
    prevLesson: prevLesson
      ? { id: prevLesson.id, titleEn: prevLesson.title_en, titleHi: prevLesson.title_hi }
      : null,
    nextLesson: nextLesson
      ? { id: nextLesson.id, titleEn: nextLesson.title_en, titleHi: nextLesson.title_hi }
      : null,
  };
}

export function getMentorContext(
  userId: string,
  language: Lang,
  learningLevel: string,
  lessonId?: string | null,
  roadmapId?: string | null
) {
  const db = getDb();
  if (lessonId) {
    const l = getLessonDetailForUser(lessonId, userId);
    if (l) {
      return {
        language,
        learningLevel,
        roadmapTitle: language === "hi" ? l.roadmapTitleHi : l.roadmapTitleEn,
        stageTitle: language === "hi" ? l.stageTitleHi : l.stageTitleEn,
        lessonTitle: language === "hi" ? l.titleHi : l.titleEn,
        lessonObjective: language === "hi" ? l.objectiveHi : l.objectiveEn,
        lessonExplanation: language === "hi" ? l.explanationHi : l.explanationEn,
        lessonSummary: language === "hi" ? l.summaryHi : l.summaryEn,
        activityInstructions: l.activity
          ? language === "hi"
            ? l.activity.instructionsHi
            : l.activity.instructionsEn
          : null,
      };
    }
  }

  if (roadmapId) {
    const rm = db
      .prepare("SELECT title_en, title_hi, summary_en, summary_hi FROM roadmaps WHERE id = ? OR slug = ?")
      .get(roadmapId, roadmapId) as
      | { title_en: string; title_hi: string; summary_en: string; summary_hi: string }
      | undefined;
    if (rm) {
      return {
        language,
        learningLevel,
        roadmapTitle: language === "hi" ? rm.title_hi : rm.title_en,
        lessonSummary: language === "hi" ? rm.summary_hi : rm.summary_en,
      };
    }
  }

  return { language, learningLevel };
}
