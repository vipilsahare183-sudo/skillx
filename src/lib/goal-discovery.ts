export type GoalAnalysis = {
  identifiedSkill: string;
  recommendedRoadmapId: string;
  recommendedSlug: string;
  confidenceNote: string;
  followUpQuestions: string[];
  reason: string;
};

export function analyzeLearningGoal(
  rawGoal: string,
  experienceLevel: "beginner" | "some-experience" | "intermediate"
): GoalAnalysis {
  const lower = rawGoal.toLowerCase();

  const pythonScore =
    (lower.includes("python") ? 4 : 0) +
    (lower.includes("code") || lower.includes("coding") ? 1 : 0) +
    (lower.includes("program") ? 2 : 0) +
    (lower.includes("calculator") || lower.includes("quiz") ? 2 : 0) +
    (lower.includes("script") || lower.includes("automate") || lower.includes("data") ? 2 : 0) +
    (lower.includes("पायथन") || lower.includes("कोड") || lower.includes("प्रोग्राम") ? 3 : 0);

  const webScore =
    (lower.includes("web") || lower.includes("website") ? 4 : 0) +
    (lower.includes("html") || lower.includes("css") || lower.includes("javascript") ? 4 : 0) +
    (lower.includes("site") || lower.includes("portfolio") || lower.includes("profile") ? 3 : 0) +
    (lower.includes("app") || lower.includes("design") || lower.includes("frontend") ? 2 : 0) +
    (lower.includes("वेब") || lower.includes("वेबसाइट") ? 4 : 0);

  const aiScore =
    (lower.includes("ai") || lower.includes("artificial intelligence") ? 4 : 0) +
    (lower.includes("prompt") || lower.includes("chatgpt") || lower.includes("llm") ? 3 : 0) +
    (lower.includes("machine learning") || lower.includes("study") || lower.includes("workflow") ? 2 : 0) +
    (lower.includes("एआई") || lower.includes("प्रॉम्प्ट") ? 4 : 0);

  if (webScore > pythonScore && webScore >= aiScore) {
    return {
      identifiedSkill: "Web Development",
      recommendedRoadmapId: "rm-web",
      recommendedSlug: "web-development",
      confidenceNote:
        experienceLevel === "beginner"
          ? "Great match for starting from scratch with real visual progress."
          : "Solid refresher path ending with your own interactive profile site.",
      followUpQuestions: [
        "Have you ever written HTML tags or styled a page with CSS before?",
        "What kind of website would you most like to publish first?",
        "How many minutes per day can you realistically practice?",
      ],
      reason:
        "Your goal points toward building visual pages and websites. The curated Web Development starter path covers semantic HTML, responsive CSS Flexbox, JavaScript events, and a Personal Profile Website project.",
    };
  }

  if (aiScore > pythonScore && aiScore > webScore) {
    return {
      identifiedSkill: "AI Literacy",
      recommendedRoadmapId: "rm-ai",
      recommendedSlug: "ai-literacy",
      confidenceNote: "Best path for using AI critically, safely, and productively.",
      followUpQuestions: [
        "Do you currently use any AI tool for studying or brainstorming?",
        "Which school subject or personal goal do you want AI to help you understand better?",
        "Have you practiced verifying AI answers against trusted sources?",
      ],
      reason:
        "Your goal focuses on understanding or using AI effectively. The curated AI Literacy starter path covers how language models work, C-T-F prompting, fact-checking, privacy safety, and an AI-assisted study workflow project.",
    };
  }

  return {
    identifiedSkill: "Python Programming",
    recommendedRoadmapId: "rm-python",
    recommendedSlug: "python-programming",
    confidenceNote:
      pythonScore > 0
        ? "Strong match — Python is the friendliest first language for practical projects."
        : "No exact match found in the three starter paths, so we recommend starting with Python Programming (or pick Web Development / AI Literacy below).",
    followUpQuestions: [
      "Have you ever tried writing variables or loops in any language?",
      "Would you rather build a Quiz App or a Smart Calculator for your first project?",
      "How many days per week can you practice for 15–25 minutes?",
    ],
    reason:
      "Python is ideal for moving from zero to working logic fast. The curated Python Programming starter path covers variables, conditions, loops, functions (with an in-browser Python runner), and a beginner Quiz App or Calculator project.",
  };
}
