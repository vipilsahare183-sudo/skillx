"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Flame,
  Zap,
  Heart,
  Trophy,
  Target,
  Rocket,
  Sparkles,
  Crown,
  CheckCircle2,
  Compass,
  Users,
  ClipboardList,
  RefreshCw,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { fireCelebration, XpToast } from "@/components/CelebrationToast";
import { UI_COPY, pickText, type Lang } from "@/lib/i18n";

type DashboardData = {
  user: {
    displayName: string;
    role: "learner" | "teacher";
    language: Lang;
  };
  gamification: {
    xp: number;
    streakDays: number;
    longestStreak: number;
    hearts: number;
    maxHearts: number;
    xpToday: number;
    level: {
      level: number;
      titleEn: string;
      titleHi: string;
      nextLevelXp: number;
      progressPercent: number;
    };
    quests: Array<{
      id: string;
      titleEn: string;
      titleHi: string;
      current: number;
      target: number;
      done: boolean;
    }>;
    badges: Array<{
      id: string;
      icon: string;
      titleEn: string;
      titleHi: string;
      descEn: string;
      descHi: string;
      unlocked: boolean;
    }>;
  };
  activeRoadmap: {
    id: string;
    slug: string;
    titleEn: string;
    titleHi: string;
    totalLessons: number;
    completedLessons: number;
    progressPercent: number;
    nextLessonId: string | null;
  } | null;
  currentStage: {
    titleEn: string;
    titleHi: string;
    completedLessons: number;
    totalLessons: number;
  } | null;
  nextLesson: {
    id: string;
    titleEn: string;
    titleHi: string;
    estimatedMinutes: number;
  } | null;
  joinedClasses: Array<{
    id: string;
    name: string;
    join_code: string;
    teacher_name: string | null;
  }>;
  assignments: Array<{
    id: string;
    title: string;
    lesson_id: string | null;
    due_note: string;
    class_name: string;
  }>;
};

