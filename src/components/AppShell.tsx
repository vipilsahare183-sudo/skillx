"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  Map as MapIcon,
  MessageSquareText,
  FolderKanban,
  User,
  Globe,
  Flame,
  Zap,
  Heart,
  GraduationCap,
} from "lucide-react";
import { SkillXLogo } from "./SkillXLogo";
import { UI_COPY, type Lang } from "@/lib/i18n";
import styles from "./AppShell.module.css";

type HudStats = {
  role: "learner" | "teacher";
  xp: number;
  streakDays: number;
  hearts: number;
};

type AppShellProps = {
  lang: Lang;
  onLanguageChange?: (next: Lang) => void;
  hudOverride?: Partial<HudStats>;
  children: React.ReactNode;
};

export function AppShell({ lang, onLanguageChange, hudOverride, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [switching, setSwitching] = useState(false);
  const [hud, setHud] = useState<HudStats | null>(null);
  const t = UI_COPY[lang];

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user) {
          setHud({
            role: d.user.role === "teacher" ? "teacher" : "learner",
            xp: d.user.xp ?? 0,
            streakDays: d.user.streakDays ?? 0,
            hearts: d.user.hearts ?? 5,
          });
        }
      })
      .catch(() => {});
  }, [pathname]);

  const role = hudOverride?.role ?? hud?.role ?? "learner";
  const xp = hudOverride?.xp ?? hud?.xp ?? 0;
  const streak = hudOverride?.streakDays ?? hud?.streakDays ?? 0;
  const hearts = hudOverride?.hearts ?? hud?.hearts ?? 5;

  const items =
    role === "teacher"
      ? [
          { href: "/teacher", label: lang === "hi" ? "स्टूडियो" : "Studio", Icon: GraduationCap },
          { href: "/dashboard", label: t.nav.home, Icon: Home },
          { href: "/roadmaps", label: t.nav.roadmaps, Icon: MapIcon },
          { href: "/mentor", label: t.nav.mentor, Icon: MessageSquareText },
          { href: "/profile", label: t.nav.profile, Icon: User },
        ]
      : [
          { href: "/dashboard", label: t.nav.home, Icon: Home },
          { href: "/roadmaps", label: t.nav.roadmaps, Icon: MapIcon },
          { href: "/mentor", label: t.nav.mentor, Icon: MessageSquareText },
          { href: "/projects", label: t.nav.projects, Icon: FolderKanban },
          { href: "/profile", label: t.nav.profile, Icon: User },
        ];

  async function toggleLang() {
    if (switching) return;
    const next: Lang = lang === "en" ? "hi" : "en";
    setSwitching(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language: next }),
      });
      if (res.ok) {
        onLanguageChange?.(next);
        router.refresh();
      }
    } finally {
      setSwitching(false);
    }
  }

  return (
    <div className={styles.shell}>
      <header className={styles.topbar}>
        <div className={styles.topbarInner}>
          <Link href={role === "teacher" ? "/teacher" : "/dashboard"} aria-label="SkillX Home">
            <SkillXLogo compact />
          </Link>

          <nav className={styles.desktopNav} aria-label="Primary navigation">
            {items.map(({ href, label, Icon }) => {
              const active =
                pathname === href ||
                (href === "/roadmaps" &&
                  (pathname.startsWith("/roadmaps") || pathname.startsWith("/lessons")));
              return (
                <Link
                  key={href}
                  href={href}
                  className={`${styles.navLink} ${active ? styles.navLinkActive : ""}`}
                >
                  <Icon size={15} />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>

          <div className={styles.rightActions}>
            <div className={styles.hudGroup}>
              <span className="hud-pill" title="Daily Streak" style={{ color: "var(--amber-dark)" }}>
                <Flame size={14} fill="#e3911e" color="#b66d09" />
                <span>{streak}</span>
              </span>
              <span className="hud-pill" title="Total XP (Sparks)" style={{ color: "var(--blue-dark)" }}>
                <Zap size={14} fill="#4682ad" color="#2f6083" />
                <span>{xp}</span>
              </span>
              {role === "learner" && (
                <span className="hud-pill" title="Focus Hearts" style={{ color: "var(--coral-dark)" }}>
                  <Heart size={14} fill="#dc4c4c" color="#ad2f2f" />
                  <span>{hearts}</span>
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={toggleLang}
              className={styles.langToggle}
              disabled={switching}
              aria-label="Toggle language"
            >
              <Globe size={12} />
              <span>{lang === "en" ? "हिं" : "EN"}</span>
            </button>
          </div>
        </div>
      </header>

      <main className={styles.main}>{children}</main>

      <nav className={styles.bottomNav} aria-label="Mobile navigation">
        {items.map(({ href, label, Icon }) => {
          const active =
            pathname === href ||
            (href === "/roadmaps" &&
              (pathname.startsWith("/roadmaps") || pathname.startsWith("/lessons")));
          return (
            <Link
              key={href}
              href={href}
              className={`${styles.bottomLink} ${active ? styles.bottomLinkActive : ""}`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
