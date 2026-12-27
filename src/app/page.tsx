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
    if (category.includes("Web")) return <Globe2 size={22} color="var(--blue)" />;
    if (category.includes("AI")) return <Sparkles size={22} color="var(--green)" />;
    return <Code2 size={22} color="var(--green-dark)" />;
  }

  return (
    <div style={{ minHeight: "100vh" }}>
      {/* Header */}
      <header
        style={{
          maxWidth: 1120,
          margin: "0 auto",
          padding: "18px 20px",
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
            className="btn btn-secondary btn-sm"
            onClick={() => setLang(lang === "en" ? "hi" : "en")}
          >
            {lang === "en" ? "हिन्दी" : "English"}
          </button>
          {signedInRole ? (
            <Link
              href={signedInRole === "teacher" ? "/teacher" : "/dashboard"}
              className="btn btn-primary btn-sm"
            >
              Open App <ArrowRight size={15} />
            </Link>
          ) : (
            <Link href="/auth?mode=login" className="btn btn-secondary btn-sm">
              {t.actions.signIn}
            </Link>
          )}
        </div>
      </header>

      {/* Hero with Role Selection */}
      <section
        style={{
          maxWidth: 1120,
          margin: "0 auto",
          padding: "24px 20px 56px",
          display: "grid",
          gap: 32,
          gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))",
          alignItems: "center",
        }}
      >
        <div className="animate-in">
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
            <span className="badge badge-green">
              <Flame size={13} fill="#e3911e" color="#b66d09" /> Gamified Learning OS
            </span>
            <span className="badge badge-blue">Free · English &amp; हिन्दी</span>
          </div>

          <h1
            style={{
              fontSize: "clamp(2.15rem, 4.7vw, 3.45rem)",
              fontWeight: 800,
              lineHeight: 1.07,
              letterSpacing: "-0.03em",
              marginBottom: 16,
            }}
          >
            {lang === "hi"
              ? "खेलते-सीखते असली स्किल बनाएं — भ्रम से क्षमता तक।"
              : "Master real skills like a game. Go from confusion to capability."}
          </h1>

          <p className="secondary" style={{ fontSize: "1.04rem", lineHeight: 1.6, marginBottom: 24, maxWidth: 540 }}>
            {lang === "hi"
              ? "स्ट्रीक, XP, डेली क्वेस्ट, इंटरएक्टिव स्किल पाथ और AI मेंटर — छात्रों और शिक्षकों दोनों के लिए।"
              : "Streaks, XP, hearts, daily quests, a visual skill path, and a hints-first AI Mentor — built for both learners and teachers."}
          </p>

          {/* Learner vs Teacher Selector AT STARTING */}
          <div style={{ marginBottom: 18 }}>
            <div style={{ fontSize: "0.78rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--ink-muted)", marginBottom: 10 }}>
              {lang === "hi" ? "पहले चुनें — आप कौन हैं?" : "First, choose how you will use SkillX"}
            </div>
            <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 1fr" }}>
              <button
                type="button"
                onClick={() => setRole("learner")}
                style={{
                  textAlign: "left",
                  padding: 16,
                  borderRadius: 18,
                  cursor: "pointer",
                  border: `2.5px solid ${role === "learner" ? "var(--green)" : "var(--border)"}`,
                  background: role === "learner" ? "var(--green-soft)" : "var(--surface)",
                  boxShadow: role === "learner" ? "0 4px 0 var(--green)" : "0 4px 0 var(--border)",
                  transition: "transform 0.12s ease",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 12,
                      background: role === "learner" ? "var(--green)" : "var(--beige)",
                      color: role === "learner" ? "#fff" : "var(--green-dark)",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <BookOpen size={19} />
                  </span>
                  {role === "learner" && (
                    <span style={{ width: 22, height: 22, borderRadius: 999, background: "var(--green)", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                      <Check size={13} strokeWidth={3} />
                    </span>
                  )}
                </div>
                <div style={{ fontWeight: 800, fontSize: "1rem" }}>
                  {lang === "hi" ? "मैं छात्र हूँ" : "I am a Learner"}
                </div>
                <div className="muted" style={{ fontSize: "0.78rem", marginTop: 2 }}>
                  {lang === "hi" ? "XP, स्ट्रीक और प्रोजेक्ट्स" : "Paths, XP, streaks & projects"}
                </div>
              </button>

              <button
                type="button"
                onClick={() => setRole("teacher")}
                style={{
                  textAlign: "left",
                  padding: 16,
                  borderRadius: 18,
                  cursor: "pointer",
                  border: `2.5px solid ${role === "teacher" ? "var(--blue)" : "var(--border)"}`,
                  background: role === "teacher" ? "var(--blue-soft)" : "var(--surface)",
                  boxShadow: role === "teacher" ? "0 4px 0 var(--blue)" : "0 4px 0 var(--border)",
                  transition: "transform 0.12s ease",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 12,
                      background: role === "teacher" ? "var(--blue)" : "var(--beige)",
                      color: role === "teacher" ? "#fff" : "var(--blue-dark)",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <GraduationCap size={20} />
                  </span>
                  {role === "teacher" && (
                    <span style={{ width: 22, height: 22, borderRadius: 999, background: "var(--blue)", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                      <Check size={13} strokeWidth={3} />
                    </span>
                  )}
                </div>
                <div style={{ fontWeight: 800, fontSize: "1rem" }}>
                  {lang === "hi" ? "मैं शिक्षक हूँ" : "I am a Teacher"}
                </div>
                <div className="muted" style={{ fontSize: "0.78rem", marginTop: 2 }}>
                  {lang === "hi" ? "क्लास कोड व असाइनमेंट" : "Classes, quests & progress"}
                </div>
              </button>
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <Link
              href={`/auth?mode=signup&role=${role}`}
              className={`btn ${role === "teacher" ? "btn-blue" : "btn-primary"}`}
              style={{ padding: "13px 26px", fontSize: "0.98rem" }}
            >
              {role === "teacher"
                ? lang === "hi"
                  ? "शिक्षक स्टूडियो शुरू करें"
                  : "Start as Teacher"
                : lang === "hi"
                  ? "सीखना शुरू करें"
                  : "Start as Learner"}
              <ArrowRight size={17} />
            </Link>
            <Link href="/auth?mode=login" className="btn btn-secondary">
              {t.actions.signIn}
            </Link>
          </div>
        </div>

        {/* Gamified Skill Path Live Preview Card */}
        <div className="card-elevated animate-in" style={{ padding: 24, overflow: "hidden" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 8 }}>
            <span className="hud-pill" style={{ color: "var(--amber-dark)" }}>
              <Flame size={15} fill="#e3911e" color="#b66d09" /> 7-Day Streak
            </span>
            <span className="hud-pill" style={{ color: "var(--blue-dark)" }}>
              <Zap size={15} fill="#4682ad" color="#2f6083" /> 240 XP
            </span>
            <span className="hud-pill" style={{ color: "var(--coral-dark)" }}>
              <Heart size={15} fill="#dc4c4c" color="#ad2f2f" /> 5/5
            </span>
          </div>

          <div className="card-hero" style={{ padding: 18, marginBottom: 20 }}>
            <div style={{ fontSize: "0.72rem", fontWeight: 800, opacity: 0.85, textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Stage 1 · Python Programming
            </div>
            <div style={{ fontSize: "1.15rem", fontWeight: 800, marginTop: 2 }}>
              Foundations Quest Path
            </div>
            <div style={{ marginTop: 12, height: 10, borderRadius: 999, background: "rgba(255,255,255,0.22)", overflow: "hidden" }}>
              <div style={{ width: "62%", height: "100%", borderRadius: 999, background: "#f2a93b" }} />
            </div>
          </div>

          {/* Mini Winding Nodes */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, padding: "6px 0" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, transform: "translateX(-28px)" }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 999,
                  background: "var(--amber)",
                  border: "3px solid var(--amber-dark)",
                  boxShadow: "0 5px 0 var(--amber-dark)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                }}
              >
                <Star size={24} fill="#fff" />
              </div>
              <span style={{ fontWeight: 800, fontSize: "0.88rem" }}>Variables (+50 XP)</span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 12, transform: "translateX(26px)" }}>
              <span style={{ fontWeight: 800, fontSize: "0.88rem", color: "var(--green-dark)" }}>if / else Logic</span>
              <div
                className="animate-bob"
                style={{
                  width: 62,
                  height: 62,
                  borderRadius: 999,
                  background: "var(--green)",
                  border: "3px solid var(--green-dark)",
                  boxShadow: "0 6px 0 var(--green-dark), 0 0 0 8px rgba(46,125,87,0.16)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                }}
              >
                <Zap size={26} fill="#fff" />
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 12, transform: "translateX(-20px)" }}>
              <div
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: 999,
                  background: "var(--beige-deep)",
                  border: "3px solid var(--border-strong)",
                  boxShadow: "0 4px 0 var(--border-strong)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "var(--ink-muted)",
                }}
              >
                <Trophy size={22} />
              </div>
              <span className="muted" style={{ fontWeight: 700, fontSize: "0.86rem" }}>Capstone Project</span>
            </div>
          </div>
        </div>
      </section>

      {/* Starter Paths */}
      <section style={{ maxWidth: 1120, margin: "0 auto", padding: "18px 20px 52px" }}>
        <h2 style={{ fontSize: "1.55rem", fontWeight: 800, marginBottom: 18 }}>
          {t.landing.starterPaths}
        </h2>
        <div style={{ display: "grid", gap: 18, gridTemplateColumns: "repeat(auto-fit, minmax(270px, 1fr))" }}>
          {roadmaps.map((rm) => (
            <div key={rm.id} className="card" style={{ padding: 22, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 16 }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 14, background: "var(--beige)", border: "2px solid var(--border)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                    {renderIcon(rm.category)}
                  </div>
                  <span className="badge badge-amber">
                    <Zap size={11} /> +{rm.totalLessons * 50 + 100} XP
                  </span>
                </div>
                <h3 style={{ fontSize: "1.14rem", fontWeight: 800, marginBottom: 6 }}>
                  {lang === "hi" ? rm.titleHi : rm.titleEn}
                </h3>
                <p className="secondary" style={{ fontSize: "0.89rem" }}>
                  {lang === "hi" ? rm.summaryHi : rm.summaryEn}
                </p>
              </div>
              <Link
                href={`/auth?mode=signup&role=${role}`}
                className="btn btn-secondary btn-sm"
                style={{ alignSelf: "flex-start" }}
              >
                {t.actions.startLearning} <ArrowRight size={14} />
              </Link>
            </div>
          ))}
        </div>
      </section>

      <footer
        style={{
          maxWidth: 1120,
          margin: "0 auto",
          padding: "22px 20px 44px",
          borderTop: "2px solid var(--border)",
          display: "flex",
          flexWrap: "wrap",
          gap: 12,
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: "0.82rem",
          color: "var(--ink-muted)",
        }}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 700 }}>
          <ShieldCheck size={15} color="var(--green)" /> SkillX — {t.tagline}
        </span>
        <span>{t.landing.privacyNote}</span>
      </footer>
    </div>
  );
}
