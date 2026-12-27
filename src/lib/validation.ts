import { z } from "zod";

export const signupSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").max(160),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password is too long"),
  displayName: z
    .string()
    .trim()
    .min(2, "Display name must be at least 2 characters")
    .max(60, "Display name must be 60 characters or fewer"),
  language: z.enum(["en", "hi"]).optional().default("en"),
  role: z.enum(["learner", "teacher"]).optional().default("learner"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").max(160),
  password: z.string().min(1, "Password is required").max(128),
});

export const profileUpdateSchema = z.object({
  displayName: z.string().trim().min(2).max(60).optional(),
  role: z.enum(["learner", "teacher"]).optional(),
  learningLevel: z.enum(["beginner", "some-experience", "intermediate"]).optional(),
  language: z.enum(["en", "hi"]).optional(),
  activeRoadmapId: z.string().trim().min(1).max(100).optional(),
  onboardingCompleted: z.boolean().optional(),
});

export const goalDiscoverySchema = z.object({
  rawGoal: z
    .string()
    .trim()
    .min(5, "Tell us a bit more about what you want to learn.")
    .max(600),
  experienceLevel: z.enum(["beginner", "some-experience", "intermediate"]).default("beginner"),
  followUpAnswers: z.record(z.string(), z.string().max(300)).optional().default({}),
  selectRoadmapId: z.string().trim().min(1).max(100).optional(),
});

export const lessonActivitySchema = z.object({
  response: z.string().trim().min(1, "Please write your answer or notes first.").max(4000),
});

export const quizSubmitSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.string().min(1),
        selectedIndex: z.number().int().min(0).max(10),
      })
    )
    .min(1),
});

export const projectSubmitSchema = z.object({
  checkedItems: z.array(z.string().min(1)).max(30),
  explanation: z.string().trim().max(4000),
  status: z.enum(["draft", "completed"]),
});

export const mentorMessageSchema = z.object({
  conversationId: z.string().trim().min(1).max(120).optional(),
  lessonId: z.string().trim().min(1).max(120).optional(),
  roadmapId: z.string().trim().min(1).max(120).optional(),
  message: z.string().trim().min(1, "Please enter a question.").max(2000),
});

export const createClassSchema = z.object({
  name: z.string().trim().min(2, "Class name is required").max(80),
  roadmapId: z.string().trim().min(1).max(100).optional(),
});

export const createAssignmentSchema = z.object({
  classId: z.string().trim().min(1),
  title: z.string().trim().min(3, "Assignment title is required").max(120),
  lessonId: z.string().trim().max(120).optional(),
  dueNote: z.string().trim().max(120).optional().default(""),
});

export const joinClassSchema = z.object({
  joinCode: z.string().trim().min(4, "Enter a valid join code").max(16),
});
