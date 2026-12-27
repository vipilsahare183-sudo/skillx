"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ShieldCheck, Loader2, BookOpen, GraduationCap } from "lucide-react";
import { SkillXLogo } from "@/components/SkillXLogo";

function AuthFormInner() {
  const router = useRouter();
  const params = useSearchParams();
  const [mode, setMode] = useState<"login" | "signup">(
    params.get("mode") === "login" ? "login" : "signup"
  );
  const [role, setRole] = useState<"learner" | "teacher">(
    params.get("role") === "teacher" ? "teacher" : "learner"
  );
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [language, setLanguage] = useState<"en" | "hi">("en");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const m = params.get("mode");
    const r = params.get("role");
    if (m === "login" || m === "signup") setMode(m);
    if (r === "teacher" || r === "learner") setRole(r);
  }, [params]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = mode === "signup" ? "/api/auth/signup" : "/api/auth/login";
      const payload =
        mode === "signup"
          ? { displayName, email, password, language, role }
          : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        return;
      }

      if (data.user?.role === "teacher") {
        router.push("/teacher");
      } else if (data.user?.onboardingCompleted) {
        router.push("/dashboard");
      } else {
        router.push("/onboarding");
      }
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", justifyContent: "center", padding: "24px 16px" }}>
      <div style={{ maxWidth: 460, width: "100%", margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <Link href="/" className="btn btn-ghost btn-sm" style={{ paddingLeft: 0 }}>
            <ArrowLeft size={16} /> Back
          </Link>
          <SkillXLogo compact />
        </div>

        <div className="card-elevated animate-in" style={{ padding: 28 }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 6,
              padding: 5,
              background: "var(--beige)",
              borderRadius: 14,
              border: "2px solid var(--border)",
              marginBottom: 20,
            }}
          >
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setError("");
              }}
              className={`btn btn-sm ${mode === "signup" ? "btn-primary" : "btn-ghost"}`}
            >
              Create Account
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`btn btn-sm ${mode === "login" ? "btn-primary" : "btn-ghost"}`}
            >
              Sign In
            </button>
          </div>

          <h1 style={{ fontSize: "1.45rem", fontWeight: 800, marginBottom: 6 }}>
            {mode === "signup"
              ? role === "teacher"
                ? "Create Teacher Account"
                : "Start your SkillX quest"
              : "Welcome back!"}
          </h1>
          <p className="muted" style={{ fontSize: "0.88rem", marginBottom: 18 }}>
            {mode === "signup"
              ? "Minimal info only. Safe for learners and teachers worldwide."
              : "Sign in to continue your streak, XP, or classes."}
          </p>

          {error && (
            <div className="alert alert-error" style={{ marginBottom: 14 }} role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {mode === "signup" && (
              <div>
                <div className="label" style={{ marginBottom: 7 }}>I am joining as a…</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <button
                    type="button"
                    onClick={() => setRole("learner")}
                    style={{
                      padding: 12,
                      borderRadius: 14,
                      border: `2px solid ${role === "learner" ? "var(--green)" : "var(--border)"}`,
                      background: role === "learner" ? "var(--green-soft)" : "var(--cream)",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 7,
                      fontWeight: 800,
                      fontSize: "0.88rem",
                      color: role === "learner" ? "var(--green-dark)" : "var(--ink-secondary)",
                    }}
                  >
                    <BookOpen size={16} /> Learner
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("teacher")}
                    style={{
                      padding: 12,
                      borderRadius: 14,
                      border: `2px solid ${role === "teacher" ? "var(--blue)" : "var(--border)"}`,
                      background: role === "teacher" ? "var(--blue-soft)" : "var(--cream)",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 7,
                      fontWeight: 800,
                      fontSize: "0.88rem",
                      color: role === "teacher" ? "var(--blue-dark)" : "var(--ink-secondary)",
                    }}
                  >
                    <GraduationCap size={17} /> Teacher
                  </button>
                </div>
              </div>
            )}

            {mode === "signup" && (
              <div className="field">
                <label className="label" htmlFor="displayName">
                  Display name (nickname is fine)
                </label>
                <input
                  id="displayName"
                  className="input"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={role === "teacher" ? "e.g., Ms. Sharma" : "e.g., Aarav"}
                  required
                  minLength={2}
                  maxLength={60}
                />
              </div>
            )}

            <div className="field">
              <label className="label" htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="field">
              <label className="label" htmlFor="password">
                Password {mode === "signup" && "(min 8 characters)"}
              </label>
              <input
                id="password"
                type="password"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={mode === "signup" ? 8 : 1}
              />
            </div>

            {mode === "signup" && (
              <div className="field">
                <label className="label" htmlFor="language">Language</label>
                <select
                  id="language"
                  className="select"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value === "hi" ? "hi" : "en")}
                >
                  <option value="en">English</option>
                  <option value="hi">हिन्दी (Hindi)</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              className={`btn ${mode === "signup" && role === "teacher" ? "btn-blue" : "btn-primary"}`}
              disabled={loading}
              style={{ marginTop: 6, width: "100%" }}
            >
              {loading && <Loader2 size={16} />}
              <span>
                {mode === "signup"
                  ? role === "teacher"
                    ? "Enter Teacher Studio"
                    : "Start Learning Free"
                  : "Sign In"}
              </span>
            </button>
          </form>

          <div className="alert alert-info" style={{ marginTop: 18, fontSize: "0.78rem" }}>
            <ShieldCheck size={15} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>
              Secured with <code>scrypt</code> hashing &amp; server-side data isolation. Zero ads, zero public leaderboards.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div style={{ padding: 48, textAlign: "center" }}>Loading…</div>}>
      <AuthFormInner />
    </Suspense>
  );
}
