# SkillX — From Confusion to Capability

**SkillX v1.0 (Free MVP Edition)** is a mobile-first, bilingual (English / हिन्दी) AI-powered practical skill-learning platform built with **Next.js 16**, **React 19**, **TypeScript**, and **built-in SQLite (`node:sqlite`)**.

No paid API, no paid database, and **no Ollama installation is required** to run and test SkillX locally.

---

## Features Implemented (All 9 PRD Screens)

1. **Landing Page (`/`)** — Brand, tagline, value proposition, 3 curated starter paths, EN/HI language toggle, privacy summary.
2. **Authentication (`/auth`)** — Sign up, sign in, validation, `crypto.scrypt` password hashing with random per-user salts, DB-backed `HttpOnly` `SameSite=Lax` sessions.
3. **Onboarding & Goal Discovery (`/onboarding`)** — Display name, level, language, free-text goal analysis, optional follow-up questions, curated roadmap recommendation (learner stays in control).
4. **Dashboard (`/dashboard`)** — Active roadmap, current stage, progress bar, Continue Learning CTA, recent achievements, recommended next activity.
5. **Roadmaps (`/roadmaps` & `/roadmaps/[slug]`)** — 3 curated bilingual starter paths (**Python Programming**, **Web Development**, **AI Literacy**) with stages, modules, lessons, quiz scores, and stage readiness indicators.
6. **Lesson Experience (`/lessons/[id]`)** — Learning objective, simple explanation, examples, summary, practical activity (including an optional **in-browser Pyodide Python runner** with ₹0 server cost), knowledge-check quizzes with explanations & revision prompts, completion gate.
7. **AI Mentor (`/mentor`)** — Server-side AI proxy with hints-first pedagogy, lesson context, conversation history, honest uncertainty notices, and plug-and-play free LLM support.
8. **Practical Projects (`/projects`)** — Step-by-step instructions, expected outcome, completion checklist, learner explanation, evaluation criteria, and transparent self-verified feedback.
9. **Profile (`/profile`)** — Learner preferences, instant English/Hindi switch, progress totals, sign out, and **permanent account & data deletion**.

---

## Quick Start (₹0 Local Development)

```bash
cd skillx
npm install
npm run dev
```

Open http://localhost:3000.

> **Requires Node.js 22.5+** (built-in `node:sqlite`). No C++ build tools needed.

---

## Optional: Connect a Free AI Provider

Out of the box, SkillX uses its **Curated Offline Mentor** so every screen works immediately with zero API keys.

To enable open-ended live AI responses, copy `.env.example` to `.env.local` and set **any one** free provider:

- **Google Gemini (Google AI Studio):** `GEMINI_API_KEY=...`
- **Groq (Free Tier):** `GROQ_API_KEY=...`
- **OpenRouter (`:free` models):** `OPENROUTER_API_KEY=...`
- **Local Ollama (optional, offline):** `OLLAMA_BASE_URL=http://127.0.0.1:11434`

The AI service lives in `src/lib/ai/index.ts`, completely decoupled from UI and hard-coded model names. No email, password, or private profile identifier is sent to any model.

---

## Privacy, Security & Data Ownership

- Passwords are hashed with `crypto.scryptSync` + 16-byte random salt and verified with `crypto.timingSafeEqual`.
- Session tokens are SHA-256 hashed in SQLite; cookies are `HttpOnly` and `SameSite=Lax`.
- Every private API route verifies session ownership server-side (`WHERE user_id = ?`).
- Foreign key `ON DELETE CASCADE` deletes all learner progress, goals, quizzes, project submissions, and mentor chats when an account is deleted.
- No ads, no public leaderboards, and minimal personal info collected.
