export type MentorContext = {
  language: "en" | "hi";
  learningLevel: string;
  roadmapTitle?: string | null;
  stageTitle?: string | null;
  lessonTitle?: string | null;
  lessonObjective?: string | null;
  lessonExplanation?: string | null;
  lessonSummary?: string | null;
  activityInstructions?: string | null;
};

export type MentorReply = {
  content: string;
  provider: "gemini" | "groq" | "openrouter" | "ollama" | "local-fallback";
  model: string;
  isFallback: boolean;
  notice?: string;
};

type ChatTurn = {
  role: "user" | "assistant";
  content: string;
};

export function getActiveProviderInfo(): {
  provider: MentorReply["provider"];
  model: string;
  isFallback: boolean;
  label: string;
} {
  const forced = (process.env.AI_PROVIDER || "auto").toLowerCase();

  const tryGemini = () =>
    process.env.GEMINI_API_KEY
      ? {
          provider: "gemini" as const,
          model: process.env.AI_MODEL || process.env.GEMINI_MODEL || "gemini-2.5-flash",
          isFallback: false,
          label: "Google Gemini",
        }
      : null;

  const tryGroq = () =>
    process.env.GROQ_API_KEY
      ? {
          provider: "groq" as const,
          model:
            process.env.AI_MODEL ||
            process.env.GROQ_MODEL ||
            "llama-3.3-70b-versatile",
          isFallback: false,
          label: "Groq Free Tier",
        }
      : null;

  const tryOpenRouter = () =>
    process.env.OPENROUTER_API_KEY
      ? {
          provider: "openrouter" as const,
          model:
            process.env.AI_MODEL ||
            process.env.OPENROUTER_MODEL ||
            "meta-llama/llama-3.2-3b-instruct:free",
          isFallback: false,
          label: "OpenRouter (:free)",
        }
      : null;

  const tryOllama = () =>
    process.env.OLLAMA_BASE_URL || forced === "ollama"
      ? {
          provider: "ollama" as const,
          model: process.env.AI_MODEL || process.env.OLLAMA_MODEL || "llama3.2:3b",
          isFallback: false,
          label: "Local Ollama",
        }
      : null;

  if (forced === "gemini") return tryGemini() ?? fallbackInfo();
  if (forced === "groq") return tryGroq() ?? fallbackInfo();
  if (forced === "openrouter") return tryOpenRouter() ?? fallbackInfo();
  if (forced === "ollama") return tryOllama() ?? fallbackInfo();
  if (forced === "local-fallback") return fallbackInfo();

  return tryGemini() ?? tryGroq() ?? tryOpenRouter() ?? tryOllama() ?? fallbackInfo();
}

function fallbackInfo() {
  return {
    provider: "local-fallback" as const,
    model: "skillx-curated-mentor-v1",
    isFallback: true,
    label: "Curated Offline Mentor (No API Key Needed)",
  };
}

