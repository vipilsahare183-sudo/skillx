"use client";

import React, { useEffect } from "react";
import confetti from "canvas-confetti";
import { Zap } from "lucide-react";

export function fireCelebration(big = false) {
  try {
    confetti({
      particleCount: big ? 130 : 65,
      spread: big ? 80 : 60,
      origin: { y: 0.65 },
      colors: ["#2e7d57", "#4682ad", "#e3911e", "#58b382", "#fdfbf6"],
    });
  } catch {
    // Ignore in non-browser contexts
  }
}

export function XpToast({
  message,
  xp,
  onDone,
}: {
  message: string;
  xp?: number;
  onDone: () => void;
}) {
  useEffect(() => {
    const t = setTimeout(onDone, 3200);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <div className="xp-toast" role="status">
      <Zap size={18} fill="#f2a93b" color="#f2a93b" />
      <span>{message}</span>
      {xp && xp > 0 ? (
        <span style={{ color: "#f7c46c" }}>+{xp} XP</span>
      ) : null}
    </div>
  );
}
