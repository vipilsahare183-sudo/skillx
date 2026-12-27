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
  Map as MapIcon,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { fireCelebration, XpToast } from "@/components/CelebrationToast";
import { UI_COPY, pickText, type Lang } from "@/lib/i18n";

type DashboardData = {
  user: { displayName: string; role: "learner" | "teacher"; language: Lang };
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
  nextLesson: { id: string; titleEn: string; titleHi: string; estimatedMinutes: number } | null;
  joinedClasses: Array<{ id: string; name: string; join_code: string; teacher_name: string | null }>;
  assignments: Array<{ id: string; title: string; lesson_id: string | null; due_note: string; class_name: string }>;
};

function BadgeIcon({ icon, unlocked }: { icon: string; unlocked: boolean }) {
  const color = unlocked ? "#a66207" : "var(--ink-muted)";
  if (icon === "flame") return <Flame size={19} color={color} fill={unlocked ? "#d98816" : "none"} />;
  if (icon === "target") return <Target size={19} color={color} />;
  if (icon === "trophy") return <Trophy size={19} color={color} />;
  if (icon === "sparkles") return <Sparkles size={19} color={color} />;
  if (icon === "crown") return <Crown size={19} color={color} />;
  return <Rocket size={19} color={color} />;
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
      setToast({ msg: "Focus hearts refilled!", xp: json.xpAwarded });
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
  const pct = data?.activeRoadmap?.progressPercent ?? 0;
  const ringR = 38;
  const ringC = 2 * Math.PI * ringR;
  const ringOffset = ringC - (pct / 100) * ringC;
  const days = ["M", "T", "W", "T", "F", "S", "S"];

  return (
    <AppShell
      lang={lang}
      onLanguageChange={setLang}
      hudOverride={
        data
          ? { role: data.user.role, xp: g?.xp ?? 0, streakDays: g?.streakDays ?? 0, hearts: g?.hearts ?? 5 }
          : undefined
      }
    >
      <div className="page-wrap animate-in">
        {toast && <XpToast message={toast.msg} xp={toast.xp} onDone={() => setToast(null)} />}

        {!data || !g ? (
          <div className="card" style={{ padding: 48, textAlign: "center" }}>
            <p className="muted">Loading your SkillX workspace…</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            {/* Executive-Learner Hero with Progress Ring */}
            <header className="card-hero" style={{ padding: "28px 28px 26px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 22 }}>
                <div style={{ maxWidth: 580 }}>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
                    <span className="badge" style={{ background: "rgba(255,255,255,0.18)", color: "#fff" }}>
                      Level {g.level.level} · {pickText(lang, g.level.titleEn, g.level.titleHi)}
                    </span>
                    <span className="badge" style={{ background: "rgba(243,171,59,0.92)", color: "#1f1606" }}>
                      <Zap size={12} /> {g.xp} / {g.level.nextLevelXp} XP
                    </span>
                  </div>
                  <h1 style={{ fontSize: "clamp(1.7rem, 3.4vw, 2.3rem)", fontWeight: 800, letterSpacing: "-0.025em", lineHeight: 1.15 }}>
                    {t.dashboard.welcomePrefix} {data.user.displayName}
                  </h1>
                  <p style={{ opacity: 0.88, fontSize: "0.96rem", marginTop: 6 }}>
                    {data.activeRoadmap
                      ? `${pickText(lang, data.activeRoadmap.titleEn, data.activeRoadmap.titleHi)} — ${data.activeRoadmap.completedLessons} of ${data.activeRoadmap.totalLessons} lessons mastered`
                      : t.dashboard.noRoadmap}
                  </p>
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 20 }}>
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
                        Explore Roadmaps <ArrowRight size={16} />
                      </Link>
                    )}
                    {data.activeRoadmap && (
                      <Link
                        href={`/roadmaps/${data.activeRoadmap.slug}`}
                        className="btn btn-sm"
                        style={{ background: "rgba(255,255,255,0.14)", color: "#fff", border: "1px solid rgba(255,255,255,0.28)" }}
                      >
                        <MapIcon size={15} /> Skill Path
                      </Link>
                    )}
                    <Link
                      href="/onboarding"
                      className="btn btn-sm"
                      style={{ background: "rgba(255,255,255,0.08)", color: "#fff", border: "1px solid rgba(255,255,255,0.22)" }}
                    >
                      <Compass size={15} /> Goal
                    </Link>
                  </div>
                </div>

                {/* SVG Mastery Ring */}
                <div style={{ position: "relative", width: 104, height: 104, flexShrink: 0 }}>
                  <svg width="104" height="104" style={{ transform: "rotate(-90deg)" }}>
                    <circle cx="52" cy="52" r={ringR} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="9" />
                    <circle
                      cx="52"
                      cy="52"
                      r={ringR}
                      fill="none"
                      stroke="#f3ab3b"
                      strokeWidth="9"
                      strokeLinecap="round"
                      strokeDasharray={ringC}
                      strokeDashoffset={ringOffset}
                      style={{ transition: "stroke-dashoffset 0.7s ease" }}
                    />
                  </svg>
                  <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                    <span style={{ fontSize: "1.3rem", fontWeight: 800, lineHeight: 1 }}>{pct}%</span>
                    <span style={{ fontSize: "0.66rem", fontWeight: 600, opacity: 0.85, marginTop: 2 }}>Mastery</span>
                  </div>
                </div>
              </div>
            </header>

            {/* KPI Strip + 7-Day Streak Bar */}
            <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))" }}>
              <div className="card-elevated" style={{ padding: 18 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 7, fontWeight: 700, fontSize: "0.86rem", color: "var(--ink-secondary)" }}>
                    <Flame size={17} fill="#d98816" color="#a66207" /> Daily Streak
                  </span>
                  <span style={{ fontSize: "1.2rem", fontWeight: 800 }}>{g.streakDays}d</span>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 5 }}>
                  {days.map((d, i) => {
                    const lit = i < Math.min(7, g.streakDays);
                    return (
                      <div
                        key={i}
                        style={{
                          height: 28,
                          borderRadius: 8,
                          background: lit ? "var(--amber)" : "var(--beige)",
                          color: lit ? "#fff" : "var(--ink-muted)",
                          fontSize: "0.7rem",
                          fontWeight: 700,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {d}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="card-elevated" style={{ padding: 18, display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ width: 46, height: 46, borderRadius: 13, background: "var(--blue-soft)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Zap size={22} fill="#356c96" color="#254f70" />
                </div>
                <div>
                  <div style={{ fontSize: "1.55rem", fontWeight: 800, lineHeight: 1.05 }}>{g.xp}</div>
                  <div className="muted" style={{ fontSize: "0.8rem", fontWeight: 600 }}>Total XP · +{g.xpToday} today</div>
                </div>
              </div>

              <div className="card-elevated" style={{ padding: 18, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 46, height: 46, borderRadius: 13, background: "var(--coral-soft)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Heart size={21} fill="#cf4545" color="#9e2929" />
                  </div>
                  <div>
                    <div style={{ fontSize: "1.55rem", fontWeight: 800, lineHeight: 1.05 }}>
                      {g.hearts}/{g.maxHearts}
                    </div>
                    <div className="muted" style={{ fontSize: "0.8rem", fontWeight: 600 }}>Focus Hearts</div>
                  </div>
                </div>
                {g.hearts < g.maxHearts && (
                  <button type="button" className="btn btn-secondary btn-sm" onClick={refillHearts}>
                    <RefreshCw size={13} /> Refill
                  </button>
                )}
              </div>
            </div>

            {/* Quests + Classroom */}
            <div style={{ display: "grid", gap: 18, gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))" }}>
              <section className="card-elevated" style={{ padding: 24 }}>
                <h2 style={{ fontSize: "1.1rem", fontWeight: 800, marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
                  <Target size={19} color="var(--green)" />
                  {lang === "hi" ? "आज के क्वेस्ट" : "Daily Quests"}
                </h2>
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  {g.quests.map((q) => (
                    <div key={q.id}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.88rem", fontWeight: 600, marginBottom: 6 }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                          {q.done ? <CheckCircle2 size={15} color="var(--green)" /> : <span style={{ width: 8, height: 8, borderRadius: 99, background: "var(--border-strong)" }} />}
                          {pickText(lang, q.titleEn, q.titleHi)}
                        </span>
                        <span style={{ color: q.done ? "var(--green-dark)" : "var(--ink-muted)", fontWeight: 700 }}>
                          {q.current}/{q.target}
                        </span>
                      </div>
                      <div className="progress-track">
                        <div className="progress-fill" style={{ width: `${Math.min(100, (q.current / q.target) * 100)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="card-elevated" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
                <div>
                  <h2 style={{ fontSize: "1.1rem", fontWeight: 800, marginBottom: 10, display: "flex", alignItems: "center", gap: 8 }}>
                    <Users size={19} color="var(--blue)" />
                    {lang === "hi" ? "शिक्षक की कक्षा से जुड़ें" : "Join a Classroom"}
                  </h2>
                  <form onSubmit={joinClass} style={{ display: "flex", gap: 8 }}>
                    <input
                      className="input"
                      value={joinCode}
                      onChange={(e) => setJoinCode(e.target.value)}
                      placeholder="Enter join code (e.g., SX-AB1234)"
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
                        {c.name} · {c.join_code}
                      </span>
                    ))}
                  </div>
                )}

                {data.assignments.length > 0 && (
                  <div>
                    <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--ink-muted)", marginBottom: 7, display: "flex", alignItems: "center", gap: 5 }}>
                      <ClipboardList size={14} /> Assigned Quests
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      {data.assignments.map((a) => (
                        <div key={a.id} style={{ padding: "9px 12px", borderRadius: 10, background: "var(--beige)", fontSize: "0.85rem", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                          <span style={{ fontWeight: 600 }}>{a.title}</span>
                          {a.lesson_id && (
                            <Link href={`/lessons/${a.lesson_id}`} className="badge badge-blue">Start →</Link>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            </div>

            {/* Achievements Shelf */}
            <section className="card-elevated" style={{ padding: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <h2 style={{ fontSize: "1.1rem", fontWeight: 800, display: "flex", alignItems: "center", gap: 8 }}>
                  <Trophy size={19} color="var(--amber-dark)" />
                  {lang === "hi" ? "बैज और उपलब्धियाँ" : "Milestones & Badges"}
                </h2>
                <span className="badge badge-beige">
                  {g.badges.filter((b) => b.unlocked).length}/{g.badges.length} unlocked
                </span>
              </div>
              <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))" }}>
                {g.badges.map((b) => (
                  <div
                    key={b.id}
                    style={{
                      padding: 15,
                      borderRadius: 14,
                      border: `1px solid ${b.unlocked ? "rgba(217,136,22,0.5)" : "var(--border)"}`,
                      background: b.unlocked ? "linear-gradient(180deg,#fffaf0 0%,#fdf1d6 100%)" : "var(--cream)",
                      opacity: b.unlocked ? 1 : 0.6,
                      textAlign: "center",
                    }}
                  >
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 999,
                        background: b.unlocked ? "#fff" : "var(--beige-deep)",
                        margin: "0 auto 8px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        border: `1px solid ${b.unlocked ? "rgba(217,136,22,0.55)" : "var(--border-strong)"}`,
                      }}
                    >
                      <BadgeIcon icon={b.icon} unlocked={b.unlocked} />
                    </div>
                    <div style={{ fontWeight: 700, fontSize: "0.86rem" }}>
                      {pickText(lang, b.titleEn, b.titleHi)}
                    </div>
                    <div className="muted" style={{ fontSize: "0.73rem", marginTop: 2 }}>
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