function BadgeIcon({ icon, unlocked }: { icon: string; unlocked: boolean }) {
  const color = unlocked ? "#b66d09" : "var(--ink-muted)";
  if (icon === "flame") return <Flame size={20} color={color} fill={unlocked ? "#e3911e" : "none"} />;
  if (icon === "target") return <Target size={20} color={color} />;
  if (icon === "trophy") return <Trophy size={20} color={color} />;
  if (icon === "sparkles") return <Sparkles size={20} color={color} />;
  if (icon === "crown") return <Crown size={20} color={color} />;
  return <Rocket size={20} color={color} />;
}

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [lang, setLang] = useState<Lang>("en");
  const [joinCode, setJoinCode] = useState("");
  const [joinMsg, setJoinMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [toast, setToast] = useState<{ msg: string; xp?: number } | null>(null);

  async function loadDash() {
    const r = await fetch("/api/dashboard");
    if (r.status === 401) {
      router.push("/auth?mode=login");
      return;
    }
    if (!r.ok) return;
    const d = (await r.json()) as DashboardData;
    setData(d);
    setLang(d.user.language);
  }

  useEffect(() => {
    loadDash();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function refillHearts() {
    const res = await fetch("/api/gamification/refill", { method: "POST" });
    if (res.ok) {
      const json = await res.json();
      fireCelebration(false);
      setToast({ msg: "Hearts refilled to full!", xp: json.xpAwarded });
      loadDash();
    }
  }

  async function joinClass(e: React.FormEvent) {
    e.preventDefault();
    setJoinMsg(null);
    const res = await fetch("/api/classes/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ joinCode }),
    });
    const json = await res.json();
    if (!res.ok) {
      setJoinMsg({ type: "error", text: json.error || "Could not join class." });
      return;
    }
    setJoinCode("");
    fireCelebration(false);
    setJoinMsg({ type: "success", text: `Joined class: ${json.className}!` });
    loadDash();
  }

  const t = UI_COPY[lang];
  const g = data?.gamification;

  return (
    <AppShell
      lang={lang}
      onLanguageChange={setLang}
      hudOverride={
        data
          ? {
              role: data.user.role,
              xp: g?.xp ?? 0,
              streakDays: g?.streakDays ?? 0,
              hearts: g?.hearts ?? 5,
            }
          : undefined
      }
    >
      <div className="page-wrap animate-in">
        {toast && (
          <XpToast message={toast.msg} xp={toast.xp} onDone={() => setToast(null)} />
        )}

        {!data || !g ? (
          <div className="card" style={{ padding: 36, textAlign: "center" }}>
            <p className="muted">Loading your SkillX dashboard…</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            {/* Hero Banner */}
            <header className="card-hero" style={{ padding: 26 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
                <div>
                  <span className="badge" style={{ background: "rgba(255,255,255,0.2)", color: "#fff", marginBottom: 10 }}>
                    Level {g.level.level} · {pickText(lang, g.level.titleEn, g.level.titleHi)}
                  </span>
                  <h1 style={{ fontSize: "clamp(1.65rem, 3.6vw, 2.2rem)", fontWeight: 800, lineHeight: 1.15 }}>
                    {t.dashboard.welcomePrefix} {data.user.displayName}!
                  </h1>
                  <p style={{ opacity: 0.9, fontSize: "0.94rem", marginTop: 6 }}>
                    {data.activeRoadmap
                      ? `${pickText(lang, data.activeRoadmap.titleEn, data.activeRoadmap.titleHi)} · ${data.activeRoadmap.completedLessons}/${data.activeRoadmap.totalLessons} lessons done`
                      : t.dashboard.noRoadmap}
                  </p>
                </div>

                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {data.nextLesson ? (
                    <Link href={`/lessons/${data.nextLesson.id}`} className="btn btn-amber">
                      {t.actions.continueLearning} <ArrowRight size={16} />
                    </Link>
                  ) : data.activeRoadmap ? (
                    <Link href={`/roadmaps/${data.activeRoadmap.slug}`} className="btn btn-amber">
                      Open Skill Path <ArrowRight size={16} />
                    </Link>
                  ) : (
                    <Link href="/roadmaps" className="btn btn-amber">
                      Pick Roadmap <ArrowRight size={16} />
                    </Link>
                  )}
                  <Link href="/onboarding" className="btn btn-secondary btn-sm">
                    <Compass size={15} /> Goal
                  </Link>
                </div>
              </div>

              {/* Level XP bar */}
              <div style={{ marginTop: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.78rem", fontWeight: 700, opacity: 0.92, marginBottom: 6 }}>
                  <span>Level {g.level.level} Progress</span>
                  <span>{g.xp} / {g.level.nextLevelXp} XP</span>
                </div>
                <div style={{ height: 12, borderRadius: 999, background: "rgba(255,255,255,0.22)", overflow: "hidden", padding: 2 }}>
                  <div
                    style={{
                      height: "100%",
                      width: `${g.level.progressPercent}%`,
                      borderRadius: 999,
                      background: "linear-gradient(90deg, #f2a93b, #ffd97d)",
                      transition: "width 0.5s ease",
                    }}
                  />
                </div>
              </div>
            </header>

            {/* Gamification Stats Strip */}
            <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))" }}>
              <div className="card" style={{ padding: 18, display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ width: 46, height: 46, borderRadius: 14, background: "var(--amber-soft)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Flame size={24} fill="#e3911e" color="#b66d09" />
                </div>
                <div>
                  <div style={{ fontSize: "1.45rem", fontWeight: 800, lineHeight: 1.1 }}>{g.streakDays}</div>
                  <div className="muted" style={{ fontSize: "0.78rem", fontWeight: 700 }}>
                    Day Streak (best {g.longestStreak})
                  </div>
                </div>
              </div>

              <div className="card" style={{ padding: 18, display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ width: 46, height: 46, borderRadius: 14, background: "var(--blue-soft)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Zap size={24} fill="#4682ad" color="#2f6083" />
                </div>
                <div>
                  <div style={{ fontSize: "1.45rem", fontWeight: 800, lineHeight: 1.1 }}>{g.xp}</div>
                  <div className="muted" style={{ fontSize: "0.78rem", fontWeight: 700 }}>
                    Total XP (+{g.xpToday} today)
                  </div>
                </div>
              </div>

              <div className="card" style={{ padding: 18, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 46, height: 46, borderRadius: 14, background: "var(--coral-soft)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Heart size={23} fill="#dc4c4c" color="#ad2f2f" />
                  </div>
                  <div>
                    <div style={{ fontSize: "1.45rem", fontWeight: 800, lineHeight: 1.1 }}>
                      {g.hearts}/{g.maxHearts}
                    </div>
                    <div className="muted" style={{ fontSize: "0.78rem", fontWeight: 700 }}>Focus Hearts</div>
                  </div>
                </div>
                {g.hearts < g.maxHearts && (
                  <button type="button" className="btn btn-secondary btn-sm" onClick={refillHearts} title="Free practice refill">
                    <RefreshCw size={13} /> Refill
                  </button>
                )}
              </div>
            </div>

            {/* Daily Quests + Active Roadmap / Class */}
            <div style={{ display: "grid", gap: 18, gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))" }}>
              {/* Daily Quests */}
              <section className="card-elevated" style={{ padding: 22 }}>
                <h2 style={{ fontSize: "1.12rem", fontWeight: 800, marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
                  <Target size={20} color="var(--green)" />
                  {lang === "hi" ? "आज के क्वेस्ट" : "Daily Quests"}
                </h2>
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  {g.quests.map((q) => (
                    <div key={q.id}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.88rem", fontWeight: 700, marginBottom: 6 }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                          {q.done && <CheckCircle2 size={15} color="var(--green)" />}
                          {pickText(lang, q.titleEn, q.titleHi)}
                        </span>
                        <span style={{ color: q.done ? "var(--green-dark)" : "var(--ink-muted)" }}>
                          {q.current}/{q.target}
                        </span>
                      </div>
                      <div className="progress-track">
                        <div
                          className="progress-fill"
                          style={{ width: `${Math.min(100, (q.current / q.target) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Active Path + Join Class */}
              <section className="card-elevated" style={{ padding: 22, display: "flex", flexDirection: "column", gap: 16 }}>
                <div>
                  <h2 style={{ fontSize: "1.12rem", fontWeight: 800, marginBottom: 10, display: "flex", alignItems: "center", gap: 8 }}>
                    <Users size={19} color="var(--blue)" />
                    {lang === "hi" ? "शिक्षक की कक्षा से जुड़ें" : "Join a Teacher's Class"}
                  </h2>
                  <form onSubmit={joinClass} style={{ display: "flex", gap: 8 }}>
                    <input
                      className="input"
                      value={joinCode}
                      onChange={(e) => setJoinCode(e.target.value)}
                      placeholder="Code (e.g., SX-AB1234)"
                      required
                    />
                    <button type="submit" className="btn btn-blue btn-sm">Join</button>
                  </form>
                  {joinMsg && (
                    <div className={`alert alert-${joinMsg.type}`} style={{ marginTop: 8, fontSize: "0.8rem" }}>
                      {joinMsg.text}
                    </div>
                  )}
                </div>

                {data.joinedClasses.length > 0 && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {data.joinedClasses.map((c) => (
                      <span key={c.id} className="badge badge-green">
                        {c.name} ({c.join_code})
                      </span>
                    ))}
                  </div>
                )}

                {data.assignments.length > 0 && (
                  <div>
                    <div style={{ fontSize: "0.8rem", fontWeight: 800, color: "var(--ink-muted)", marginBottom: 6, display: "flex", alignItems: "center", gap: 5 }}>
                      <ClipboardList size={14} /> Assigned Quests
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      {data.assignments.map((a) => (
                        <div key={a.id} style={{ padding: "8px 11px", borderRadius: 10, background: "var(--beige)", fontSize: "0.84rem", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                          <span style={{ fontWeight: 700 }}>{a.title}</span>
                          {a.lesson_id && (
                            <Link href={`/lessons/${a.lesson_id}`} className="badge badge-blue">
                              Open →
                            </Link>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            </div>

            {/* Badges Shelf */}
            <section className="card-elevated" style={{ padding: 22 }}>
              <h2 style={{ fontSize: "1.12rem", fontWeight: 800, marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
                <Trophy size={20} color="var(--amber-dark)" />
                {lang === "hi" ? "बैज और उपलब्धियाँ" : "Achievement Badges"}
              </h2>
              <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))" }}>
                {g.badges.map((b) => (
                  <div
                    key={b.id}
                    style={{
                      padding: 14,
                      borderRadius: 14,
                      border: `2px solid ${b.unlocked ? "var(--amber)" : "var(--border)"}`,
                      background: b.unlocked ? "var(--amber-soft)" : "var(--beige)",
                      opacity: b.unlocked ? 1 : 0.62,
                      textAlign: "center",
                    }}
                  >
                    <div
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 999,
                        background: b.unlocked ? "#fff" : "var(--beige-deep)",
                        margin: "0 auto 8px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        border: `2px solid ${b.unlocked ? "var(--amber)" : "var(--border-strong)"}`,
                      }}
                    >
                      <BadgeIcon icon={b.icon} unlocked={b.unlocked} />
                    </div>
                    <div style={{ fontWeight: 800, fontSize: "0.86rem" }}>
                      {pickText(lang, b.titleEn, b.titleHi)}
                    </div>
                    <div className="muted" style={{ fontSize: "0.74rem", marginTop: 2 }}>
                      {pickText(lang, b.descEn, b.descHi)}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </AppShell>
  );
}
