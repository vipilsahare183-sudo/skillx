"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Lightbulb,
  BookOpen,
  ClipboardCheck,
  AlertCircle,
  Loader2,
  Heart,
  Zap,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PythonRunner } from "@/components/PythonRunner";
import { fireCelebration, XpToast } from "@/components/CelebrationToast";
import { pickText, type Lang } from "@/lib/i18n";

type LessonDetail = {
  id: string;
  roadmapId: string;
  roadmapSlug: string;
  roadmapCategory: string;
  roadmapTitleEn: string;
  roadmapTitleHi: string;
  stageTitleEn: string;
  stageTitleHi: string;
  titleEn: string;
  titleHi: string;
  objectiveEn: string;
  objectiveHi: string;
  explanationEn: string;
  explanationHi: string;
  summaryEn: string;
  summaryHi: string;
  estimatedMinutes: number;
  examples: Array<{
    title_en: string;
    title_hi: string;
    code?: string;
    explanation_en: string;
    explanation_hi: string;
  }>;
  activity: {
    id: string;
    titleEn: string;
    titleHi: string;
    instructionsEn: string;
    instructionsHi: string;
    starterCode: string;
    activityType: string;
  } | null;
  quizzes: Array<{
    id: string;
    promptEn: string;
    promptHi: string;
    optionsEn: string[];
    optionsHi: string[];
    lastAttempt: {
      selectedIndex: number;
      isCorrect: boolean;
      explanationEn: string;
      explanationHi: string;
      correctIndex: number;
    } | null;
  }>;
  progress: {
    activityCompleted: boolean;
    activityResponse: string;
    lessonCompleted: boolean;
  };
  prevLesson: { id: string; titleEn: string; titleHi: string } | null;
  nextLesson: { id: string; titleEn: string; titleHi: string } | null;
};

type QuizFeedback = {
  questionId: string;
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  explanationEn: string;
  explanationHi: string;
};

