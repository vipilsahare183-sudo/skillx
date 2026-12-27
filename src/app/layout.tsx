import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SkillX — From Confusion to Capability",
  description:
    "An AI-powered practical skill-learning platform. Get structured roadmaps, hands-on lessons, honest quizzes, and a hints-first AI Mentor.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
