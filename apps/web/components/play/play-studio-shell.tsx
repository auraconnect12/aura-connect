"use client";

import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  Award01Icon,
  Moon02Icon,
  Sun02Icon,
  VolumeHighIcon,
  VolumeOffIcon,
} from "@hugeicons/core-free-icons";
import type { StudioTheme } from "./engine/canvas-utils";
import { soundEngine } from "./engine/sound-engine";
import type {
  PlayLeaderboardGame,
  PlayLeaderboardMode,
} from "@/lib/play-score-validation";
import { DashGame } from "./games/dash/dash-game";
import { LeaderboardDrawer } from "./leaderboard-drawer";

const THEME_STORAGE_KEY = "aura_lounge_theme_v2";

export function PlayStudioShell() {
  const [theme, setTheme] = React.useState<StudioTheme>("paper");
  const [muted, setMuted] = React.useState(false);

  // Leaderboard sheet state
  const [lbOpen, setLbOpen] = React.useState(false);
  const [lbGame, setLbGame] = React.useState<PlayLeaderboardGame>("dash");
  const [lbMode, setLbMode] = React.useState<PlayLeaderboardMode>("stage");
  const [lbRefresh, setLbRefresh] = React.useState(0);

  React.useEffect(() => {
    setMuted(soundEngine.isMuted());
    const unsubMuted = soundEngine.subscribeMuted(setMuted);
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "obsidian" || saved === "paper") {
        setTheme(saved);
      }
    } catch {
      // ignore storage errors
    }
    return () => {
      unsubMuted();
    };
  }, []);

  const toggleTheme = () => {
    const next: StudioTheme = theme === "paper" ? "obsidian" : "paper";
    setTheme(next);
    soundEngine.playHoverTick(next === "obsidian" ? 420 : 620);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  };

  const toggleMuted = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
  };

  const handleOpenLeaderboard = (
    game: PlayLeaderboardGame,
    mode: PlayLeaderboardMode = "stage"
  ) => {
    setLbGame(game);
    setLbMode(mode);
    setLbOpen(true);
    soundEngine.playHoverTick(540);
  };

  const isDark = theme === "obsidian";

  return (
    <div
      className={`relative h-[100dvh] w-screen overflow-hidden transition-[background-color] duration-200 ${
        isDark ? "bg-[#0B101B] text-[#F4F7FA]" : "bg-[#F7F8FA] text-[#0F1523]"
      }`}
    >
      {/* ── Minimal Floating Swiss Studio Top Bar ── */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-1.5 sm:gap-2 px-2.5 sm:px-6 pt-3 sm:pt-4">
        {/* Left: Return to Main Site */}
        <Link
          href="/"
          aria-label="Return to Aura"
          onClick={() => soundEngine.playHoverTick(480)}
          className={`pointer-events-auto inline-flex items-center justify-center gap-2 rounded-xl border h-9 w-9 sm:h-auto sm:w-auto sm:px-3.5 sm:py-2 text-xs font-mono font-medium transition-colors backdrop-blur-xl shrink-0 ${
            isDark
              ? "border-white/12 bg-[#111827]/88 text-white/85 hover:bg-white/10 hover:text-white"
              : "border-[#0F1523]/12 bg-white/90 text-[#0F1523]/80 hover:bg-[#0F1523]/5 hover:text-[#0F1523]"
          }`}
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4 sm:size-3.5" strokeWidth={2} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo/logo-icon.svg"
            alt=""
            className="size-4 object-contain shrink-0"
          />
          <span className="hidden sm:inline">Return to Aura</span>
        </Link>

        {/* Center: Active Experience Emblem (Pulse & Cadence hidden) */}
        <div
          aria-label="Aura Dash studio"
          className={`pointer-events-auto inline-flex items-center gap-2 rounded-2xl border px-3.5 py-1.5 shadow-sm backdrop-blur-xl ${
            isDark
              ? "border-white/12 bg-[#111827]/90 text-white"
              : "border-[#0F1523]/12 bg-white/95 text-[#0F1523]"
          }`}
        >
          <span className="size-2 rounded-full bg-[#17ACBA] shadow-[0_0_8px_#17ACBA]" />
          <span className="font-mono text-[11px] font-bold tracking-[0.16em] uppercase">
            AURA DASH
          </span>
        </div>

        {/* Right: Utility Cluster (Trophies · Sound · Paper/Obsidian) */}
        <div
          className={`pointer-events-auto inline-flex items-center gap-0.5 sm:gap-1 rounded-xl border p-1 backdrop-blur-xl shrink-0 ${
            isDark
              ? "border-white/12 bg-[#111827]/88"
              : "border-[#0F1523]/12 bg-white/90"
          }`}
        >
          <button
            type="button"
            onClick={() => handleOpenLeaderboard("dash", "stage")}
            aria-label="Open Trophies and Leaderboard"
            title="Trophies & Global Leaderboard"
            className={`flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg transition-colors cursor-pointer ${
              isDark
                ? "text-white/75 hover:bg-white/10 hover:text-white"
                : "text-[#0F1523]/75 hover:bg-[#0F1523]/6 hover:text-[#0F1523]"
            }`}
          >
            <HugeiconsIcon icon={Award01Icon} className="size-4" strokeWidth={1.8} />
          </button>

          <button
            type="button"
            onClick={toggleMuted}
            aria-label={muted ? "Unmute studio audio" : "Mute studio audio"}
            title={muted ? "Enable tactile audio" : "Mute audio"}
            className={`flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg transition-colors cursor-pointer ${
              isDark
                ? "text-white/75 hover:bg-white/10 hover:text-white"
                : "text-[#0F1523]/75 hover:bg-[#0F1523]/6 hover:text-[#0F1523]"
            }`}
          >
            <HugeiconsIcon
              icon={muted ? VolumeOffIcon : VolumeHighIcon}
              className="size-4"
              strokeWidth={1.8}
            />
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              isDark ? "Switch to Studio Paper theme" : "Switch to Studio Obsidian theme"
            }
            title={isDark ? "Switch to Paper Studio" : "Switch to Obsidian Studio"}
            className={`flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg transition-colors cursor-pointer ${
              isDark
                ? "text-white/75 hover:bg-white/10 hover:text-white"
                : "text-[#0F1523]/75 hover:bg-[#0F1523]/6 hover:text-[#0F1523]"
            }`}
          >
            <HugeiconsIcon
              icon={isDark ? Sun02Icon : Moon02Icon}
              className="size-4"
              strokeWidth={1.8}
            />
          </button>
        </div>
      </header>

      {/* ── Active Full-Viewport Interactive Stage ── */}
      <main className="h-full w-full">
        <DashGame
          theme={theme}
          onOpenLeaderboard={(g, m) => handleOpenLeaderboard(g, m ?? "stage")}
          onScoreSubmitted={() => setLbRefresh((n) => n + 1)}
        />
      </main>

      {/* ── Global Standings Sheet ── */}
      <LeaderboardDrawer
        open={lbOpen}
        onOpenChange={setLbOpen}
        game={lbGame}
        mode={lbMode}
        theme={theme}
        refreshToken={lbRefresh}
        onSelectFilter={(g, m) => {
          setLbGame(g);
          setLbMode(m);
          soundEngine.playHoverTick(540);
        }}
      />
    </div>
  );
}
