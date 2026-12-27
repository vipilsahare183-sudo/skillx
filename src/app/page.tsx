"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Code2,
  Globe2,
  Sparkles,
  ShieldCheck,
  GraduationCap,
  BookOpen,
  Flame,
  Zap,
  Heart,
  Trophy,
  Star,
  Check,
  Terminal,
  Languages,
  Lock,
} from "lucide-react";
import { SkillXLogo } from "@/components/SkillXLogo";
import { UI_COPY, type Lang } from "@/lib/i18n";

type RoadmapCard = {
  id: string;
  slug: string;
  titleEn: string;
  titleHi: string;
  category: string;
  summaryEn: string;
  summaryHi: string;
  estimatedHours: number;
  totalLessons: number;
};

export default function LandingPage() {
  const [lang, setLang] = useState<Lang>("en");
  const [role, setRole] = useState<"learner" | "teacher">("learner");
  const [roadmaps, setRoadmaps] = useState<RoadmapCard[]>([]);
  const [signedInRole, setSignedInRole] = useState<"learner" | "teacher" | null>(null);

  useEffect(() => {
    fetch("/api/roadmaps")
      .then((r) => r.json())
      .then((d) => setRoadmaps(d.roadmaps || []))
      .catch(() => {});
    fetch("/api/auth/me")
      .then(async (r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user) setSignedInRole(d.user.role === "teacher" ? "teacher" : "learner");
      })
      .catch(() => {});
  }, []);

  const t = UI_COPY[lang];

  function renderIcon(category: string) {
    if (category.includes("Web")) return <Globe2 size={21} color="var(--blue)" />;
    if (category.includes("AI")) return <Sparkles size={21} color="var(--green)" />;
    return <Code2 size={21} color="var(--green-dark)" />;
  }

  return (
    <div style={{ minHeight: "100vh" }}>
      {/* Glassmorphic Global Header */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 30,
          background: "rgba(250, 248, 244, 0.82)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <div
          style={{
            maxWidth: 1140,
            margin: "0 auto",
            padding: "14px 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <SkillXLogo />
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setLang(lang === "en" ? "hi" : "en")}
            >
              <Languages size={15} />
              <span>{lang === "en" ? "हिन्दी" : "English"}</span>
            </button>
            {signedInRole ? (
              <Link
                href={signedInRole === "teacher" ? "/teacher" : "/dashboard"}
                className="btn btn-primary btn-sm"
              >
                Open Workspace <ArrowRight size={15} />
              </Link>
            ) : (
              <>
                <Link href="/auth?mode=login" className="btn btn-ghost btn-sm">
                  {t.actions.signIn}
                </Link>
                <Link href={`/auth?mode=signup&role=${role}`} className="btn btn-primary btn-sm">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Executive Hero + Realistic OS Preview */}
      <section
        style={{
          maxWidth: 1140,
          margin: "0 auto",
          padding: "44px 20px 56px",
          display: "grid",
          gap: 44,
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          alignItems: "center",
        }}
      >
        <div className="animate-in">
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "5px 12px 5px 6px", borderRadius: 999, background: "var(--surface)", border: "1px solid var(--border)", boxShadow: "var(--shadow-xs)", marginBottom: 20 }}>
            <span className="badge badge-green">v1.0 Global</span>
            <span style={{ fontSize: "0.79rem", fontWeight: 600, color: "var(--ink-secondary)" }}>
              {lang === "hi" ? "छात्रों और शिक्षकों के लिए फ्री" : "Free for learners & classrooms"}
            </span>
          </div>

          <h1
            style={{
              fontSize: "clamp(2.25rem, 4.8vw, 3.6rem)",
              fontWeight: 800,
              lineHeight: 1.06,
              letterSpacing: "-0.035em",
              marginBottom: 18,
              color: "var(--ink)",
            }}
          >
            {lang === "hi" ? (
              "भ्रम से असली क्षमता तक — हर दिन सीखें और साबित करें।"
            ) : (
              <>
                From confusion to{" "}
                <span
                  style={{
                    background: "linear-gradient(120deg, var(--green) 0%, var(--blue) 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  real capability
                </span>
                .
              </>
            )}
          </h1>

          <p className="secondary" style={{ fontSize: "1.06rem", lineHeight: 1.65, marginBottom: 28, maxWidth: 530 }}>
            {lang === "hi"
              ? "संरचित स्किल पाथ, स्ट्रीक, XP, क्वेस्ट, ब्राउज़र में चलने वाला Python एडिटर और सुरक्षित AI मेंटर — दुनिया भर के छात्रों और शिक्षकों के लिए।"
              : "Structured skill paths, Duolingo-style streaks & XP, an in-browser Python lab, and a hints-first AI Mentor — built for independent learners and modern classrooms."}
          </p>

          {/* Role Picker */}
          <div style={{ marginBottom: 22 }}>
            <div style={{ fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", color: "var(--ink-muted)", marginBottom: 10 }}>
              {lang === "hi" ? "अपनी भूमिका चुनें" : "Select your workspace"}
            </div>
            <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 1fr" }}>
              <button
                type="button"
                onClick={() => setRole("learner")}
                style={{
                  textAlign: "left",
                  padding: 16,
                  borderRadius: 16,
                  cursor: "pointer",
                  border: `1.5px solid ${role === "learner" ? "var(--green)" : "var(--border-strong)"}`,
                  background: role === "learner" ? "var(--green-soft)" : "var(--surface)",
                  boxShadow: role === "learner" ? "0 0 0 3px rgba(30,107,76,0.1)" : "var(--shadow-xs)",
                  transition: "all 0.16s ease",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <span style={{ width: 36, height: 36, borderRadius: 10, background: role === "learner" ? "var(--green)" : "var(--beige)", color: role === "learner" ? "#fff" : "var(--green-dark)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                    <BookOpen size={18} />
                  </span>
                  {role === "learner" && (
                    <span style={{ width: 20, height: 20, borderRadius: 999, background: "var(--green)", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                      <Check size={12} strokeWidth={3} />
                    </span>
                  )}
                </div>
                <div style={{ fontWeight: 800, fontSize: "0.97rem" }}>
                  {lang === "hi" ? "छात्र (Learner)" : "I am a Learner"}
                </div>
                <div className="muted" style={{ fontSize: "0.78rem", marginTop: 2 }}>
                  {lang === "hi" ? "पाथ, XP और प्रोजेक्ट्स" : "Roadmaps, XP & projects"}
                </div>
              </button>

              <button
                type="button"
                onClick={() => setRole("teacher")}
                style={{
                  textAlign: "left",
                  padding: 16,
                  borderRadius: 16,
                  cursor: "pointer",
                  border: `1.5px solid ${role === "teacher" ? "var(--blue)" : "var(--border-strong)"}`,
                  background: role === "teacher" ? "var(--blue-soft)" : "var(--surface)",
                  boxShadow: role === "teacher" ? "0 0 0 3px rgba(53,108,150,0.1)" : "var(--shadow-xs)",
                  transition: "all 0.16s ease",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <span style={{ width: 36, height: 36, borderRadius: 10, background: role === "teacher" ? "var(--blue)" : "var(--beige)", color: role === "teacher" ? "#fff" : "var(--blue-dark)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                    <GraduationCap size={19} />
                  </span>
                  {role === "teacher" && (
                    <span style={{ width: 20, height: 20, borderRadius: 999, background: "var(--blue)", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                      <Check size={12} strokeWidth={3} />
                    </span>
                  )}
                </div>
                <div style={{ fontWeight: 800, fontSize: "0.97rem" }}>
                  {lang === "hi" ? "शिक्षक (Teacher)" : "I am a Teacher"}
                </div>
                <div className="muted" style={{ fontSize: "0.78rem", marginTop: 2 }}>
                  {lang === "hi" ? "क्लास कोड व असाइनमेंट" : "Class codes & quests"}
                </div>
              </button>
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <Link
              href={`/auth?mode=signup&role=${role}`}
              className={`btn ${role === "teacher" ? "btn-blue" : "btn-primary"}`}
              style={{ padding: "13px 26px", fontSize: "0.96rem" }}
            >
              {role === "teacher"
                ? lang === "hi" ? "शिक्षक स्टूडियो शुरू करें" : "Launch Teacher Studio"
                : lang === "hi" ? "सीखना शुरू करें" : "Start as Learner"}
              <ArrowRight size={17} />
            </Link>
            <Link href="/auth?mode=login" className="btn btn-secondary">
              {t.actions.signIn}
            </Link>
          </div>
        </div>

        {/* Realistic Product Frame Preview */}
        <div
          className="animate-in"
          style={{
            background: "linear-gradient(145deg, rgba(255,255,255,0.95) 0%, rgba(250,248,244,0.95) 100%)",
            border: "1px solid var(--border-strong)",
            borderRadius: 26,
            boxShadow: "var(--shadow-lg)",
            overflow: "hidden",
          }}
        >
          {/* Window chrome */}
          <div style={{ padding: "11px 16px", background: "var(--beige)", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", gap: 6 }}>
              <span style={{ width: 10, height: 10, borderRadius: 99, background: "#df6b62" }} />
              <span style={{ width: 10, height: 10, borderRadius: 99, background: "#eab84c" }} />
              <span style={{ width: 10, height: 10, borderRadius: 99, background: "#53b874" }} />
            </div>
            <span style={{ fontSize: "0.73rem", fontWeight: 600, color: "var(--ink-muted)" }}>
              skillx.app/roadmaps/python-programming
            </span>
            <span style={{ width: 32 }} />
          </div>

          <div style={{ padding: 22 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 18, flexWrap: "wrap" }}>
              <span className="hud-pill" style={{ color: "var(--amber-dark)" }}>
                <Flame size={14} fill="#d98816" color="#a66207" /> 7-day streak
              </span>
              <span className="hud-pill" style={{ color: "var(--blue-dark)" }}>
                <Zap size={14} fill="#356c96" color="#254f70" /> 340 XP
              </span>
              <span className="hud-pill" style={{ color: "var(--coral-dark)" }}>
                <Heart size={14} fill="#cf4545" color="#9e2929" /> 5/5
              </span>
            </div>

            <div className="card-hero" style={{ padding: 18, marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: "0.72rem", fontWeight: 700, opacity: 0.8, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    Level 3 · Maker
                  </div>
                  <div style={{ fontSize: "1.18rem", fontWeight: 800, marginTop: 2 }}>
                    Python Foundations
                  </div>
                </div>
                <span style={{ fontSize: "1.35rem", fontWeight: 800, color: "#ffd27a" }}>68%</span>
              </div>
              <div style={{ marginTop: 12, height: 8, borderRadius: 999, background: "rgba(255,255,255,0.22)", overflow: "hidden" }}>
                <div style={{ width: "68%", height: "100%", borderRadius: 999, background: "linear-gradient(90deg, #f3ab3b, #ffe08a)" }} />
              </div>
            </div>

            {/* Connected Winding Path Preview */}
            <div style={{ position: "relative", padding: "6px 0" }}>
              <svg
                viewBox="0 0 320 220"
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
                fill="none"
              >
                <path
                  d="M115 36 C 210 56, 210 92, 195 112 C 178 134, 105 148, 128 186"
                  stroke="#d3c9b7"
                  strokeWidth="4"
                  strokeDasharray="6 7"
                  strokeLinecap="round"
                />
              </svg>

              <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 18 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14, paddingLeft: 44 }}>
                  <div style={{ width: 52, height: 52, borderRadius: 999, background: "linear-gradient(180deg,#f3ab3b,#d98816)", border: "3px solid var(--amber-dark)", boxShadow: "0 4px 0 var(--amber-dark)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>
                    <Star size={22} fill="#fff" />
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: "0.9rem" }}>Variables &amp; Types</div>
                    <div className="muted" style={{ fontSize: "0.75rem" }}>Mastered · +50 XP</div>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 14, justifyContent: "flex-end", paddingRight: 36 }}>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontWeight: 800, fontSize: "0.9rem", color: "var(--green-dark)" }}>if / else Decisions</div>
                    <div className="muted" style={{ fontSize: "0.75rem" }}>Up next · 12 min</div>
                  </div>
                  <div className="animate-bob" style={{ width: 58, height: 58, borderRadius: 999, background: "linear-gradient(180deg,#2a8560,#1e6b4c)", border: "3px solid var(--green-dark)", boxShadow: "0 5px 0 var(--green-dark), 0 0 0 8px rgba(30,107,76,0.13)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>
                    <Zap size={24} fill="#fff" />
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 14, paddingLeft: 56 }}>
                  <div style={{ width: 50, height: 50, borderRadius: 15, background: "var(--beige-deep)", border: "2px solid var(--border-strong)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--ink-muted)" }}>
                    <Trophy size={22} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "0.88rem" }}>Mini Quiz App Project</div>
                    <div className="muted" style={{ fontSize: "0.75rem" }}>Capstone · +100 XP</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Global Trust & Pillars Strip */}
      <section style={{ maxWidth: 1140, margin: "0 auto", padding: "0 20px 56px" }}>
        <div
          className="card"
          style={{
            padding: "20px 24px",
            display: "grid",
            gap: 18,
            gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
          }}
        >
          {[
            { Icon: Terminal, title: "Browser Python Lab", desc: "Real Pyodide execution · ₹0 server cost" },
            { Icon: Languages, title: "Bilingual Foundation", desc: "English & हिन्दी ready for global scale" },
            { Icon: ShieldCheck, title: "Student Privacy First", desc: "Zero ads, hashed auth, anonymized classes" },
            { Icon: Lock, title: "Honest AI & Grading", desc: "Hints-first mentor & transparent checklists" },
          ].map(({ Icon, title, desc }) => (
            <div key={title} style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
              <span style={{ width: 38, height: 38, borderRadius: 11, background: "var(--beige)", border: "1px solid var(--border)", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "var(--green-dark)", flexShrink: 0 }}>
                <Icon size={18} />
              </span>
              <div>
                <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>{title}</div>
                <div className="muted" style={{ fontSize: "0.78rem" }}>{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Starter Paths */}
      <section style={{ maxWidth: 1140, margin: "0 auto", padding: "0 20px 64px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 22, flexWrap: "wrap", gap: 10 }}>
          <div>
            <span className="badge badge-blue" style={{ marginBottom: 8 }}>Curated Curriculum</span>
            <h2 style={{ fontSize: "1.65rem", fontWeight: 800, letterSpacing: "-0.02em" }}>
              {t.landing.starterPaths}
            </h2>
          </div>
          <Link href={`/auth?mode=signup&role=${role}`} className="btn btn-secondary btn-sm">
            Explore All Tracks <ArrowRight size={14} />
          </Link>
        </div>

        <div style={{ display: "grid", gap: 18, gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>
          {roadmaps.map((rm) => (
            <div key={rm.id} className="card-elevated" style={{ padding: 24, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 18 }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 13, background: "var(--beige)", border: "1px solid var(--border)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                    {renderIcon(rm.category)}
                  </div>
                  <span className="badge badge-amber">
                    <Zap size={11} /> +{rm.totalLessons * 50 + 100} XP
                  </span>
                </div>
                <h3 style={{ fontSize: "1.16rem", fontWeight: 800, marginBottom: 8 }}>
                  {lang === "hi" ? rm.titleHi : rm.titleEn}
                </h3>
                <p className="secondary" style={{ fontSize: "0.9rem", lineHeight: 1.58 }}>
                  {lang === "hi" ? rm.summaryHi : rm.summaryEn}
                </p>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 12, borderTop: "1px solid var(--border)" }}>
                <span className="muted" style={{ fontSize: "0.8rem", fontWeight: 600 }}>
                  {rm.totalLessons} lessons · ~{rm.estimatedHours}h
                </span>
                <Link href={`/auth?mode=signup&role=${role}`} className="btn btn-primary btn-sm">
                  Start <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <footer
        style={{
          maxWidth: 1140,
          margin: "0 auto",
          padding: "24px 20px 48px",
          borderTop: "1px solid var(--border)",
          display: "flex",
          flexWrap: "wrap",
          gap: 12,
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: "0.82rem",
          color: "var(--ink-muted)",
        }}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 700, color: "var(--ink-secondary)" }}>
          <ShieldCheck size={15} color="var(--green)" /> SkillX — {t.tagline}
        </span>
        <span>{t.landing.privacyNote}</span>
      </footer>
    </div>
  );
}
