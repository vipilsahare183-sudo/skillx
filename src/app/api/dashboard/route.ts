import { NextResponse } from "next/server";
import { AuthError, requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getGamificationSummary } from "@/lib/gamification";
import { getRoadmapDetail, listRoadmapsForUser } from "@/lib/learning-queries";

export async function GET() {
  try {
    const user = await requireUser();
    const db = getDb();
    const roadmaps = listRoadmapsForUser(user.id);
    const activeRoadmap = user.activeRoadmapId
      ? getRoadmapDetail(user.activeRoadmapId, user.id)
      : null;

    const recentCompleted = db
      .prepare(
        `SELECT l.id, l.title_en, l.title_hi, lp.completed_at
         FROM lesson_progress lp
         JOIN lessons l ON l.id = lp.lesson_id
         WHERE lp.user_id = ? AND lp.lesson_completed = 1
         ORDER BY lp.completed_at DESC LIMIT 4`
      )
      .all(user.id) as Array<{
      id: string;
      title_en: string;
      title_hi: string;
      completed_at: string;
    }>;

    const projectsDone = db
      .prepare(
        `SELECT p.id, p.title_en, p.title_hi, ps.updated_at
         FROM project_submissions ps
         JOIN projects p ON p.id = ps.project_id
         WHERE ps.user_id = ? AND ps.self_status = 'completed'
         ORDER BY ps.updated_at DESC LIMIT 3`
      )
      .all(user.id) as Array<{
      id: string;
      title_en: string;
      title_hi: string;
      updated_at: string;
    }>;

    const quizStats = db
      .prepare(
        `SELECT COUNT(*) AS attempts, COALESCE(SUM(is_correct), 0) AS correct
         FROM quiz_attempts WHERE user_id = ?`
      )
      .get(user.id) as { attempts: number; correct: number };

    const joinedClasses = db
      .prepare(
        `SELECT c.id, c.name, c.join_code, p.display_name AS teacher_name
         FROM class_enrollments ce
         JOIN classes c ON c.id = ce.class_id
         LEFT JOIN learner_profiles p ON p.user_id = c.teacher_id
         WHERE ce.learner_id = ?
         ORDER BY ce.joined_at DESC`
      )
      .all(user.id) as Array<{
      id: string;
      name: string;
      join_code: string;
      teacher_name: string | null;
    }>;

    const assignments = db
      .prepare(
        `SELECT ca.id, ca.title, ca.lesson_id, ca.due_note, c.name AS class_name,
                l.title_en AS lesson_title_en, l.title_hi AS lesson_title_hi
         FROM class_assignments ca
         JOIN class_enrollments ce ON ce.class_id = ca.class_id
         JOIN classes c ON c.id = ca.class_id
         LEFT JOIN lessons l ON l.id = ca.lesson_id
         WHERE ce.learner_id = ?
         ORDER BY ca.created_at DESC LIMIT 6`
      )
      .all(user.id);

    let currentStage = null;
    let nextLesson = null;
    if (activeRoadmap) {
      currentStage =
        activeRoadmap.stages.find((s) => s.completedLessons < s.totalLessons) ||
        activeRoadmap.stages[activeRoadmap.stages.length - 1] ||
        null;

      if (activeRoadmap.nextLessonId) {
        for (const st of activeRoadmap.stages) {
          for (const mod of st.modules) {
            const found = mod.lessons.find((l) => l.id === activeRoadmap.nextLessonId);
            if (found) {
              nextLesson = {
                id: found.id,
                titleEn: found.titleEn,
                titleHi: found.titleHi,
                stageTitleEn: st.titleEn,
                stageTitleHi: st.titleHi,
                estimatedMinutes: found.estimatedMinutes,
              };
            }
          }
        }
      }
    }

    return NextResponse.json({
      user,
      gamification: getGamificationSummary(db, user.id),
      activeRoadmap,
      currentStage: currentStage
        ? {
            id: currentStage.id,
            titleEn: currentStage.titleEn,
            titleHi: currentStage.titleHi,
            completedLessons: currentStage.completedLessons,
            totalLessons: currentStage.totalLessons,
            readiness: currentStage.readiness,
          }
        : null,
      nextLesson,
      roadmaps,
      recentCompleted,
      projectsDone,
      quizStats,
      joinedClasses,
      assignments,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to load dashboard" }, { status: 500 });
  }
}
