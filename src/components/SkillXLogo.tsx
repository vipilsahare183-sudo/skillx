import React from "react";

export function SkillXLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 9,
        fontWeight: 800,
        letterSpacing: "-0.03em",
        color: "var(--ink)",
        fontSize: compact ? "1.08rem" : "1.2rem",
      }}
    >
      <span
        aria-hidden
        style={{
          width: compact ? 30 : 34,
          height: compact ? 30 : 34,
          borderRadius: 10,
          background: "linear-gradient(135deg, #2e6f4f 0%, #4a7fa5 100%)",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#fdfbf7",
          boxShadow: "0 6px 14px rgba(46, 111, 79, 0.22)",
          flexShrink: 0,
        }}
      >
        <svg
          width={compact ? 16 : 18}
          height={compact ? 16 : 18}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 17l6-6 4 4 6-8" />
          <path d="M16 7h4v4" />
        </svg>
      </span>
      <span>
        Skill<span style={{ color: "var(--green)" }}>X</span>
      </span>
    </span>
  );
}
