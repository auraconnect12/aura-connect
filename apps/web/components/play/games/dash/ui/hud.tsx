"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  CubeIcon,
  Flag02Icon,
  PauseIcon,
  PlayIcon,
  PlusSignIcon,
  RefreshIcon,
  Rocket01Icon,
  Settings02Icon,
  SmartPhone01Icon,
  StarIcon,
  UndoIcon,
} from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import type { StudioTheme } from "../../../engine/canvas-utils";
import type { DashHudSnapshot } from "../dash-engine";

interface DashHudProps {
  hud: DashHudSnapshot;
  theme: StudioTheme;
  onPlaceCheckpoint: () => void;
  onRemoveCheckpoint: () => void;
  onTogglePractice: () => void;
  onOpenStageSelect: () => void;
  onTogglePause: () => void;
  onRestart: () => void;
  onOpenSettings: () => void;
}

function getSpeedMeta(mult: number, isDark: boolean) {
  if (mult >= 1.8) {
    return {
      label: `${mult.toFixed(2)}× EXTREME`,
      cls: isDark
        ? "bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-400/35"
        : "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-300",
    };
  }
  if (mult >= 1.45) {
    return {
      label: `${mult.toFixed(2)}× HYPER`,
      cls: isDark
        ? "bg-amber-500/20 text-amber-300 border-amber-400/35"
        : "bg-amber-50 text-amber-700 border-amber-300",
    };
  }
  if (mult >= 1.2) {
    return {
      label: `${mult.toFixed(2)}× FAST`,
      cls: isDark
        ? "bg-[#17ACBA]/20 text-[#2DD4BF] border-[#17ACBA]/35"
        : "bg-cyan-50 text-cyan-800 border-cyan-300",
    };
  }
  if (mult <= 0.85) {
    return {
      label: `${mult.toFixed(2)}× SLOW`,
      cls: isDark
        ? "bg-slate-500/20 text-slate-300 border-slate-400/35"
        : "bg-slate-100 text-slate-700 border-slate-300",
    };
  }
  return {
    label: `${mult.toFixed(2)}×`,
    cls: isDark
      ? "bg-white/10 text-white/80 border-white/15"
      : "bg-[#0F1523]/6 text-[#0F1523]/75 border-[#0F1523]/12",
  };
}

