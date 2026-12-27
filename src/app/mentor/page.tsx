"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Send,
  Plus,
  Sparkles,
  ShieldCheck,
  Loader2,
  MessageSquare,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { UI_COPY, type Lang } from "@/lib/i18n";

type Conversation = {
  id: string;
  title: string;
  lesson_id: string | null;
  roadmap_id: string | null;
  updated_at: string;
};

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  provider?: string | null;
  model?: string | null;
  is_fallback?: number;
  created_at: string;
};

type ProviderInfo = {
  provider: string;
  model: string;
  isFallback: boolean;
  label: string;
};

function MentorInner() {
  const router = useRouter();
  const params = useSearchParams();
  const lessonId = params.get("lessonId");
  const presetPrompt = params.get("prompt");

  const [lang, setLang] = useState<Lang>("en");
  const [providerInfo, setProviderInfo] = useState<ProviderInfo | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState(
    presetPrompt === "hint" ? "Can you give me a hint for this lesson's activity?" : ""
  );
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function loadMentorState(convId?: string | null) {
    const query = convId ? `?conversationId=${encodeURIComponent(convId)}` : "";
    const res = await fetch(`/api/mentor${query}`);
    if (res.status === 401) {
      router.push("/auth?mode=login");
      return;
    }
    if (!res.ok) return;
    const data = await res.json();
    setProviderInfo(data.providerInfo);
    setConversations(data.conversations || []);
    if (convId) {
      setMessages(data.messages || []);
    }
  }

  useEffect(() => {
    fetch("/api/auth/me").then(async (r) => {
      if (!r.ok) {
        router.push("/auth?mode=login");
        return;
      }
      const me = await r.json();
      setLang(me.user.language);
    });
    loadMentorState();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  async function openConversation(id: string) {
    setActiveConvId(id);
    setNotice(null);
    await loadMentorState(id);
  }

  function startNewChat() {
    setActiveConvId(null);
    setMessages([]);
    setNotice(null);
    setError("");
  }

  async function sendMessage(textToSend?: string) {
    const message = (textToSend ?? input).trim();
    if (!message || sending) return;
    setError("");
    setNotice(null);
    setSending(true);
    setInput("");

    try {
      const res = await fetch("/api/mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: activeConvId || undefined,
          lessonId: lessonId || undefined,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Mentor could not respond.");
        setInput(message);
        return;
      }
      setActiveConvId(data.conversationId);
      setMessages((prev) => [...prev, data.userMessage, data.assistantMessage]);
      if (data.notice) setNotice(data.notice);
      loadMentorState(data.conversationId);
    } catch {
      setError("Network error talking to the AI Mentor.");
      setInput(message);
    } finally {
      setSending(false);
    }
  }

  const t = UI_COPY[lang];
  const quickPrompts =
    lang === "hi"
      ? [
          "इस विषय को आसान भाषा में समझाओ",
          "गतिविधि के लिए पहले हिंट दो",
          "एक छोटा अभ्यास सवाल दो",
        ]
      : [
          "Explain this concept simply",
          "Give me a hint for the activity",
          "Give me one quick practice question",
        ];

  return (
    <AppShell lang={lang} onLanguageChange={setLang}>
      <div className="page-wrap animate-in">
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12, marginBottom: 18 }}>
          <div>
            <h1 style={{ fontSize: "1.8rem", fontWeight: 800, display: "flex", alignItems: "center", gap: 10 }}>
              <Sparkles size={24} color="var(--green)" />
              {t.mentor.title}
            </h1>
            <p className="secondary" style={{ fontSize: "0.92rem", maxWidth: 600 }}>
              {t.mentor.subtitle}
            </p>
          </div>
          {providerInfo && (
            <span className={`badge ${providerInfo.isFallback ? "badge-beige" : "badge-green"}`}>
              {providerInfo.label}
            </span>
          )}
        </header>

        <div className="alert alert-info" style={{ marginBottom: 18, fontSize: "0.82rem" }}>
          <ShieldCheck size={16} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{t.mentor.transparency}</span>
        </div>

        <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}>
          {/* Conversation History */}
          <aside className="card" style={{ padding: 16, maxHeight: 520, overflowY: "auto" }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ width: "100%", marginBottom: 12 }}
              onClick={startNewChat}
            >
              <Plus size={15} /> {t.mentor.newChat}
            </button>
            <div style={{ fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", color: "var(--ink-muted)", marginBottom: 8 }}>
              Saved History
            </div>
            {conversations.length === 0 ? (
              <p className="muted" style={{ fontSize: "0.82rem" }}>
                No past chats yet. Ask your first question!
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {conversations.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => openConversation(c.id)}
                    style={{
                      textAlign: "left",
                      padding: "9px 11px",
                      borderRadius: 10,
                      border: "1px solid var(--border)",
                      background: activeConvId === c.id ? "var(--green-soft)" : "var(--cream)",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      fontSize: "0.84rem",
                    }}
                  >
                    <MessageSquare size={14} style={{ flexShrink: 0 }} />
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {c.title}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </aside>

          {/* Chat Surface */}
          <section
            className="card-elevated"
            style={{
              gridColumn: "span 2",
              display: "flex",
              flexDirection: "column",
              minHeight: 460,
              overflow: "hidden",
            }}
          >
            {lessonId && (
              <div style={{ padding: "10px 16px", background: "var(--beige)", borderBottom: "1px solid var(--border)", fontSize: "0.8rem", fontWeight: 600, color: "var(--blue-dark)" }}>
                Context attached: lesson <code>{lessonId}</code>
              </div>
            )}

            <div style={{ flex: 1, padding: 18, overflowY: "auto", display: "flex", flexDirection: "column", gap: 12 }}>
              {messages.length === 0 ? (
                <div style={{ margin: "auto 0", textAlign: "center", padding: "24px 12px" }}>
                  <p style={{ fontWeight: 700, fontSize: "1.02rem", marginBottom: 8 }}>
                    {lang === "hi"
                      ? "आज क्या समझना चाहते हैं?"
                      : "What are you stuck on today?"}
                  </p>
                  <p className="muted" style={{ fontSize: "0.86rem", marginBottom: 16 }}>
                    Pick a prompt below or ask in your own words.
                  </p>
                  <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8 }}>
                    {quickPrompts.map((qp) => (
                      <button
                        key={qp}
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => sendMessage(qp)}
                      >
                        {qp}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((m) => (
                  <div
                    key={m.id}
                    style={{
                      alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                      maxWidth: "85%",
                      padding: "11px 15px",
                      borderRadius: 14,
                      background: m.role === "user" ? "var(--green)" : "var(--beige)",
                      color: m.role === "user" ? "#fdfbf7" : "var(--ink)",
                      border: m.role === "user" ? "none" : "1px solid var(--border)",
                      fontSize: "0.92rem",
                      whiteSpace: "pre-line",
                      lineHeight: 1.55,
                    }}
                  >
                    {m.content}
                    {m.role === "assistant" && m.provider && (
                      <div style={{ fontSize: "0.7rem", marginTop: 6, opacity: 0.7 }}>
                        {m.provider} · {m.model}
                      </div>
                    )}
                  </div>
                ))
              )}
              {notice && <div className="alert alert-warn">{notice}</div>}
              {error && <div className="alert alert-error">{error}</div>}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              style={{
                display: "flex",
                gap: 8,
                padding: 14,
                borderTop: "1px solid var(--border)",
                background: "var(--cream)",
              }}
            >
              <input
                className="input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t.mentor.placeholder}
                disabled={sending}
              />
              <button
                type="submit"
                className="btn btn-primary"
                disabled={sending || !input.trim()}
              >
                {sending ? <Loader2 size={16} /> : <Send size={16} />}
                <span>{t.mentor.send}</span>
              </button>
            </form>
          </section>
        </div>
      </div>
    </AppShell>
  );
}

export default function MentorPage() {
  return (
    <Suspense fallback={<div style={{ padding: 48, textAlign: "center" }}>Loading Mentor…</div>}>
      <MentorInner />
    </Suspense>
  );
}
