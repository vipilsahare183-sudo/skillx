"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, ShieldCheck, Trash2, Save, Loader2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { UI_COPY, type Lang } from "@/lib/i18n";

type ProfilePayload = {
  user: {
    id: string;
    email: string;
    displayName: string;
    role: "learner" | "teacher";
    learningLevel: "beginner" | "some-experience" | "intermediate";
    language: Lang;
    xp: number;
    streakDays: number;
    longestStreak: number;
    hearts: number;
  };
  latestGoal: {
    raw_goal: string;
    identified_skill: string;
  } | null;
  totals: {
    lessons_completed: number;
    activities_completed: number;
    quiz_attempts: number;
    quiz_correct: number;
    projects_completed: number;
  };
};

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<ProfilePayload | null>(null);
  const [lang, setLang] = useState<Lang>("en");
  const [displayName, setDisplayName] = useState("");
  const [role, setRole] = useState<"learner" | "teacher">("learner");
  const [learningLevel, setLearningLevel] = useState<
    "beginner" | "some-experience" | "intermediate"
  >("beginner");
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/profile")
      .then(async (r) => {
        if (r.status === 401) {
          router.push("/auth?mode=login");
          return null;
        }
        return r.json();
      })
      .then((d: ProfilePayload | null) => {
        if (d?.user) {
          setProfile(d);
          setLang(d.user.language);
          setDisplayName(d.user.displayName);
          setRole(d.user.role === "teacher" ? "teacher" : "learner");
          setLearningLevel(d.user.learningLevel);
        }
      });
  }, [router]);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName, role, learningLevel, language: lang }),
      });
      if (res.ok) {
        setMsg("Profile preferences saved.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  async function deleteAccount() {
    const confirmed = window.confirm(
      "Permanently delete your SkillX account and ALL saved progress, goals, and mentor chats? This cannot be undone."
    );
    if (!confirmed) return;
    const res = await fetch("/api/profile", { method: "DELETE" });
    if (res.ok) {
      router.push("/");
      router.refresh();
    }
  }

  const t = UI_COPY[lang];

  return (
    <AppShell lang={lang} onLanguageChange={setLang}>
      <div className="page-wrap animate-in" style={{ maxWidth: 760 }}>
        {!profile ? (
          <div className="card" style={{ padding: 36, textAlign: "center" }}>
            <p className="muted">Loading profile…</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
              <div>
                <h1 style={{ fontSize: "1.8rem", fontWeight: 800 }}>{t.profile.title}</h1>
                <p className="muted" style={{ fontSize: "0.9rem" }}>{profile.user.email}</p>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={signOut}>
                <LogOut size={15} /> {t.actions.signOut}
              </button>
            </header>

            <section style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(145px, 1fr))" }}>
              {[
                { label: "Lessons Done", val: profile.totals.lessons_completed },
                { label: "Activities", val: profile.totals.activities_completed },
                { label: "Quiz Correct", val: `${profile.totals.quiz_correct}/${profile.totals.quiz_attempts}` },
                { label: "Projects Done", val: profile.totals.projects_completed },
              ].map((stat) => (
                <div key={stat.label} className="card" style={{ padding: 18 }}>
                  <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--green-dark)" }}>
                    {stat.val}
                  </div>
                  <div className="muted" style={{ fontSize: "0.78rem" }}>{stat.label}</div>
                </div>
              ))}
            </section>

            {profile.latestGoal && (
              <section className="card" style={{ padding: 20 }}>
                <div className="badge badge-blue" style={{ marginBottom: 8 }}>Latest Learning Goal</div>
                <p style={{ fontWeight: 600, marginBottom: 4 }}>&ldquo;{profile.latestGoal.raw_goal}&rdquo;</p>
                <p className="muted" style={{ fontSize: "0.84rem" }}>
                  Identified skill: {profile.latestGoal.identified_skill}
                </p>
              </section>
            )}

            <form onSubmit={saveProfile} className="card-elevated" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 14 }}>
              <h2 style={{ fontSize: "1.1rem", fontWeight: 800 }}>Preferences</h2>
              {msg && <div className="alert alert-success">{msg}</div>}
              <div className="field">
                <label className="label" htmlFor="profName">Display name</label>
                <input
                  id="profName"
                  className="input"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  required
                  minLength={2}
                />
              </div>
              <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
                <div className="field">
                  <label className="label" htmlFor="profLang">{t.profile.language}</label>
                  <select
                    id="profLang"
                    className="select"
                    value={lang}
                    onChange={(e) => setLang(e.target.value === "hi" ? "hi" : "en")}
                  >
                    <option value="en">English</option>
                    <option value="hi">हिन्दी (Hindi)</option>
                  </select>
                </div>
                <div className="field">
                  <label className="label" htmlFor="profLevel">{t.profile.level}</label>
                  <select
                    id="profLevel"
                    className="select"
                    value={learningLevel}
                    onChange={(e) =>
                      setLearningLevel(
                        e.target.value as "beginner" | "some-experience" | "intermediate"
                      )
                    }
                  >
                    <option value="beginner">Beginner</option>
                    <option value="some-experience">Some experience</option>
                    <option value="intermediate">Intermediate</option>
                  </select>
                </div>
                <div className="field">
                  <label className="label" htmlFor="profRole">Mode / Role</label>
                  <select
                    id="profRole"
                    className="select"
                    value={role}
                    onChange={(e) => setRole(e.target.value === "teacher" ? "teacher" : "learner")}
                  >
                    <option value="learner">Learner</option>
                    <option value="teacher">Teacher (Teacher Studio)</option>
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="btn btn-primary btn-sm"
                style={{ alignSelf: "flex-start" }}
                disabled={saving}
              >
                {saving ? <Loader2 size={14} /> : <Save size={14} />}
                <span>{t.actions.save}</span>
              </button>
            </form>

            <section className="card" style={{ padding: 24, borderColor: "rgba(180,60,60,0.3)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <ShieldCheck size={18} color="var(--green)" />
                <h2 style={{ fontSize: "1.05rem", fontWeight: 800 }}>
                  {t.profile.privacyTitle}
                </h2>
              </div>
              <p className="secondary" style={{ fontSize: "0.88rem", marginBottom: 16 }}>
                {t.profile.privacyDesc}
              </p>
              <button type="button" className="btn btn-danger btn-sm" onClick={deleteAccount}>
                <Trash2 size={15} /> {t.actions.deleteAccount}
              </button>
            </section>
          </div>
        )}
      </div>
    </AppShell>
  );
}