export function DashHud({
  hud,
  theme,
  onPlaceCheckpoint,
  onRemoveCheckpoint,
  onTogglePractice,
  onOpenStageSelect,
  onTogglePause,
  onRestart,
  onOpenSettings,
}: DashHudProps) {
  const isDark = theme === "obsidian";
  const isEndless = hud.stageId === "endless";
  const mutedText = isDark ? "text-white/55" : "text-[#0F1523]/55";
  const [dismissRotateHint, setDismissRotateHint] = React.useState(false);
  const speedMeta = getSpeedMeta(hud.speedMultiplier, isDark);

  const stopCanvasPointer = (e: React.PointerEvent) => {
    e.stopPropagation();
  };

  return (
    <>
      {/* ── Sleek Top In-Game Command Deck (Progress, Telemetry & Practice Checkpoint Stack) ── */}
      {hud.status !== "ready" && (
        <div className="pointer-events-none fixed left-1/2 top-[56px] sm:top-[64px] z-20 -translate-x-1/2 w-[calc(100vw-1rem)] sm:w-full max-w-[700px] px-1 sm:px-2 flex flex-col items-center gap-1.5">
          <div
            onPointerDown={stopCanvasPointer}
            className={cn(
              "pointer-events-auto w-full rounded-2xl border px-3 sm:px-4 py-2 sm:py-2.5 backdrop-blur-xl transition-colors",
              isDark
                ? "border-white/14 bg-[#0F1626]/90 text-[#F4F7FA] shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
                : "border-[#0F1523]/12 bg-white/94 text-[#0F1523] shadow-[0_10px_28px_rgba(15,21,35,0.08)]"
            )}
          >
            {/* Row 1: Stage, Vehicle, Speed & Quick Controls */}
            <div className="flex items-center justify-between gap-2 font-mono">
              <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                <span className="inline-flex h-6 min-w-6 px-1.5 items-center justify-center rounded-md bg-[#17ACBA] text-[10px] font-bold text-white shadow-xs shrink-0">
                  {hud.stageCode}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-[11px] sm:text-xs font-bold tracking-[0.08em] uppercase">
                      {hud.stageName}
                    </span>
                    <span
                      className={cn(
                        "hidden sm:inline-flex items-center rounded border px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider shrink-0",
                        isDark
                          ? "border-white/15 bg-white/8 text-white/75"
                          : "border-[#0F1523]/12 bg-[#F4F6F9] text-[#0F1523]/75"
                      )}
                    >
                      {hud.stageDifficulty}
                    </span>
                  </div>
                </div>

                {/* Active Vehicle & Modifier Chips */}
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[9px] font-semibold uppercase shrink-0",
                    isDark
                      ? "border-white/12 bg-white/8 text-white/85"
                      : "border-[#0F1523]/12 bg-[#F4F6F9] text-[#0F1523]/85"
                  )}
                >
                  <HugeiconsIcon
                    icon={hud.vehicleMode === "ship" ? Rocket01Icon : CubeIcon}
                    className="size-3 text-[#17ACBA]"
                    strokeWidth={2}
                  />
                  <span>
                    {hud.vehicleMode === "ship" ? "ROCKET" : hud.vehicleMode.toUpperCase()}
                  </span>
                  {hud.miniFlag && (
                    <span className={isDark ? "text-pink-400" : "text-pink-600"}>· MINI</span>
                  )}
                  {hud.gravityInverted && (
                    <span className={isDark ? "text-sky-400" : "text-sky-600"}>· INV</span>
                  )}
                </span>

                {/* Speed Tier Chip */}
                <span
                  className={cn(
                    "hidden md:inline-flex items-center rounded-md border px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider shrink-0",
                    speedMeta.cls
                  )}
                >
                  {speedMeta.label}
                </span>
              </div>

              {/* Right Telemetry & Top Control Buttons */}
              <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                {/* 3 Secret Coins */}
                {!isEndless && (
                  <div
                    className="hidden sm:flex items-center gap-1 pr-1"
                    aria-label="Secret Coins"
                  >
                    {[0, 1, 2].map((idx) => {
                      const gotThisRun = hud.runCoins[idx];
                      const gotSaved = hud.coins[idx];
                      return (
                        <HugeiconsIcon
                          key={idx}
                          icon={StarIcon}
                          className={cn(
                            "size-3.5 transition-transform",
                            gotThisRun
                              ? "text-amber-500 scale-110"
                              : gotSaved
                                ? "text-amber-500/60"
                                : isDark
                                  ? "text-white/20"
                                  : "text-[#0F1523]/20"
                          )}
                          strokeWidth={2}
                        />
                      );
                    })}
                  </div>
                )}

                <span
                  className={cn(
                    "rounded-md px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
                    isDark ? "bg-white/8 text-white/80" : "bg-[#F4F6F9] text-[#0F1523]/80"
                  )}
                  title="Attempts in current session"
                >
                  ATT {String(hud.attempt).padStart(2, "0")}
                </span>

                {/* Practice Toggle Quick Pill */}
                <button
                  type="button"
                  onClick={onTogglePractice}
                  title={
                    hud.practiceMode
                      ? "Switch back to Normal Ranked Mode"
                      : "Enable Practice Mode (Auto & Manual Checkpoints)"
                  }
                  className={cn(
                    "inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[9px] font-bold uppercase tracking-wider transition-colors cursor-pointer",
                    hud.practiceMode
                      ? isDark
                        ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-300"
                        : "border-emerald-600/35 bg-emerald-50 text-emerald-700"
                      : isDark
                        ? "border-white/12 text-white/70 hover:bg-white/10"
                        : "border-[#0F1523]/12 text-[#0F1523]/70 hover:bg-[#0F1523]/5"
                  )}
                >
                  <HugeiconsIcon icon={Flag02Icon} className="size-3" strokeWidth={2} />
                  <span className="hidden sm:inline">
                    {hud.practiceMode ? "PRAC" : "Practice"}
                  </span>
                </button>

                {/* Restart (R) */}
                <button
                  type="button"
                  onClick={onRestart}
                  aria-label="Restart run"
                  title="Restart Run (R)"
                  className={cn(
                    "flex size-7 items-center justify-center rounded-lg border transition-colors cursor-pointer",
                    isDark
                      ? "border-white/12 hover:bg-white/10 text-white/80"
                      : "border-[#0F1523]/12 hover:bg-[#0F1523]/5 text-[#0F1523]/80"
                  )}
                >
                  <HugeiconsIcon icon={RefreshIcon} className="size-3.5" strokeWidth={2} />
                </button>

                {/* Pause / Resume (P) */}
                {(hud.status === "playing" || hud.status === "paused") && (
                  <button
                    type="button"
                    onClick={onTogglePause}
                    aria-label={hud.status === "paused" ? "Resume run" : "Pause run"}
                    title="Pause / Resume (P)"
                    className={cn(
                      "flex size-7 items-center justify-center rounded-lg border transition-colors cursor-pointer",
                      isDark
                        ? "border-white/12 hover:bg-white/10 text-white/80"
                        : "border-[#0F1523]/12 hover:bg-[#0F1523]/5 text-[#0F1523]/80"
                    )}
                  >
                    <HugeiconsIcon
                      icon={hud.status === "paused" ? PlayIcon : PauseIcon}
                      className="size-3.5"
                      strokeWidth={2}
                    />
                  </button>
                )}
              </div>
            </div>

            {/* Row 2: Crisp Progress Runway Bar + Live Tabular % */}
            <div className="mt-2 flex items-center gap-2.5">
              {!isEndless ? (
                <div
                  className={cn(
                    "relative h-2.5 flex-1 overflow-hidden rounded-full border",
                    isDark
                      ? "bg-white/8 border-white/10"
                      : "bg-[#0F1523]/8 border-[#0F1523]/8"
                  )}
                >
                  {/* Best % Ghost Needle */}
                  {hud.bestPct > 2 && hud.bestPct < 100 && (
                    <div
                      className={cn(
                        "absolute top-0 bottom-0 w-0.5 z-10",
                        isDark ? "bg-white/80" : "bg-[#0F1523]/65"
                      )}
                      style={{ left: `${hud.bestPct}%` }}
                      title={`Best Normal Run: ${hud.bestPct}%`}
                    />
                  )}

                  {/* Active Fill */}
                  <div
                    className={cn(
                      "relative h-full rounded-full transition-[width] duration-75",
                      hud.practiceMode
                        ? "bg-gradient-to-r from-emerald-500 to-[#2DD4BF]"
                        : "bg-gradient-to-r from-[#17ACBA] via-[#22D3EE] to-[#38BDF8]"
                    )}
                    style={{ width: `${hud.progressPct}%` }}
                  >
                    <span className="absolute right-0 top-1/2 -translate-y-1/2 size-2 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]" />
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex items-center justify-between font-mono text-[10px] opacity-75">
                  <span>ENDLESS TELEMETRY STREAM</span>
                  <span>SECTOR DISTANCE</span>
                </div>
              )}

              <div className="flex items-baseline gap-1.5 font-mono shrink-0">
                <span className="text-xs sm:text-sm font-extrabold tabular-nums text-[#17ACBA]">
                  {isEndless ? `${hud.progressPct}m` : `${hud.progressPct}%`}
                </span>
                <span className={cn("hidden sm:inline text-[9px] tabular-nums", mutedText)}>
                  / BEST {isEndless ? `${hud.bestPct}m` : `${hud.bestPct}%`}
                </span>
              </div>
            </div>

            {/* Row 3 (Practice Only): Explicit Checkpoint Stack Add & Remove/Rewind Controls */}
            {hud.practiceMode && (
              <div className="mt-2 pt-2 border-t border-current/10 flex flex-wrap items-center justify-between gap-2 font-mono">
                <div className="flex items-center gap-1.5 text-[10px]">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 font-semibold uppercase tracking-wider",
                      isDark ? "text-emerald-300" : "text-emerald-700"
                    )}
                  >
                    <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Checkpoints: {hud.checkpointCount}
                  </span>
                  <span className={cn("hidden sm:inline", mutedText)}>
                    · Pop stuck checkpoints with Undo
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={hud.status !== "playing"}
                    onClick={onPlaceCheckpoint}
                    title="Drop Checkpoint at current position (Key: Z)"
                    className={cn(
                      "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed",
                      isDark
                        ? "border-emerald-400/45 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                        : "border-emerald-600/35 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                    )}
                  >
                    <HugeiconsIcon icon={PlusSignIcon} className="size-3" strokeWidth={2.4} />
                    <span>Add CP</span>
                    <span className="opacity-65 hidden sm:inline">(Z)</span>
                  </button>

                  <button
                    type="button"
                    disabled={hud.checkpointCount === 0}
                    onClick={onRemoveCheckpoint}
                    title="Remove latest checkpoint & rewind to previous one (Key: X / Backspace)"
                    className={cn(
                      "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed",
                      isDark
                        ? "border-rose-400/45 bg-rose-500/15 text-rose-300 hover:bg-rose-500/25"
                        : "border-rose-500/35 bg-rose-50 text-rose-700 hover:bg-rose-100"
                    )}
                  >
                    <HugeiconsIcon icon={UndoIcon} className="size-3" strokeWidth={2.4} />
                    <span>Undo CP</span>
                    <span className="opacity-65 hidden sm:inline">(X)</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Floating Event / Biome Banner below HUD Card */}
          <AnimatePresence>
            {hud.banner && (
              <motion.div
                key={hud.banner}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={cn(
                  "rounded-full border px-3 py-0.5 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase backdrop-blur-md shadow-xs",
                  isDark
                    ? "border-[#17ACBA]/45 bg-[#0F1523]/90 text-[#22D3EE]"
                    : "border-[#17ACBA]/40 bg-white/95 text-[#0F1523]"
                )}
              >
                {hud.banner}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* ── Subtle Mobile Portrait Hint (Only when ready & portrait narrow) ── */}
      {hud.status === "ready" && !dismissRotateHint && (
        <div className="pointer-events-none fixed top-[60px] inset-x-0 z-10 flex justify-center px-4 sm:hidden">
          <button
            type="button"
            onClick={() => setDismissRotateHint(true)}
            className={cn(
              "pointer-events-auto inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] tracking-wider backdrop-blur-md",
              isDark
                ? "border-white/12 bg-[#0F1523]/80 text-white/75"
                : "border-[#0F1523]/12 bg-white/90 text-[#0F1523]/80"
            )}
          >
            <HugeiconsIcon icon={SmartPhone01Icon} className="size-3.5 text-[#17ACBA]" strokeWidth={2} />
            <span>Rotate landscape for wider view · Tap anywhere to jump</span>
          </button>
        </div>
      )}

      {/* ── Compact Bottom Telemetry & Stage Access Bar ── */}
      <div className="pointer-events-none fixed bottom-0 inset-x-0 z-20 flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div
          onPointerDown={stopCanvasPointer}
          className={cn(
            "pointer-events-auto w-full max-w-[560px] flex items-center justify-between gap-2 sm:gap-3 rounded-2xl border px-3.5 sm:px-4 py-2 shadow-lg backdrop-blur-xl",
            isDark
              ? "border-white/12 bg-[#111827]/90 text-[#F4F7FA]"
              : "border-[#0F1523]/12 bg-white/94 text-[#0F1523]"
          )}
        >
          <div className="flex items-center gap-3.5 sm:gap-5 font-mono">
            <div>
              <div className={cn("text-[9px] uppercase tracking-widest", mutedText)}>
                Score
              </div>
              <div className="text-xs sm:text-sm font-bold leading-tight tabular-nums">
                {hud.score}
              </div>
            </div>
            <div>
              <div className={cn("text-[9px] uppercase tracking-widest", mutedText)}>
                Time
              </div>
              <div className="text-xs sm:text-sm font-bold leading-tight text-[#17ACBA] tabular-nums">
                {hud.elapsedSeconds}s
              </div>
            </div>
            <div>
              <div className={cn("text-[9px] uppercase tracking-widest", mutedText)}>
                Stars
              </div>
              <div className="text-xs sm:text-sm font-bold leading-tight tabular-nums">
                {hud.totalStars}★
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {hud.practiceMode && hud.status !== "ready" && (
              <>
                <button
                  type="button"
                  disabled={hud.status !== "playing"}
                  onClick={onPlaceCheckpoint}
                  className={cn(
                    "sm:hidden rounded-xl border px-2 py-1.5 font-mono text-[10px] font-bold uppercase cursor-pointer disabled:opacity-40",
                    isDark
                      ? "border-emerald-400/45 bg-emerald-500/15 text-emerald-300"
                      : "border-emerald-600/35 bg-emerald-50 text-emerald-700"
                  )}
                  title="Add Checkpoint (Z)"
                >
                  +CP
                </button>
                <button
                  type="button"
                  disabled={hud.checkpointCount === 0}
                  onClick={onRemoveCheckpoint}
                  className={cn(
                    "sm:hidden rounded-xl border px-2 py-1.5 font-mono text-[10px] font-bold uppercase cursor-pointer disabled:opacity-40",
                    isDark
                      ? "border-rose-400/45 bg-rose-500/15 text-rose-300"
                      : "border-rose-500/35 bg-rose-50 text-rose-700"
                  )}
                  title="Remove Previous Checkpoint (X)"
                >
                  -CP
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onOpenStageSelect}
              className={cn(
                "rounded-xl border px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors cursor-pointer",
                isDark
                  ? "border-white/12 text-white/80 hover:bg-white/10"
                  : "border-[#0F1523]/12 text-[#0F1523]/80 hover:bg-[#0F1523]/5"
              )}
            >
              Stages
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Dash Settings"
              title="Audio & Visual Settings"
              className={cn(
                "flex size-8 items-center justify-center rounded-xl border transition-colors cursor-pointer",
                isDark
                  ? "border-white/12 hover:bg-white/10"
                  : "border-[#0F1523]/12 hover:bg-[#0F1523]/5"
              )}
            >
              <HugeiconsIcon icon={Settings02Icon} className="size-3.5" strokeWidth={1.9} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
