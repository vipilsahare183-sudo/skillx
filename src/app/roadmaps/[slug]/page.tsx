"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Star, Zap, Trophy, Clock, Check, AlertCircle, Play } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { pickText, type Lang } from "@/lib/i18n";

type RoadmapDetail = {
  id: string;
  slug: string;
  titleEn: string;
  titleHi: string;
  summaryEn: string;
  summaryHi: string;
  progressPercent: number;
  completedLessons: number;
  totalLessons: number;
  nextLessonId: string | null;
  stages: Array<{
    id: string;
    titleEn: string;
    titleHi: string;
    descriptionEn: string;
    descriptionHi: string;
    completedLessons: number;
    totalLessons: number;
    readiness: "ready" | "revise" | "in-progress";
    modules: Array<{
      id: string;
      titleEn: string;
      titleHi: string;
      lessons: Array<{
        id: string;
        titleEn: string;
        titleHi: string;
        estimatedMinutes: number;
        lessonCompleted: boolean;
        quizLatestCorrect: number;
        quizLatestAnswered: number;
      }>;
    }>;
  }>;
  project: {
    id: string;
    titleEn: string;
    titleHi: string;
    descriptionEn: string;
    descriptionHi: string;
    status: string;
  } | null;
};

export default function RoadmapDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const [lang, setLang] = useState<Lang>("en");
  const [roadmap, setRoadmap] = useState<RoadmapDetail | null>(null);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me").then(async (r) => {
      if (!r.ok) {
        router.push("/auth?mode=login");
        return;
      }
      const me = await r.json();
      setLang(me.user.language);
    });

    fetch(`/api/roadmaps/${params.slug}`)
      .then(async (r) => {
        if (r.status === 401) {
          router.push("/auth?mode=login");
          return null;
        }
        return r.ok ? r.json() : null;
      })
      .then((d) => {
        if (d?.roadmap) {
          setRoadmap(d.roadmap);
          setIsActive(Boolean(d.isActive));
        }
      });
  }, [params.slug, router]);

  async function activate() {
    if (!roadmap) return;
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ activeRoadmapId: roadmap.id, onboardingCompleted: true }),
    });
    if (res.ok) setIsActive(true);
  }

  let globalNodeIdx = 0;

  return (
    <AppShell lang={lang} onLanguageChange={setLang}>
      <div className="page-wrap animate-in" style={{ maxWidth: 820 }}>
        <Link href="/roadmaps" className="btn btn-ghost btn-sm" style={{ paddingLeft: 0, marginBottom: 14 }}>
          <ArrowLeft size={16} /> Back to Roadmaps
        </Link>

        {!roadmap ? (
          <div className="card" style={{ padding: 48, textAlign: "center" }}>
            <p className="muted">Loading skill path…</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
            <header className="card-hero" style={{ padding: 28 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 14 }}>
                <div style={{ maxWidth: 520 }}>
                  <span className="badge" style={{ background: "rgba(255,255,255,0.18)", color: "#fff", marginBottom: 10 }}>
                    {isActive ? "Active Path" : "Preview Path"} · {roadmap.completedLessons}/{roadmap.totalLessons} lessons
                  </span>
                  <h1 style={{ fontSize: "1.95rem", fontWeight: 800, letterSpacing: "-0.025em" }}>
                    {pickText(lang, roadmap.titleEn, roadmap.titleHi)}
                  </h1>
                  <p style={{ opacity: 0.88, fontSize: "0.94rem", marginTop: 6 }}>
                    {pickText(lang, roadmap.summaryEn, roadmap.summaryHi)}
                  </p>
                </div>
                {!isActive && (
                  <button type="button" className="btn btn-amber btn-sm" onClick={activate}>
                    Start This Path
                  </button>
                )}
              </div>
              <div style={{ marginTop: 18, height: 10, borderRadius: 999, background: "rgba(255,255,255,0.22)", overflow: "hidden" }}>
                <div style={{ width: `${roadmap.progressPercent}%`, height: "100%", borderRadius: 999, background: "linear-gradient(90deg,#f3ab3b,#ffe08a)", transition: "width 0.55s ease" }} />
              </div>
            </header>

            {roadmap.stages.map((stage, stageIdx) => {
              const stageLessons = stage.modules.flatMap((m) => m.lessons);
              const offsets = stageLessons.map(() => {
                const pattern = [0, -64, 0, 64];
                const v = pattern[globalNodeIdx % pattern.length];
                globalNodeIdx += 1;
                return v;
              });

              return (
                <section key={stage.id} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
                  <div
                    className="card-elevated"
                    style={{
                      width: "100%",
                      padding: "18px 22px",
                      background:
                        stageIdx % 2 === 0
                          ? "linear-gradient(135deg, #1e6b4c, #2a8560)"
                          : "linear-gradient(135deg, #254f70, #356c96)",
                      border: "none",
                      color: "#fdfcf9",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: 10,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: "1.14rem", fontWeight: 800 }}>
                        {pickText(lang, stage.titleEn, stage.titleHi)}
                      </div>
                      <div style={{ fontSize: "0.86rem", opacity: 0.88 }}>
                        {pickText(lang, stage.descriptionEn, stage.descriptionHi)}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      {stage.readiness === "revise" && (
                        <span className="badge badge-amber"><AlertCircle size={12} /> Revise</span>
                      )}
                      <span className="badge" style={{ background: "rgba(255,255,255,0.22)", color: "#fff" }}>
                        {stage.completedLessons}/{stage.totalLessons}
                      </span>
                    </div>
                  </div>

                  {/* Winding Nodes Connected by Vertical Curve */}
                  <div style={{ position: "relative", width: "100%", maxWidth: 420, display: "flex", flexDirection: "column", alignItems: "center", gap: 30, padding: "12px 0" }}>
                    {stageLessons.length > 1 && (
                      <svg
                        viewBox={`0 0 320 ${stageLessons.length * 145}`}
                        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
                        preserveAspectRatio="none"
                        fill="none"
                      >
                        {stageLessons.slice(0, -1).map((_, idx) => {
                          const x1 = 160 + offsets[idx];
                          const y1 = idx * 145 + 60;
                          const x2 = 160 + offsets[idx + 1];
                          const y2 = (idx + 1) * 145 + 60;
                          return (
                            <path
                              key={idx}
                              d={`M ${x1} ${y1} C ${x1} ${(y1 + y2) / 2}, ${x2} ${(y1 + y2) / 2}, ${x2} ${y2}`}
                              stroke="#cfc6b5"
                              strokeWidth="5"
                              strokeDasharray="8 8"
                              strokeLinecap="round"
                            />
                          );
                        })}
                      </svg>
                    )}

                    {stageLessons.map((les, idx) => {
                      const shift = offsets[idx];
                      const isCurrent = roadmap.nextLessonId === les.id;
                      const isDone = les.lessonCompleted;

                      const bg = isDone
                        ? "linear-gradient(180deg, #f3ab3b, #d98816)"
                        : isCurrent
                          ? "linear-gradient(180deg, #2a8560, #1e6b4c)"
                          : "var(--surface)";
                      const border = isDone
                        ? "var(--amber-dark)"
                        : isCurrent
                          ? "var(--green-dark)"
                          : "var(--border-strong)";
                      const fg = isDone || isCurrent ? "#fff" : "var(--ink-secondary)";

                      return (
                        <div
                          key={les.id}
                          style={{
                            position: "relative",
                            zIndex: 2,
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            gap: 8,
                            transform: `translateX(${shift}px)`,
                          }}
                        >
                          {isCurrent && (
                            <span className="badge badge-green" style={{ fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                              Next · +50 XP
                            </span>
                          )}
                          <Link
                            href={`/lessons/${les.id}`}
                            className={isCurrent ? "animate-bob" : ""}
                            style={{
                              width: isCurrent ? 82 : 72,
                              height: isCurrent ? 82 : 72,
                              borderRadius: 999,
                              background: bg,
                              border: `3.5px solid ${border}`,
                              boxShadow: isCurrent
                                ? `0 6px 0 ${border}, 0 0 0 10px rgba(30,107,76,0.14)`
                                : `0 5px 0 ${border}, 0 10px 20px rgba(20,32,27,0.08)`,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: fg,
                              position: "relative",
                            }}
                          >
                            {isDone ? (
                              <Star size={30} fill="#fff" />
                            ) : isCurrent ? (
                              <Play size={28} fill="#fff" style={{ marginLeft: 3 }} />
                            ) : (
                              <Zap size={25} />
                            )}
                            {isDone && (
                              <span style={{ position: "absolute", right: -3, bottom: -3, width: 22, height: 22, borderRadius: 999, background: "var(--green)", border: "2px solid #fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                <Check size={12} color="#fff" strokeWidth={3} />
                              </span>
                            )}
                          </Link>
                          <div style={{ textAlign: "center", maxWidth: 200 }}>
                            <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>
                              {pickText(lang, les.titleEn, les.titleHi)}
                            </div>
                            <div className="muted" style={{ fontSize: "0.75rem", display: "inline-flex", alignItems: "center", gap: 4 }}>
                              <Clock size={11} /> {les.estimatedMinutes} min
                              {les.quizLatestAnswered > 0 ? ` · Quiz ${les.quizLatestCorrect}/${les.quizLatestAnswered}` : ""}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}

            {roadmap.project && (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, paddingTop: 6 }}>
                <Link
                  href="/projects"
                  style={{
                    width: 88,
                    height: 88,
                    borderRadius: 24,
                    background:
                      roadmap.project.status === "completed"
                        ? "linear-gradient(135deg, #f3ab3b, #d98816)"
                        : "linear-gradient(135deg, #356c96, #1e6b4c)",
                    border: "3.5px solid #154f38",
                    boxShadow: "0 7px 0 #154f38, 0 18px 34px rgba(21,79,56,0.22)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                  }}
                >
                  <Trophy size={38} />
                </Link>
                <div style={{ textAlign: "center", maxWidth: 390 }}>
                  <span className="badge badge-amber" style={{ marginBottom: 6 }}>Capstone · +100 XP</span>
                  <h2 style={{ fontSize: "1.2rem", fontWeight: 800 }}>
                    {pickText(lang, roadmap.project.titleEn, roadmap.project.titleHi)}
                  </h2>
                  <p className="muted" style={{ fontSize: "0.86rem", marginTop: 4 }}>
                    {pickText(lang, roadmap.project.descriptionEn, roadmap.project.descriptionHi)}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
