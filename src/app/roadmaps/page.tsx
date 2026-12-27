"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Code2, Globe2, Sparkles } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { pickText, type Lang } from "@/lib/i18n";

type RoadmapSummary = {
  id: string;
  slug: string;
  titleEn: string;
  titleHi: string;
  category: string;
  summaryEn: string;
  summaryHi: string;
  estimatedHours: number;
  totalLessons: number;
  completedLessons: number;
  progressPercent: number;
};

export default function RoadmapsPage() {
  const router = useRouter();
  const [lang, setLang] = useState<Lang>("en");
  const [roadmaps, setRoadmaps] = useState<RoadmapSummary[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/me").then(async (r) => {
      if (!r.ok) {
        router.push("/auth?mode=login");
        return;
      }
      const me = await r.json();
      setLang(me.user.language);
      setActiveId(me.user.activeRoadmapId);
    });
    fetch("/api/roadmaps")
      .then((r) => r.json())
      .then((d) => setRoadmaps(d.roadmaps || []));
  }, [router]);

  async function setActive(id: string) {
    setBusyId(id);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activeRoadmapId: id, onboardingCompleted: true }),
      });
      if (res.ok) setActiveId(id);
    } finally {
      setBusyId(null);
    }
  }

  function iconFor(cat: string) {
    if (cat.includes("Web")) return <Globe2 size={22} color="var(--blue)" />;
    if (cat.includes("AI")) return <Sparkles size={22} color="var(--green)" />;
    return <Code2 size={22} color="var(--green-dark)" />;
  }

  return (
    <AppShell lang={lang} onLanguageChange={setLang}>
      <div className="page-wrap animate-in">
        <div style={{ marginBottom: 24 }}>
          <span className="badge badge-blue" style={{ marginBottom: 8 }}>
            Curated Starter Paths
          </span>
          <h1 style={{ fontSize: "1.85rem", fontWeight: 800, marginBottom: 6 }}>
            {lang === "hi" ? "अपने रोडमैप चुनें" : "Choose Your Learning Roadmap"}
          </h1>
          <p className="secondary" style={{ fontSize: "0.94rem", maxWidth: 640 }}>
            {lang === "hi"
              ? "MVP में एक समय में एक सक्रिय रोडमैप रहता है ताकि आप गहराई से सीख सकें।"
              : "SkillX MVP keeps one active roadmap at a time so you finish what you start with real practical proof."}
          </p>
        </div>

        <div style={{ display: "grid", gap: 18, gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>
          {roadmaps.map((rm) => {
            const isActive = activeId === rm.id;
            return (
              <div
                key={rm.id}
                className="card-elevated"
                style={{
                  padding: 24,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 18,
                  borderColor: isActive ? "var(--green)" : undefined,
                }}
              >
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 12,
                        background: "var(--beige)",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        border: "1px solid var(--border)",
                      }}
                    >
                      {iconFor(rm.category)}
                    </div>
                    {isActive ? (
                      <span className="badge badge-green">
                        <Check size={12} /> Active
                      </span>
                    ) : (
                      <span className="badge badge-beige">~{rm.estimatedHours} hrs</span>
                    )}
                  </div>

                  <h2 style={{ fontSize: "1.2rem", fontWeight: 800, marginBottom: 8 }}>
                    {pickText(lang, rm.titleEn, rm.titleHi)}
                  </h2>
                  <p className="secondary" style={{ fontSize: "0.9rem", marginBottom: 16 }}>
                    {pickText(lang, rm.summaryEn, rm.summaryHi)}
                  </p>

                  <div className="progress-track" style={{ marginBottom: 6 }}>
                    <div className="progress-fill" style={{ width: `${rm.progressPercent}%` }} />
                  </div>
                  <div className="muted" style={{ fontSize: "0.78rem" }}>
                    {rm.completedLessons} / {rm.totalLessons} lessons ({rm.progressPercent}%)
                  </div>
                </div>

                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <Link href={`/roadmaps/${rm.slug}`} className="btn btn-primary btn-sm">
                    Open Roadmap <ArrowRight size={14} />
                  </Link>
                  {!isActive && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={busyId === rm.id}
                      onClick={() => setActive(rm.id)}
                    >
                      Make Active
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
