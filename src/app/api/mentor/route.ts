import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { AuthError, requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { askMentor, getActiveProviderInfo } from "@/lib/ai";
import { awardXp, XP_REWARDS } from "@/lib/gamification";
import { getMentorContext } from "@/lib/learning-queries";
import { mentorMessageSchema } from "@/lib/validation";

export async function GET(request: Request) {
  try {
    const user = await requireUser();
    const db = getDb();
    const url = new URL(request.url);
    const conversationId = url.searchParams.get("conversationId");

    const conversations = db
      .prepare(
        `SELECT id, title, roadmap_id, lesson_id, updated_at
         FROM ai_conversations
         WHERE user_id = ?
         ORDER BY updated_at DESC LIMIT 20`
      )
      .all(user.id);

    let messages: Array<Record<string, unknown>> = [];
    if (conversationId) {
      // Strictly verify ownership of conversation
      const owned = db
        .prepare("SELECT id FROM ai_conversations WHERE id = ? AND user_id = ?")
        .get(conversationId, user.id);
      if (!owned) {
        return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
      }
      messages = db
        .prepare(
          `SELECT id, role, content, provider, model, is_fallback, created_at
           FROM ai_messages
           WHERE conversation_id = ? AND user_id = ?
           ORDER BY created_at ASC`
        )
        .all(conversationId, user.id) as Array<Record<string, unknown>>;
    }

    return NextResponse.json({
      providerInfo: getActiveProviderInfo(),
      conversations,
      messages,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to load mentor" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const parsed = mentorMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid message" },
        { status: 400 }
      );
    }

    const db = getDb();
    const now = new Date().toISOString();
    let conversationId = parsed.data.conversationId || "";
    let lessonId = parsed.data.lessonId || null;
    let roadmapId = parsed.data.roadmapId || user.activeRoadmapId || null;

    if (conversationId) {
      const existing = db
        .prepare(
          "SELECT id, roadmap_id, lesson_id FROM ai_conversations WHERE id = ? AND user_id = ?"
        )
        .get(conversationId, user.id) as
        | { id: string; roadmap_id: string | null; lesson_id: string | null }
        | undefined;
      if (!existing) {
        return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
      }
      lessonId = lessonId ?? existing.lesson_id;
      roadmapId = roadmapId ?? existing.roadmap_id;
    } else {
      conversationId = crypto.randomUUID();
      const title = parsed.data.message.slice(0, 60);
      db.prepare(
        `INSERT INTO ai_conversations (id, user_id, roadmap_id, lesson_id, title, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      ).run(conversationId, user.id, roadmapId, lessonId, title, now, now);
    }

    const userMsgId = crypto.randomUUID();
    db.prepare(
      `INSERT INTO ai_messages (id, conversation_id, user_id, role, content, provider, model, is_fallback, created_at)
       VALUES (?, ?, ?, 'user', ?, NULL, NULL, 0, ?)`
    ).run(userMsgId, conversationId, user.id, parsed.data.message, now);

    const historyRows = db
      .prepare(
        `SELECT role, content FROM ai_messages
         WHERE conversation_id = ? AND user_id = ?
         ORDER BY created_at ASC`
      )
      .all(conversationId, user.id) as Array<{ role: "user" | "assistant"; content: string }>;

    const mentorCtx = getMentorContext(
      user.id,
      user.language,
      user.learningLevel,
      lessonId,
      roadmapId
    );
    const reply = await askMentor(historyRows, mentorCtx);

    const aiMsgId = crypto.randomUUID();
    const replyTime = new Date().toISOString();
    db.prepare(
      `INSERT INTO ai_messages (id, conversation_id, user_id, role, content, provider, model, is_fallback, created_at)
       VALUES (?, ?, ?, 'assistant', ?, ?, ?, ?, ?)`
    ).run(
      aiMsgId,
      conversationId,
      user.id,
      reply.content,
      reply.provider,
      reply.model,
      reply.isFallback ? 1 : 0,
      replyTime
    );

    db.prepare("UPDATE ai_conversations SET updated_at = ? WHERE id = ? AND user_id = ?").run(
      replyTime,
      conversationId,
      user.id
    );

    const reward = awardXp(db, user.id, "mentor_ask", XP_REWARDS.mentor_ask, {
      conversationId,
    });

    return NextResponse.json({
      conversationId,
      xpAwarded: reward.xpAwarded,
      userMessage: {
        id: userMsgId,
        role: "user",
        content: parsed.data.message,
        created_at: now,
      },
      assistantMessage: {
        id: aiMsgId,
        role: "assistant",
        content: reply.content,
        provider: reply.provider,
        model: reply.model,
        is_fallback: reply.isFallback ? 1 : 0,
        created_at: replyTime,
      },
      notice: reply.notice ?? null,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: 401 });
    }
    return NextResponse.json({ error: "Mentor failed to reply" }, { status: 500 });
  }
}