export default function LessonPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [lang, setLang] = useState<Lang>("en");
  const [hearts, setHearts] = useState<number>(5);
  const [xp, setXp] = useState<number>(0);
  const [lesson, setLesson] = useState<LessonDetail | null>(null);
  const [activityText, setActivityText] = useState("");
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizFeedback, setQuizFeedback] = useState<Record<string, QuizFeedback>>({});
  const [quizRecommendation, setQuizRecommendation] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error" | "warn"; text: string } | null>(null);
  const [toast, setToast] = useState<{ msg: string; xp?: number } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/me").then(async (r) => {
      if (!r.ok) {
        router.push("/auth?mode=login");
        return;
      }
      const me = await r.json();
      setLang(me.user.language);
      setHearts(me.user.hearts ?? 5);
      setXp(me.user.xp ?? 0);
    });

    fetch(`/api/lessons/${params.id}`)
      .then(async (r) => {
        if (r.status === 401) {
          router.push("/auth?mode=login");
          return null;
        }
        return r.ok ? r.json() : null;
      })
      .then((d) => {
        if (d?.lesson) {
          const les = d.lesson as LessonDetail;
          setLesson(les);
          setActivityText(les.progress.activityResponse || les.activity?.starterCode || "");
          const initAns: Record<string, number> = {};
          const initFb: Record<string, QuizFeedback> = {};
          for (const q of les.quizzes) {
            if (q.lastAttempt) {
              initAns[q.id] = q.lastAttempt.selectedIndex;
              initFb[q.id] = {
                questionId: q.id,
                selectedIndex: q.lastAttempt.selectedIndex,
                correctIndex: q.lastAttempt.correctIndex,
                isCorrect: q.lastAttempt.isCorrect,
                explanationEn: q.lastAttempt.explanationEn,
                explanationHi: q.lastAttempt.explanationHi,
              };
            }
          }
          setSelectedAnswers(initAns);
          setQuizFeedback(initFb);
        }
      });
  }, [params.id, router]);

  async function saveActivity() {
    if (!lesson) return;
    setBusy("activity");
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/lessons/${lesson.id}/activity`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ response: activityText }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: "error", text: data.error || "Could not save activity." });
        return;
      }
      setLesson({
        ...lesson,
        progress: { ...lesson.progress, activityCompleted: true, activityResponse: activityText },
      });
      if (data.xpAwarded > 0) {
        setXp(data.totalXp ?? xp + data.xpAwarded);
        fireCelebration(false);
        setToast({ msg: "Practice activity saved!", xp: data.xpAwarded });
      } else {
        setStatusMsg({ type: "success", text: "Practical activity updated!" });
      }
    } finally {
      setBusy(null);
    }
  }

  async function submitQuiz() {
    if (!lesson) return;
    const answers = lesson.quizzes
      .filter((q) => selectedAnswers[q.id] !== undefined)
      .map((q) => ({ questionId: q.id, selectedIndex: selectedAnswers[q.id] }));
    if (answers.length < lesson.quizzes.length) {
      setStatusMsg({ type: "warn", text: "Please answer every quiz question before checking." });
      return;
    }

    setBusy("quiz");
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/lessons/${lesson.id}/quiz`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: "error", text: data.error || "Failed to check quiz." });
        return;
      }
      const nextFb: Record<string, QuizFeedback> = {};
      for (const r of data.results as QuizFeedback[]) nextFb[r.questionId] = r;
      setQuizFeedback(nextFb);
      setQuizRecommendation(data.recommendation);
      setHearts(data.hearts ?? hearts);
      if (data.xpAwarded > 0) {
        setXp((prev) => prev + data.xpAwarded);
        fireCelebration(data.scorePercent === 100);
        setToast({
          msg: data.scorePercent === 100 ? "Perfect quiz!" : "Quiz checked!",
          xp: data.xpAwarded,
        });
      }
      setStatusMsg({
        type: data.scorePercent === 100 ? "success" : "warn",
        text: `Quiz saved: ${data.correctCount}/${data.total} correct (${data.scorePercent}%).`,
      });
    } finally {
      setBusy(null);
    }
  }

  async function markComplete() {
    if (!lesson) return;
    setBusy("complete");
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/lessons/${lesson.id}/complete`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: "error", text: data.error || "Complete the activity and quiz first." });
        return;
      }
      setLesson({ ...lesson, progress: { ...lesson.progress, lessonCompleted: true } });
      setXp(data.totalXp ?? xp + (data.xpAwarded || 0));
      fireCelebration(true);
      setToast({ msg: "Lesson Complete! Awesome work!", xp: data.xpAwarded || 0 });
    } finally {
      setBusy(null);
    }
  }

  const allQuizAnswered = lesson
    ? lesson.quizzes.every((q) => quizFeedback[q.id] !== undefined)
    : false;

  return (
    <AppShell lang={lang} onLanguageChange={setLang} hudOverride={{ xp, hearts }}>
      <div className="page-wrap animate-in" style={{ maxWidth: 860 }}>
        {toast && <XpToast message={toast.msg} xp={toast.xp} onDone={() => setToast(null)} />}

        {!lesson ? (
          <div className="card" style={{ padding: 36, textAlign: "center" }}>
            <p className="muted">Loading lesson…</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
              <Link href={`/roadmaps/${lesson.roadmapSlug}`} className="btn btn-ghost btn-sm" style={{ paddingLeft: 0 }}>
                <ArrowLeft size={16} /> Back to Skill Path
              </Link>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <span className="hud-pill" style={{ color: "var(--coral-dark)" }}>
                  <Heart size={14} fill="#dc4c4c" color="#ad2f2f" /> {hearts}/5
                </span>
                <Link href={`/mentor?lessonId=${lesson.id}`} className="btn btn-blue btn-sm">
                  <Sparkles size={15} /> Ask Mentor
                </Link>
              </div>
            </div>

            {statusMsg && <div className={`alert alert-${statusMsg.type}`}>{statusMsg.text}</div>}

            <header className="card-hero" style={{ padding: 26 }}>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
                <span className="badge" style={{ background: "rgba(255,255,255,0.2)", color: "#fff" }}>
                  {pickText(lang, lesson.stageTitleEn, lesson.stageTitleHi)}
                </span>
                <span className="badge" style={{ background: "rgba(242,169,59,0.92)", color: "#1f1707" }}>
                  <Zap size={12} /> +50 XP
                </span>
                {lesson.progress.lessonCompleted && (
                  <span className="badge" style={{ background: "#fff", color: "var(--green-dark)" }}>
                    <CheckCircle2 size={13} /> Completed
                  </span>
                )}
              </div>
              <h1 style={{ fontSize: "1.85rem", fontWeight: 800, marginBottom: 10 }}>
                {pickText(lang, lesson.titleEn, lesson.titleHi)}
              </h1>
              <p style={{ opacity: 0.92, fontSize: "0.95rem", display: "flex", alignItems: "flex-start", gap: 8 }}>
                <BookOpen size={17} style={{ marginTop: 3, flexShrink: 0 }} />
                <span><strong>Goal:</strong> {pickText(lang, lesson.objectiveEn, lesson.objectiveHi)}</span>
              </p>
            </header>

            <section className="card" style={{ padding: 24 }}>
              <h2 style={{ fontSize: "1.18rem", fontWeight: 800, marginBottom: 10 }}>Simple Explanation</h2>
              <div style={{ whiteSpace: "pre-line", color: "var(--ink-secondary)", fontSize: "0.97rem", lineHeight: 1.7 }}>
                {pickText(lang, lesson.explanationEn, lesson.explanationHi)}
              </div>
            </section>

            <section className="card" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
              <h2 style={{ fontSize: "1.18rem", fontWeight: 800 }}>Examples</h2>
              {lesson.examples.map((ex, i) => (
                <div key={i} style={{ padding: 16, borderRadius: 14, background: "var(--beige)", border: "2px solid var(--border)", display: "flex", flexDirection: "column", gap: 10 }}>
                  <div style={{ fontWeight: 800, fontSize: "0.95rem" }}>
                    {pickText(lang, ex.title_en, ex.title_hi)}
                  </div>
                  {ex.code && <pre className="code-block">{ex.code}</pre>}
                  <p className="secondary" style={{ fontSize: "0.88rem" }}>
                    {pickText(lang, ex.explanation_en, ex.explanation_hi)}
                  </p>
                </div>
              ))}
            </section>

            <section className="alert alert-success" style={{ padding: 18 }}>
              <Lightbulb size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <span><strong>Key Takeaway: </strong>{pickText(lang, lesson.summaryEn, lesson.summaryHi)}</span>
            </section>

            {lesson.activity && (
              <section className="card-elevated" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                  <h2 style={{ fontSize: "1.18rem", fontWeight: 800 }}>
                    Practice Quest: {pickText(lang, lesson.activity.titleEn, lesson.activity.titleHi)}
                  </h2>
                  <span className="badge badge-amber"><Zap size={11} /> +15 XP</span>
                </div>
                <p className="secondary" style={{ whiteSpace: "pre-line", fontSize: "0.93rem" }}>
                  {pickText(lang, lesson.activity.instructionsEn, lesson.activity.instructionsHi)}
                </p>

                {lesson.roadmapCategory === "Programming" && lesson.activity.activityType === "code" ? (
                  <PythonRunner code={activityText} onCodeChange={setActivityText} />
                ) : (
                  <textarea
                    className="textarea"
                    style={{ minHeight: 130, fontFamily: lesson.activity.starterCode ? "var(--font-mono)" : undefined }}
                    value={activityText}
                    onChange={(e) => setActivityText(e.target.value)}
                    placeholder="Write your practice work, code, or reflection here..."
                  />
                )}

                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <button type="button" className="btn btn-primary btn-sm" onClick={saveActivity} disabled={busy === "activity"}>
                    {busy === "activity" && <Loader2 size={14} />}
                    <span>Save Activity Work</span>
                  </button>
                  <Link href={`/mentor?lessonId=${lesson.id}&prompt=hint`} className="btn btn-secondary btn-sm">
                    <Sparkles size={14} /> Need a hint?
                  </Link>
                </div>
              </section>
            )}

            {lesson.quizzes.length > 0 && (
              <section className="card" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 18 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                  <h2 style={{ fontSize: "1.18rem", fontWeight: 800, display: "flex", alignItems: "center", gap: 8 }}>
                    <ClipboardCheck size={20} color="var(--blue)" /> Knowledge Check
                  </h2>
                  <span className="badge badge-blue">+15 XP each</span>
                </div>

                {quizRecommendation === "revise-lesson" && (
                  <div className="alert alert-warn">
                    <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>No worries! Re-read the explanation above and try again to earn full XP.</span>
                  </div>
                )}

                {lesson.quizzes.map((q, qIdx) => {
                  const options = lang === "hi" ? q.optionsHi : q.optionsEn;
                  const fb = quizFeedback[q.id];
                  return (
                    <div key={q.id} style={{ padding: 16, borderRadius: 14, border: "2px solid var(--border)", background: "var(--cream)", display: "flex", flexDirection: "column", gap: 10 }}>
                      <div style={{ fontWeight: 800, fontSize: "0.95rem" }}>
                        {qIdx + 1}. {pickText(lang, q.promptEn, q.promptHi)}
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        {options.map((opt, optIdx) => {
                          const picked = selectedAnswers[q.id] === optIdx;
                          const isCorrectOption = fb && fb.correctIndex === optIdx;
                          const isWrongPick = fb && fb.selectedIndex === optIdx && !fb.isCorrect;
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() => setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                              style={{
                                textAlign: "left",
                                padding: "11px 14px",
                                borderRadius: 12,
                                fontWeight: 700,
                                border: `2px solid ${
                                  isCorrectOption
                                    ? "var(--green)"
                                    : isWrongPick
                                      ? "var(--coral)"
                                      : picked
                                        ? "var(--blue)"
                                        : "var(--border-strong)"
                                }`,
                                background: isCorrectOption
                                  ? "var(--green-soft)"
                                  : isWrongPick
                                    ? "var(--coral-soft)"
                                    : picked
                                      ? "var(--blue-soft)"
                                      : "#fff",
                                boxShadow: "0 2px 0 rgba(0,0,0,0.06)",
                                cursor: "pointer",
                                fontSize: "0.9rem",
                              }}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {fb && (
                        <div className={`alert ${fb.isCorrect ? "alert-success" : "alert-error"}`} style={{ fontSize: "0.84rem" }}>
                          <span>
                            <strong>{fb.isCorrect ? "Awesome! " : "Good try! "}</strong>
                            {pickText(lang, fb.explanationEn, fb.explanationHi)}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}

                <button type="button" className="btn btn-blue btn-sm" style={{ alignSelf: "flex-start" }} onClick={submitQuiz} disabled={busy === "quiz"}>
                  {busy === "quiz" && <Loader2 size={14} />}
                  <span>Check &amp; Save Quiz Answers</span>
                </button>
              </section>
            )}

            <div className="card-elevated" style={{ padding: 20, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
              <div style={{ fontSize: "0.88rem", fontWeight: 700, color: "var(--ink-secondary)" }}>
                {lesson.progress.lessonCompleted
                  ? "Lesson mastered! Ready for the next node."
                  : lesson.progress.activityCompleted && allQuizAnswered
                    ? "All steps done — claim your +50 XP!"
                    : "Save your activity and check the quiz to finish."}
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {!lesson.progress.lessonCompleted && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={markComplete}
                    disabled={busy === "complete" || !lesson.progress.activityCompleted || !allQuizAnswered}
                  >
                    {busy === "complete" ? <Loader2 size={16} /> : <CheckCircle2 size={16} />}
                    <span>Complete Lesson (+50 XP)</span>
                  </button>
                )}
                {lesson.nextLesson && (
                  <Link href={`/lessons/${lesson.nextLesson.id}`} className="btn btn-amber">
                    Next Node <ArrowRight size={16} />
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
