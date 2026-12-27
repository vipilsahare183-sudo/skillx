"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, ArrowRight, Check, Loader2 } from "lucide-react";
import { SkillXLogo } from "@/components/SkillXLogo";

type Analysis = {
  identifiedSkill: string;
  recommendedRoadmapId: string;
  confidenceNote: string;
  followUpQuestions: string[];
  reason: string;
};

type RoadmapOption = {
  id: string;
  slug: string;
  titleEn: string;
  titleHi: string;
  summaryEn: string;
  summaryHi: string;
  totalLessons: number;
};

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [displayName, setDisplayName] = useState("");
  const [learningLevel, setLearningLevel] = useState<"beginner" | "some-experience" | "intermediate">("beginner");
  const [language, setLanguage] = useState<"en" | "hi">("en");
  const [rawGoal, setRawGoal] = useState("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [followUpAnswers, setFollowUpAnswers] = useState<Record<string, string>>({});
  const [roadmaps, setRoadmaps] = useState<RoadmapOption[]>([]);
  const [selectedRoadmapId, setSelectedRoadmapId] = useState<string>("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/auth/me").then(async (r) => {
        if (!r.ok) {
          router.push("/auth?mode=login");
          return null;
        }
        return r.json();
      }),
      fetch("/api/roadmaps").then((r) => r.json()),
    ]).then(([me, rmData]) => {
      if (me?.user) {
        setDisplayName(me.user.displayName);
        setLearningLevel(me.user.learningLevel);
        setLanguage(me.user.language);
      }
      if (rmData?.roadmaps) {
        setRoadmaps(rmData.roadmaps);
      }
    });
  }, [router]);

  async function analyzeGoal(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName, learningLevel, language }),
      });

      const res = await fetch("/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawGoal,
          experienceLevel: learningLevel,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please describe your goal.");
        return;
      }
      setAnalysis(data.analysis);
      setSelectedRoadmapId(data.analysis.recommendedRoadmapId);
      setStep(2);
    } catch {
      setError("Failed to analyze your goal.");
    } finally {
      setLoading(false);
    }
  }

  async function confirmRoadmap() {
    if (!selectedRoadmapId) return;
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawGoal,
          experienceLevel: learningLevel,
          followUpAnswers,
          selectRoadmapId: selectedRoadmapId,
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        setError(d.error || "Could not save roadmap selection.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", padding: "32px 16px 64px" }}>
      <div style={{ maxWidth: 680, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <SkillXLogo compact />
          <span className="badge badge-blue">Step {step} of 2 · Goal Discovery</span>
        </div>

        <div className="card-elevated animate-in" style={{ padding: 28 }}>
          {error && (
            <div className="alert alert-error" style={{ marginBottom: 16 }}>
              {error}
            </div>
          )}

          {step === 1 ? (
            <form onSubmit={analyzeGoal} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <div>
                <h1 style={{ fontSize: "1.55rem", fontWeight: 800, marginBottom: 6 }}>
                  {language === "hi"
                    ? "बताएं कि आप क्या सीखना चाहते हैं"
                    : "Tell SkillX what you want to learn"}
                </h1>
                <p className="secondary" style={{ fontSize: "0.94rem" }}>
                  {language === "hi"
                    ? "हम आपके लक्ष्य को समझकर एक उपयुक्त शुरुआती रोडमैप सुझाएंगे — अंतिम चुनाव हमेशा आपका होगा।"
                    : "We will identify the skill and recommend a curated starter roadmap — you stay in control of what to pick."}
                </p>
              </div>

              <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
                <div className="field">
                  <label className="label" htmlFor="obName">
                    {language === "hi" ? "डिस्प्ले नाम" : "Display name"}
                  </label>
                  <input
                    id="obName"
                    className="input"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    required
                  />
                </div>
                <div className="field">
                  <label className="label" htmlFor="obLang">
                    {language === "hi" ? "भाषा" : "Language"}
                  </label>
                  <select
                    id="obLang"
                    className="select"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value === "hi" ? "hi" : "en")}
                  >
                    <option value="en">English</option>
                    <option value="hi">हिन्दी (Hindi)</option>
                  </select>
                </div>
              </div>

              <div className="field">
                <label className="label" htmlFor="obLevel">
                  {language === "hi" ? "वर्तमान स्तर" : "Current experience level"}
                </label>
                <select
                  id="obLevel"
                  className="select"
                  value={learningLevel}
                  onChange={(e) =>
                    setLearningLevel(
                      e.target.value as "beginner" | "some-experience" | "intermediate"
                    )
                  }
                >
                  <option value="beginner">Beginner — starting from zero</option>
                  <option value="some-experience">Some experience — tried a few tutorials</option>
                  <option value="intermediate">Intermediate — want structured practice</option>
                </select>
              </div>

              <div className="field">
                <label className="label" htmlFor="obGoal">
                  {language === "hi"
                    ? "अपने शब्दों में लक्ष्य लिखें"
                    : "Describe your learning goal in your own words"}
                </label>
                <textarea
                  id="obGoal"
                  className="textarea"
                  value={rawGoal}
                  onChange={(e) => setRawGoal(e.target.value)}
                  placeholder='Example: "I want to learn Python so I can build useful projects."'
                  required
                  minLength={5}
                />
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
                  {[
                    "I want to learn Python so I can build useful projects.",
                    "I want to build my own personal profile website with HTML and CSS.",
                    "I want to understand AI literacy and write better study prompts.",
                  ].map((example) => (
                    <button
                      key={example}
                      type="button"
                      className="btn btn-secondary btn-sm"
                      style={{ fontSize: "0.76rem", padding: "5px 10px" }}
                      onClick={() => setRawGoal(example)}
                    >
                      {example.slice(0, 38)}…
                    </button>
                  ))}
                </div>
              </div>

              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? <Loader2 size={16} /> : <Sparkles size={16} />}
                <span>Analyze Goal &amp; Recommend Path</span>
              </button>
            </form>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <div className="alert alert-success">
                <Sparkles size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div style={{ fontWeight: 700, marginBottom: 4 }}>
                    Recommended Path: {analysis?.identifiedSkill}
                  </div>
                  <div>{analysis?.reason}</div>
                  <div style={{ fontSize: "0.8rem", marginTop: 6, opacity: 0.85 }}>
                    {analysis?.confidenceNote}
                  </div>
                </div>
              </div>

              {analysis?.followUpQuestions && (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <h2 style={{ fontSize: "1.02rem", fontWeight: 700 }}>
                    Optional follow-up questions (helps personalize your reflection)
                  </h2>
                  {analysis.followUpQuestions.map((q, idx) => (
                    <div key={idx} className="field">
                      <label className="label">{q}</label>
                      <input
                        className="input"
                        value={followUpAnswers[`q${idx}`] || ""}
                        onChange={(e) =>
                          setFollowUpAnswers((prev) => ({
                            ...prev,
                            [`q${idx}`]: e.target.value,
                          }))
                        }
                        placeholder="Optional short answer..."
                      />
                    </div>
                  ))}
                </div>
              )}

              <div>
                <h2 style={{ fontSize: "1.02rem", fontWeight: 700, marginBottom: 10 }}>
                  Choose your active starter roadmap (1 active roadmap in MVP)
                </h2>
                <div style={{ display: "grid", gap: 10 }}>
                  {roadmaps.map((rm) => {
                    const selected = selectedRoadmapId === rm.id;
                    const recommended = analysis?.recommendedRoadmapId === rm.id;
                    return (
                      <button
                        key={rm.id}
                        type="button"
                        onClick={() => setSelectedRoadmapId(rm.id)}
                        style={{
                          textAlign: "left",
                          padding: 16,
                          borderRadius: 14,
                          border: `2px solid ${selected ? "var(--green)" : "var(--border)"}`,
                          background: selected ? "var(--green-soft)" : "var(--surface)",
                          cursor: "pointer",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: 12,
                        }}
                      >
                        <div>
                          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                            <strong style={{ fontSize: "1rem" }}>
                              {language === "hi" ? rm.titleHi : rm.titleEn}
                            </strong>
                            {recommended && <span className="badge badge-blue">Recommended</span>}
                          </div>
                          <p className="muted" style={{ fontSize: "0.84rem" }}>
                            {language === "hi" ? rm.summaryHi : rm.summaryEn}
                          </p>
                        </div>
                        {selected && (
                          <span
                            style={{
                              width: 28,
                              height: 28,
                              borderRadius: 999,
                              background: "var(--green)",
                              color: "#fff",
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0,
                            }}
                          >
                            <Check size={16} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: "flex", gap: 10, justifyContent: "space-between", flexWrap: "wrap" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setStep(1)}>
                  Edit Goal
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={confirmRoadmap}
                  disabled={loading || !selectedRoadmapId}
                >
                  {loading ? <Loader2 size={16} /> : <ArrowRight size={16} />}
                  <span>Start This Roadmap</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
