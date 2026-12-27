"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  Plus,
  Users,
  Copy,
  Check,
  Flame,
  Zap,
  ClipboardList,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import type { Lang } from "@/lib/i18n";

type ClassItem = {
  id: string;
  name: string;
  joinCode: string;
  roadmapTitleEn: string | null;
  roadmapTitleHi: string | null;
  learners: Array<{
    display_name: string;
    xp: number;
    streak_days: number;
    lessons_completed: number;
    projects_completed: number;
  }>;
  assignments: Array<{
    id: string;
    title: string;
    lesson_id: string | null;
    lesson_title_en: string | null;
    due_note: string;
  }>;
};

type LessonOption = {
  id: string;
  title_en: string;
  title_hi: string;
  roadmap_title: string;
};

export default function TeacherStudioPage() {
  const router = useRouter();
  const [lang, setLang] = useState<Lang>("en");
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [lessons, setLessons] = useState<LessonOption[]>([]);
  const [name, setName] = useState("");
  const [roadmapId, setRoadmapId] = useState("rm-python");
  const [assignTitle, setAssignTitle] = useState<Record<string, string>>({});
  const [assignLesson, setAssignLesson] = useState<Record<string, string>>({});
  const [assignDue, setAssignDue] = useState<Record<string, string>>({});
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [notTeacher, setNotTeacher] = useState(false);

  async function loadStudio() {
    const meRes = await fetch("/api/auth/me");
    if (!meRes.ok) {
      router.push("/auth?mode=login&role=teacher");
      return;
    }
    const me = await meRes.json();
    setLang(me.user.language);
    if (me.user.role !== "teacher") {
      setNotTeacher(true);
      return;
    }
    setNotTeacher(false);
    const res = await fetch("/api/teacher/classes");
    if (res.ok) {
      const data = await res.json();
      setClasses(data.classes || []);
      setLessons(data.availableLessons || []);
    }
  }

  useEffect(() => {
    loadStudio();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function switchToTeacher() {
    await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: "teacher" }),
    });
    loadStudio();
  }

  async function createClass(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch("/api/teacher/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, roadmapId }),
      });
      const data = await res.json();
      if (res.ok) {
        setName("");
        setMsg(`Class created! Share Join Code: ${data.joinCode}`);
        await loadStudio();
      }
    } finally {
      setBusy(false);
    }
  }

  async function createAssignment(classId: string) {
    const title = (assignTitle[classId] || "").trim();
    if (!title) return;
    setBusy(true);
    try {
      const res = await fetch("/api/teacher/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          classId,
          title,
          lessonId: assignLesson[classId] || undefined,
          dueNote: assignDue[classId] || "",
        }),
      });
      if (res.ok) {
        setAssignTitle((p) => ({ ...p, [classId]: "" }));
        setAssignDue((p) => ({ ...p, [classId]: "" }));
        setMsg("Quest assigned to class!");
        await loadStudio();
      }
    } finally {
      setBusy(false);
    }
  }

  function copyCode(code: string) {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1800);
  }

  return (
    <AppShell lang={lang} onLanguageChange={setLang} hudOverride={{ role: notTeacher ? "learner" : "teacher" }}>
      <div className="page-wrap animate-in">
        {notTeacher ? (
          <div className="card-elevated" style={{ padding: 32, textAlign: "center", maxWidth: 520, margin: "40px auto" }}>
            <GraduationCap size={40} color="var(--blue)" style={{ marginBottom: 12 }} />
            <h1 style={{ fontSize: "1.4rem", fontWeight: 800, marginBottom: 8 }}>
              Switch to Teacher Mode?
            </h1>
            <p className="secondary" style={{ fontSize: "0.92rem", marginBottom: 20 }}>
              You are currently signed in as a Learner. Switch to Teacher Studio to create classes, generate join codes, and assign quests.
            </p>
            <button type="button" className="btn btn-blue" onClick={switchToTeacher}>
              Enable Teacher Studio
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <header className="card-hero" style={{ padding: 26 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14 }}>
                <div>
                  <span className="badge" style={{ background: "rgba(255,255,255,0.2)", color: "#fff", marginBottom: 8 }}>
                    <GraduationCap size={13} /> Teacher Studio
                  </span>
                  <h1 style={{ fontSize: "1.9rem", fontWeight: 800 }}>
                    {lang === "hi" ? "अपनी कक्षाओं और क्वेस्ट का प्रबंधन करें" : "Manage Classes & Learning Quests"}
                  </h1>
                  <p style={{ opacity: 0.9, fontSize: "0.92rem", marginTop: 4 }}>
                    Share a join code with students, assign starter lessons, and track anonymized progress.
                  </p>
                </div>
                <div style={{ padding: "12px 18px", borderRadius: 16, background: "rgba(255,255,255,0.16)", textAlign: "center" }}>
                  <div style={{ fontSize: "1.7rem", fontWeight: 800 }}>{classes.length}</div>
                  <div style={{ fontSize: "0.74rem", fontWeight: 700, opacity: 0.9 }}>Active Classes</div>
                </div>
              </div>
            </header>

            <div className="alert alert-info" style={{ fontSize: "0.82rem" }}>
              <ShieldCheck size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>
                Student safety built-in: teachers only see enrolled learners&apos; display name, XP, streak, and completed counts — never emails, passwords, or private AI Mentor chats.
              </span>
            </div>

            {msg && <div className="alert alert-success">{msg}</div>}

            {/* Create Class */}
            <form onSubmit={createClass} className="card-elevated" style={{ padding: 22, display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", alignItems: "end" }}>
              <div className="field">
                <label className="label" htmlFor="clsName">New Class Name</label>
                <input
                  id="clsName"
                  className="input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Grade 9 Python Club"
                  required
                />
              </div>
              <div className="field">
                <label className="label" htmlFor="clsRm">Starter Roadmap</label>
                <select
                  id="clsRm"
                  className="select"
                  value={roadmapId}
                  onChange={(e) => setRoadmapId(e.target.value)}
                >
                  <option value="rm-python">Python Programming</option>
                  <option value="rm-web">Web Development</option>
                  <option value="rm-ai">AI Literacy</option>
                </select>
              </div>
              <button type="submit" className="btn btn-primary" disabled={busy}>
                {busy ? <Loader2 size={16} /> : <Plus size={16} />} Create Class
              </button>
            </form>

            {/* Class List */}
            {classes.length === 0 ? (
              <div className="card" style={{ padding: 36, textAlign: "center" }}>
                <Users size={34} color="var(--ink-muted)" style={{ marginBottom: 8 }} />
                <p className="secondary" style={{ fontWeight: 700 }}>
                  No classes yet — create your first class above to get a shareable Join Code!
                </p>
              </div>
            ) : (
              classes.map((cls) => (
                <section key={cls.id} className="card-elevated" style={{ padding: 22, display: "flex", flexDirection: "column", gap: 18 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                    <div>
                      <h2 style={{ fontSize: "1.3rem", fontWeight: 800 }}>{cls.name}</h2>
                      <p className="muted" style={{ fontSize: "0.84rem" }}>
                        Track: {cls.roadmapTitleEn || "Flexible"} · {cls.learners.length} learners enrolled
                      </p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-amber btn-sm"
                      onClick={() => copyCode(cls.joinCode)}
                    >
                      {copiedCode === cls.joinCode ? <Check size={14} /> : <Copy size={14} />}
                      <span>Join Code: {cls.joinCode}</span>
                    </button>
                  </div>

                  {/* Enrolled learners table */}
                  <div>
                    <h3 style={{ fontSize: "0.94rem", fontWeight: 800, marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
                      <Users size={16} color="var(--green)" /> Learner Progress
                    </h3>
                    {cls.learners.length === 0 ? (
                      <p className="muted" style={{ fontSize: "0.84rem" }}>
                        Share code <code>{cls.joinCode}</code> with learners — they can enter it on their Dashboard.
                      </p>
                    ) : (
                      <div style={{ overflowX: "auto" }}>
                        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.88rem" }}>
                          <thead>
                            <tr style={{ textAlign: "left", borderBottom: "2px solid var(--border)", color: "var(--ink-muted)" }}>
                              <th style={{ padding: "8px 10px" }}>Learner</th>
                              <th style={{ padding: "8px 10px" }}>XP</th>
                              <th style={{ padding: "8px 10px" }}>Streak</th>
                              <th style={{ padding: "8px 10px" }}>Lessons</th>
                              <th style={{ padding: "8px 10px" }}>Projects</th>
                            </tr>
                          </thead>
                          <tbody>
                            {cls.learners.map((ln, idx) => (
                              <tr key={idx} style={{ borderBottom: "1px solid var(--border)" }}>
                                <td style={{ padding: "10px", fontWeight: 700 }}>{ln.display_name}</td>
                                <td style={{ padding: "10px" }}>
                                  <span className="badge badge-blue"><Zap size={11} /> {ln.xp}</span>
                                </td>
                                <td style={{ padding: "10px" }}>
                                  <span className="badge badge-amber"><Flame size={11} /> {ln.streak_days}d</span>
                                </td>
                                <td style={{ padding: "10px", fontWeight: 700 }}>{ln.lessons_completed}</td>
                                <td style={{ padding: "10px", fontWeight: 700 }}>{ln.projects_completed}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* Assignments */}
                  <div style={{ paddingTop: 12, borderTop: "2px solid var(--border)" }}>
                    <h3 style={{ fontSize: "0.94rem", fontWeight: 800, marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
                      <ClipboardList size={16} color="var(--blue)" /> Assign a Quest
                    </h3>
                    <div style={{ display: "grid", gap: 8, gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", marginBottom: 12 }}>
                      <input
                        className="input"
                        placeholder="Quest title (e.g., Week 1 Python)"
                        value={assignTitle[cls.id] || ""}
                        onChange={(e) => setAssignTitle((p) => ({ ...p, [cls.id]: e.target.value }))}
                      />
                      <select
                        className="select"
                        value={assignLesson[cls.id] || ""}
                        onChange={(e) => setAssignLesson((p) => ({ ...p, [cls.id]: e.target.value }))}
                      >
                        <option value="">Optional lesson link…</option>
                        {lessons.map((l) => (
                          <option key={l.id} value={l.id}>
                            {l.roadmap_title}: {l.title_en}
                          </option>
                        ))}
                      </select>
                      <input
                        className="input"
                        placeholder="Due note (e.g., Friday)"
                        value={assignDue[cls.id] || ""}
                        onChange={(e) => setAssignDue((p) => ({ ...p, [cls.id]: e.target.value }))}
                      />
                      <button
                        type="button"
                        className="btn btn-blue btn-sm"
                        onClick={() => createAssignment(cls.id)}
                        disabled={busy || !(assignTitle[cls.id] || "").trim()}
                      >
                        <Plus size={14} /> Assign Quest
                      </button>
                    </div>

                    {cls.assignments.length > 0 && (
                      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        {cls.assignments.map((a) => (
                          <div key={a.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 12px", borderRadius: 10, background: "var(--beige)", fontSize: "0.86rem" }}>
                            <span>
                              <strong>{a.title}</strong>
                              {a.lesson_title_en ? ` · ${a.lesson_title_en}` : ""}
                            </span>
                            {a.due_note && <span className="badge badge-beige">{a.due_note}</span>}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              ))
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
