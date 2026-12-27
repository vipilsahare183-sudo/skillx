"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ClipboardList, Info, Loader2, Save, Zap } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { fireCelebration, XpToast } from "@/components/CelebrationToast";
import { UI_COPY, pickText, type Lang } from "@/lib/i18n";

type ProjectItem = {
  id: string;
  roadmapTitleEn: string;
  roadmapTitleHi: string;
  isActiveRoadmap: boolean;
  titleEn: string;
  titleHi: string;
  descriptionEn: string;
  descriptionHi: string;
  expectedOutcomeEn: string;
  expectedOutcomeHi: string;
  instructions: Array<{ en: string; hi: string }>;
  checklist: Array<{ id: string; en: string; hi: string }>;
  criteria: Array<{ en: string; hi: string }>;
  submission: {
    checkedItems: string[];
    explanation: string;
    status: string;
    feedback: string;
  };
};

export default function ProjectsPage() {
  const router = useRouter();
  const [lang, setLang] = useState<Lang>("en");
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [drafts, setDrafts] = useState<Record<string, { checkedItems: string[]; explanation: string }>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; xp?: number } | null>(null);
  const [messages, setMessages] = useState<Record<string, { type: "success" | "error"; text: string }>>({});

  useEffect(() => {
    fetch("/api/auth/me").then(async (r) => {
      if (!r.ok) {
        router.push("/auth?mode=login");
        return;
      }
      const me = await r.json();
      setLang(me.user.language);
    });

    fetch("/api/projects")
      .then(async (r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.projects) {
          setProjects(d.projects);
          const init: Record<string, { checkedItems: string[]; explanation: string }> = {};
          for (const p of d.projects as ProjectItem[]) {
            init[p.id] = {
              checkedItems: p.submission.checkedItems || [],
              explanation: p.submission.explanation || "",
            };
          }
          setDrafts(init);
        }
      });
  }, [router]);

  function toggleItem(projectId: string, itemId: string) {
    setDrafts((prev) => {
      const cur = prev[projectId] || { checkedItems: [], explanation: "" };
      const exists = cur.checkedItems.includes(itemId);
      return {
        ...prev,
        [projectId]: {
          ...cur,
          checkedItems: exists
            ? cur.checkedItems.filter((x) => x !== itemId)
            : [...cur.checkedItems, itemId],
        },
      };
    });
  }

  async function saveProject(projectId: string, status: "draft" | "completed") {
    const draft = drafts[projectId] || { checkedItems: [], explanation: "" };
    setBusyId(projectId);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          checkedItems: draft.checkedItems,
          explanation: draft.explanation,
          status,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessages((m) => ({
          ...m,
          [projectId]: { type: "error", text: data.error || "Could not save project." },
        }));
        return;
      }
      setProjects((prev) =>
        prev.map((p) => (p.id === projectId ? { ...p, submission: data.submission } : p))
      );
      if (status === "completed") {
        fireCelebration(true);
        setToast({ msg: "Project Completed! You earned a badge!", xp: data.xpAwarded || 0 });
      }
      setMessages((m) => ({
        ...m,
        [projectId]: {
          type: "success",
          text: status === "completed" ? "Project completed and saved!" : "Project draft saved.",
        },
      }));
    } finally {
      setBusyId(null);
    }
  }

  const t = UI_COPY[lang];

  return (
    <AppShell lang={lang} onLanguageChange={setLang}>
      <div className="page-wrap animate-in">
        {toast && <XpToast message={toast.msg} xp={toast.xp} onDone={() => setToast(null)} />}

        <header style={{ marginBottom: 20 }}>
          <h1 style={{ fontSize: "1.9rem", fontWeight: 800, marginBottom: 6 }}>
            {t.projects.title}
          </h1>
          <p className="secondary" style={{ fontSize: "0.94rem", marginBottom: 14 }}>
            {t.projects.subtitle}
          </p>
          <div className="alert alert-info" style={{ fontSize: "0.84rem" }}>
            <Info size={16} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{t.projects.honestyNote}</span>
          </div>
        </header>

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {projects.map((p) => {
            const draft = drafts[p.id] || { checkedItems: [], explanation: "" };
            const msg = messages[p.id];
            const isCompleted = p.submission.status === "completed";

            return (
              <section
                key={p.id}
                className="card-elevated"
                style={{
                  padding: 24,
                  display: "flex",
                  flexDirection: "column",
                  gap: 16,
                  borderColor: p.isActiveRoadmap ? "var(--green)" : undefined,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 10 }}>
                  <div>
                    <div style={{ display: "flex", gap: 8, marginBottom: 8, flexWrap: "wrap" }}>
                      <span className="badge badge-blue">
                        {pickText(lang, p.roadmapTitleEn, p.roadmapTitleHi)}
                      </span>
                      <span className="badge badge-amber"><Zap size={11} /> +100 XP</span>
                      {isCompleted && (
                        <span className="badge badge-green">
                          <CheckCircle2 size={12} /> Completed
                        </span>
                      )}
                    </div>
                    <h2 style={{ fontSize: "1.32rem", fontWeight: 800 }}>
                      {pickText(lang, p.titleEn, p.titleHi)}
                    </h2>
                    <p className="secondary" style={{ fontSize: "0.92rem", marginTop: 4 }}>
                      {pickText(lang, p.descriptionEn, p.descriptionHi)}
                    </p>
                  </div>
                </div>

                <div style={{ padding: 14, borderRadius: 12, background: "var(--beige)", border: "2px solid var(--border)" }}>
                  <div style={{ fontWeight: 800, fontSize: "0.86rem", marginBottom: 4 }}>Expected Outcome</div>
                  <p className="secondary" style={{ fontSize: "0.88rem" }}>
                    {pickText(lang, p.expectedOutcomeEn, p.expectedOutcomeHi)}
                  </p>
                </div>

                <div>
                  <h3 style={{ fontSize: "0.98rem", fontWeight: 800, marginBottom: 8 }}>Step-by-step Instructions</h3>
                  <ol style={{ paddingLeft: 20, display: "flex", flexDirection: "column", gap: 5, fontSize: "0.9rem", color: "var(--ink-secondary)" }}>
                    {p.instructions.map((step, idx) => (
                      <li key={idx}>{pickText(lang, step.en, step.hi)}</li>
                    ))}
                  </ol>
                </div>

                <div>
                  <h3 style={{ fontSize: "0.98rem", fontWeight: 800, marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
                    <ClipboardList size={17} color="var(--green)" />
                    Checklist ({draft.checkedItems.length}/{p.checklist.length})
                  </h3>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {p.checklist.map((item) => {
                      const checked = draft.checkedItems.includes(item.id);
                      return (
                        <label
                          key={item.id}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                            padding: "11px 13px",
                            borderRadius: 12,
                            border: `2px solid ${checked ? "var(--green)" : "var(--border)"}`,
                            background: checked ? "var(--green-soft)" : "var(--cream)",
                            cursor: "pointer",
                            fontSize: "0.9rem",
                            fontWeight: 600,
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleItem(p.id, item.id)}
                            style={{ width: 18, height: 18, accentColor: "var(--green)" }}
                          />
                          <span>{pickText(lang, item.en, item.hi)}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="field">
                  <label className="label">Explain what you built and tested (honest reflection)</label>
                  <textarea
                    className="textarea"
                    value={draft.explanation}
                    onChange={(e) =>
                      setDrafts((prev) => ({
                        ...prev,
                        [p.id]: { ...draft, explanation: e.target.value },
                      }))
                    }
                    placeholder="Describe how your project works, what you tested, and one bug you solved..."
                  />
                </div>

                {p.submission.feedback && (
                  <div className="alert alert-success" style={{ fontSize: "0.86rem" }}>
                    {p.submission.feedback}
                  </div>
                )}

                {msg && (
                  <div className={`alert alert-${msg.type}`} style={{ fontSize: "0.86rem" }}>
                    {msg.text}
                  </div>
                )}

                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <button type="button" className="btn btn-secondary btn-sm" disabled={busyId === p.id} onClick={() => saveProject(p.id, "draft")}>
                    <Save size={14} /> Save Draft
                  </button>
                  <button type="button" className="btn btn-primary btn-sm" disabled={busyId === p.id} onClick={() => saveProject(p.id, "completed")}>
                    {busyId === p.id ? <Loader2 size={14} /> : <CheckCircle2 size={14} />}
                    <span>Complete Project (+100 XP)</span>
                  </button>
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