function buildSystemPrompt(ctx: MentorContext): string {
  const langInstruction =
    ctx.language === "hi"
      ? "Reply in clear, friendly Hindi (you may keep code keywords and terms in English)."
      : "Reply in clear, friendly, simple English suitable for a school student.";

  const contextLines = [
    ctx.roadmapTitle ? `Roadmap: ${ctx.roadmapTitle}` : null,
    ctx.stageTitle ? `Stage: ${ctx.stageTitle}` : null,
    ctx.lessonTitle ? `Current Lesson: ${ctx.lessonTitle}` : null,
    ctx.lessonObjective ? `Objective: ${ctx.lessonObjective}` : null,
    ctx.lessonSummary ? `Approved Lesson Summary: ${ctx.lessonSummary}` : null,
    ctx.activityInstructions
      ? `Current Practice Activity: ${ctx.activityInstructions.slice(0, 400)}`
      : null,
  ]
    .filter(Boolean)
    .join("\n");

  return [
    "You are SkillX AI Mentor, an encouraging, age-appropriate practical learning tutor.",
    langInstruction,
    `Learner level: ${ctx.learningLevel}.`,
    "Rules:",
    "1. Give hints and guiding questions BEFORE revealing full homework or activity solutions.",
    "2. Explain concepts in simple words with concrete, small examples.",
    "3. Be honest about uncertainty. If you cannot verify something, explicitly say so.",
    "4. Never ask for or encourage sharing personal info (full name, school, phone, address, password).",
    "5. Keep answers concise, structured, and easy to read on a mobile screen.",
    contextLines ? `\nCurrent approved lesson context:\n${contextLines}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

function generateLocalMentorReply(
  question: string,
  ctx: MentorContext,
  reasonNotice?: string
): MentorReply {
  const q = question.toLowerCase();
  const isHi = ctx.language === "hi";
  const lessonName = ctx.lessonTitle || ctx.roadmapTitle || (isHi ? "आपका वर्तमान पाठ" : "your current lesson");

  let body = "";

  if (q.includes("hint") || q.includes("help") || q.includes("activity") || q.includes("हिंट") || q.includes("मदद")) {
    body = isHi
      ? `**${lessonName} के लिए हिंट:**\n\n1. पहले लक्ष्य पढ़ें: ${ctx.lessonObjective || "छोटा कदम चुनें।"}\n2. गतिविधि को 2 छोटे भागों में बाँटें:\n   - पहले इनपुट या वेरिएबल लिखें।\n   - फिर आउटपुट/जांच जोड़ें।\n3. ${ctx.activityInstructions ? `ध्यान दें: "${ctx.activityInstructions.slice(0, 180)}"` : "एक छोटा उदाहरण चलाकर देखें और फिर बदलकर टेस्ट करें।"}\n\nअगर आप अपना प्रयास पेस्ट करें, तो मैं बता सकता हूं कि अगला छोटा कदम क्या हो सकता है!`
      : `**Hint for ${lessonName}:**\n\n1. Re-read the goal first: ${ctx.lessonObjective || "focus on one small step at a time."}\n2. Break the task into 2 tiny pieces:\n   - First set up your inputs/structure.\n   - Next add the logic or check and test it.\n3. ${ctx.activityInstructions ? `Focus cue: "${ctx.activityInstructions.slice(0, 200)}"` : "Start with one tiny working example, then improve it."}\n\n*Note: I give hints before full answers so you actually build the skill. Try one step and share what you wrote!*`;
  } else if (
    q.includes("simple") ||
    q.includes("explain") ||
    q.includes("what is") ||
    q.includes("समझा") ||
    q.includes("क्या है")
  ) {
    const snippet = ctx.lessonExplanation
      ? ctx.lessonExplanation.replace(/\*\*/g, "").slice(0, 420)
      : ctx.lessonSummary || "";
    body = isHi
      ? `**आसान भाषा में (${lessonName}):**\n\n${snippet || "यह पाठ आपको छोटे व्यावहारिक कदमों से मुख्य अवधारणा सिखाता है।"}\n\n**याद रखने की मुख्य बात:** ${ctx.lessonSummary || "पहले खुद एक छोटा उदाहरण आज़माएं।"}\n\nचाहें तो पूछें: "एक हिंट दो" या "अभ्यास सवाल दो"।`
      : `**Simple explanation (${lessonName}):**\n\n${snippet || "This lesson builds one practical building block at a time."}\n\n**Key takeaway:** ${ctx.lessonSummary || "Try writing a tiny example right after reading."}\n\nWant to check your understanding? Ask me: *"Give me a hint"* or *"Give me one practice question."*`;
  } else if (
    q.includes("practice") ||
    q.includes("question") ||
    q.includes("quiz") ||
    q.includes("अभ्यास") ||
    q.includes("सवाल")
  ) {
    body = isHi
      ? `**त्वरित अभ्यास (${lessonName}):**\n\n1. अपने शब्दों में 1 वाक्य में बताएं कि इस पाठ का मुख्य उद्देश्य क्या है।\n2. पाठ के उदाहरण में एक छोटा बदलाव करके सोचें (या कोड चलाकर देखें) कि परिणाम कैसे बदलेगा।\n3. खुद से पूछें: अगर इनपुट गलत हो तो क्या होगा?\n\nअपना उत्तर लिखें — मैं आपको आगे बढ़ने के लिए मार्गदर्शन दूंगा।`
      : `**Quick practice for ${lessonName}:**\n\n1. Explain the lesson's core idea in **one simple sentence** using your own words.\n2. Change **one value** in the lesson example and predict what happens before running/checking it.\n3. Ask yourself: *"What happens if someone enters an unexpected or wrong input?"*\n\nReply with your attempt — no pressure to be perfect!`;
  } else {
    body = isHi
      ? `मैं **${lessonName}** के संदर्भ में मदद करने के लिए यहां हूं।\n\nचूंकि अभी कोई बाहरी AI API कुंजी (Gemini/Groq/OpenRouter) या Ollama कॉन्फ़िगर नहीं है, मैं **SkillX के सत्यापित ऑफ़लाइन मेंटर** मोड में काम कर रहा हूं — मैं अनुमान लगाकर झूठी जानकारी नहीं दूंगा।\n\nआप ये पूछ सकते हैं:\n• *"इसे आसान भाषा में समझाओ"*\n• *"गतिविधि के लिए हिंट दो"*\n• *"एक अभ्यास सवाल दो"*`
      : `I'm grounded in **${lessonName}**.\n\nRight now, no external LLM key (Gemini, Groq, OpenRouter) or Ollama server is configured, so I'm running as the **SkillX Curated Offline Mentor**. I cannot verify open-ended facts outside your approved lesson content, and I won't pretend to.\n\nTry asking:\n• *"Explain this simply"*\n• *"Give me a hint for the activity"*\n• *"Give me a practice question"*\n\n*(To unlock open-ended live AI responses, add a free ` +
        "`GEMINI_API_KEY`, `GROQ_API_KEY`, or `OPENROUTER_API_KEY`" +
        ` to \`.env.local\`.)*`;
  }

  return {
    content: body,
    provider: "local-fallback",
    model: "skillx-curated-mentor-v1",
    isFallback: true,
    notice: reasonNotice,
  };
}

