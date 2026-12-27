"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Star,
  Zap,
  Trophy,
  Clock,
  Check,
  AlertCircle,
  Play,
} from "lucide-react";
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
          <div className="card" style={{ padding: 36, textAlign: "center" }}>
            <p className="muted">Loading skill path…</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
            <header className="card-hero" style={{ padding: 26 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 14 }}>
                <div style={{ maxWidth: 520 }}>
                  <span className="badge" style={{ background: "rgba(255,255,255,0.2)", color: "#fff", marginBottom: 8 }}>
                    {isActive ? "Active Quest Path" : "Preview Path"} · {roadmap.completedLessons}/{roadmap.totalLessons} done
                  </span>
                  <h1 style={{ fontSize: "1.9rem", fontWeight: 800 }}>
                    {pickText(lang, roadmap.titleEn, roadmap.titleHi)}
                  </h1>
                  <p style={{ opacity: 0.9, fontSize: "0.94rem", marginTop: 6 }}>
                    {pickText(lang, roadmap.summaryEn, roadmap.summaryHi)}
                  </p>
                </div>
                {!isActive && (
                  <button type="button" className="btn btn-amber btn-sm" onClick={activate}>
                    Start This Path
                  </button>
                )}
              </div>
              <div style={{ marginTop: 18, height: 12, borderRadius: 999, background: "rgba(255,255,255,0.22)", overflow: "hidden", padding: 2 }}>
                <div style={{ width: `${roadmap.progressPercent}%`, height: "100%", borderRadius: 999, background: "#f2a93b", transition: "width 0.5s ease" }} />
              </div>
            </header>

            {/* Duolingo-style Winding Skill Path */}
            {roadmap.stages.map((stage, stageIdx) => (
              <section key={stage.id} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
                {/* Stage Banner */}
                <div
                  className="card"
                  style={{
                    width: "100%",
                    padding: "16px 20px",
                    background: stageIdx % 2 === 0 ? "var(--green)" : "var(--blue)",
                    borderColor: stageIdx % 2 === 0 ? "var(--green-dark)" : "var(--blue-dark)",
                    boxShadow: `0 5px 0 ${stageIdx % 2 === 0 ? "var(--green-dark)" : "var(--blue-dark)"}`,
                    color: "#fdfbf6",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 10,
                  }}
                >
                  <div>
                    <div style={{ fontSize: "1.15rem", fontWeight: 800 }}>
                      {pickText(lang, stage.titleEn, stage.titleHi)}
                    </div>
                    <div style={{ fontSize: "0.86rem", opacity: 0.9 }}>
                      {pickText(lang, stage.descriptionEn, stage.descriptionHi)}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    {stage.readiness === "revise" && (
                      <span className="badge badge-amber">
                        <AlertCircle size={12} /> Revise
                      </span>
                    )}
                    <span className="badge" style={{ background: "rgba(255,255,255,0.22)", color: "#fff" }}>
                      {stage.completedLessons}/{stage.totalLessons}
                    </span>
                  </div>
                </div>

                {/* Winding Lesson Nodes */}
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22, width: "100%", padding: "8px 0" }}>
                  {stage.modules.flatMap((mod) => mod.lessons).map((les) => {
                    const offsetPattern = [0, -56, 0, 56];
                    const shift = offsetPattern[globalNodeIdx % offsetPattern.length];
                    globalNodeIdx += 1;
                    const isCurrent = roadmap.nextLessonId === les.id;
                    const isDone = les.lessonCompleted;

                    const bg = isDone
                      ? "var(--amber)"
                      : isCurrent
                        ? "var(--green)"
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
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: 8,
                          transform: `translateX(${shift}px)`,
                          transition: "transform 0.2s ease",
                        }}
                      >
                        {isCurrent && (
                          <span className="badge badge-green" style={{ fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                            Start Next (+50 XP)
                          </span>
                        )}
                        <Link
                          href={`/lessons/${les.id}`}
                          className={isCurrent ? "animate-bob" : ""}
                          style={{
                            width: isCurrent ? 84 : 74,
                            height: isCurrent ? 84 : 74,
                            borderRadius: 999,
                            background: bg,
                            border: `4px solid ${border}`,
                            boxShadow: isCurrent
                              ? `0 7px 0 ${border}, 0 0 0 10px rgba(46,125,87,0.18)`
                              : `0 6px 0 ${border}`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: fg,
                            position: "relative",
                          }}
                          aria-label={pickText(lang, les.titleEn, les.titleHi)}
                        >
                          {isDone ? (
                            <Star size={32} fill="#fff" />
                          ) : isCurrent ? (
                            <Play size={30} fill="#fff" style={{ marginLeft: 4 }} />
                          ) : (
                            <Zap size={28} />
                          )}
                          {isDone && (
                            <span
                              style={{
                                position: "absolute",
                                right: -4,
                                bottom: -4,
                                width: 24,
                                height: 24,
                                borderRadius: 999,
                                background: "var(--green)",
                                border: "2px solid #fff",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              <Check size={13} color="#fff" strokeWidth={3} />
                            </span>
                          )}
                        </Link>
                        <div style={{ textAlign: "center", maxWidth: 200 }}>
                          <div style={{ fontWeight: 800, fontSize: "0.9rem" }}>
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
            ))}

            {/* Capstone Trophy Node */}
            {roadmap.project && (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, paddingTop: 10 }}>
                <Link
                  href="/projects"
                  style={{
                    width: 94,
                    height: 94,
                    borderRadius: 28,
                    background:
                      roadmap.project.status === "completed"
                        ? "linear-gradient(135deg, #f2a93b, #e3911e)"
                        : "linear-gradient(135deg, #4682ad, #2e7d57)",
                    border: "4px solid #1f5c3f",
                    boxShadow: "0 8px 0 #1f5c3f, 0 18px 34px rgba(31,92,63,0.25)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                  }}
                >
                  <Trophy size={42} />
                </Link>
                <div style={{ textAlign: "center", maxWidth: 380 }}>
                  <span className="badge badge-amber" style={{ marginBottom: 6 }}>
                    Capstone Project · +100 XP
                  </span>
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