async function callOpenAICompatible(
  url: string,
  apiKey: string | null,
  model: string,
  systemPrompt: string,
  history: ChatTurn[],
  extraHeaders?: Record<string, string>
): Promise<string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(extraHeaders || {}),
  };
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

  const res = await fetch(url, {
    method: "POST",
    headers,
    signal: AbortSignal.timeout(20000),
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: systemPrompt },
        ...history.slice(-8),
      ],
      temperature: 0.4,
      max_tokens: 700,
    }),
  });

  if (!res.ok) {
    throw new Error(`Provider HTTP ${res.status}`);
  }
  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const text = data.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error("Empty model response");
  return text;
}

async function callGemini(
  apiKey: string,
  model: string,
  systemPrompt: string,
  history: ChatTurn[]
): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const contents = history.slice(-8).map((turn) => ({
    role: turn.role === "assistant" ? "model" : "user",
    parts: [{ text: turn.content }],
  }));

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(20000),
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 700,
      },
    }),
  });

  if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
  if (!text) throw new Error("Empty Gemini response");
  return text;
}

async function callOllama(
  baseUrl: string,
  model: string,
  systemPrompt: string,
  history: ChatTurn[]
): Promise<string> {
  const cleanUrl = baseUrl.replace(/\/+$/, "");
  const res = await fetch(`${cleanUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(25000),
    body: JSON.stringify({
      model,
      stream: false,
      messages: [
        { role: "system", content: systemPrompt },
        ...history.slice(-8),
      ],
    }),
  });
  if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`);
  const data = (await res.json()) as { message?: { content?: string } };
  const text = data.message?.content?.trim();
  if (!text) throw new Error("Empty Ollama response");
  return text;
}

export async function askMentor(
  history: ChatTurn[],
  context: MentorContext
): Promise<MentorReply> {
  const info = getActiveProviderInfo();
  const latestQuestion = history[history.length - 1]?.content || "";

  if (info.provider === "local-fallback") {
    return generateLocalMentorReply(latestQuestion, context);
  }

  const systemPrompt = buildSystemPrompt(context);

  try {
    let content = "";
    if (info.provider === "gemini" && process.env.GEMINI_API_KEY) {
      content = await callGemini(process.env.GEMINI_API_KEY, info.model, systemPrompt, history);
    } else if (info.provider === "groq" && process.env.GROQ_API_KEY) {
      content = await callOpenAICompatible(
        "https://api.groq.com/openai/v1/chat/completions",
        process.env.GROQ_API_KEY,
        info.model,
        systemPrompt,
        history
      );
    } else if (info.provider === "openrouter" && process.env.OPENROUTER_API_KEY) {
      content = await callOpenAICompatible(
        "https://openrouter.ai/api/v1/chat/completions",
        process.env.OPENROUTER_API_KEY,
        info.model,
        systemPrompt,
        history,
        { "X-Title": "SkillX MVP" }
      );
    } else if (info.provider === "ollama") {
      content = await callOllama(
        process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434",
        info.model,
        systemPrompt,
        history
      );
    } else {
      return generateLocalMentorReply(latestQuestion, context);
    }

    return {
      content,
      provider: info.provider,
      model: info.model,
      isFallback: false,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Provider unavailable";
    return generateLocalMentorReply(
      latestQuestion,
      context,
      `Live AI provider (${info.label}) was unreachable (${msg}), so SkillX switched cleanly to its curated offline mentor.`
    );
  }
}
