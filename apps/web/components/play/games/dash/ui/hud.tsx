"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  CubeIcon,
  PauseIcon,
  PlayIcon,
  RefreshIcon,
  Rocket01Icon,
  Settings02Icon,
  SmartPhone01Icon,
} from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import type { StudioTheme } from "../../../engine/canvas-utils";
import type { DashHudSnapshot } from "../dash-engine";

interface DashHudProps {
  hud: DashHudSnapshot;
  theme: StudioTheme;
  onPlaceCheckpoint: () => void;
  onOpenStageSelect: () => void;
  onTogglePause: () => void;
  onRestart: () => void;
  onOpenSettings: () => void;
}

export function DashHud({
  hud,
  theme,
  onPlaceCheckpoint,
  onOpenStageSelect,
  onTogglePause,
  onRestart,
  onOpenSettings,
}: DashHudProps) {
  const isDark = theme === "obsidian";
  const isEndless = hud.stageId === "endless";
  const mutedText = isDark ? "text-white/60" : "text-[#0F1523]/60";
  const [dismissRotateHint, setDismissRotateHint] = React.useState(false);

  return (
    <>
      {/* ── Live Top Progress Bar, Vehicle/Speed Chips & Sector Banner ── */}
      {hud.status !== "ready" && (
        <div className="pointer-events-none fixed left-1/2 top-[68px] sm:top-[74px] z-20 -translate-x-1/2 w-full max-w-[430px] px-4 flex flex-col items-center gap-1.5">
          <div className="w-full">
            <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.12em] mb-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className={cn("truncate font-semibold", isDark ? "text-white/85" : "text-[#0F1523]/85")}>
                  {hud.stageCode} {hud.stageName}
                </span>
                <span className={mutedText}>· ATT {String(hud.attempt).padStart(2, "0")}</span>
                {hud.practiceMode && (
                  <span className="rounded bg-[#2DD4BF]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#2DD4BF] shrink-0">
                    PRACTICE
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {/* Vehicle & Speed status pills */}
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[9px] font-semibold",
                    isDark ? "bg-white/10 text-white/80" : "bg-[#0F1523]/8 text-[#0F1523]/80"
                  )}
                >
                  <HugeiconsIcon
                    icon={hud.vehicleMode === "ship" ? Rocket01Icon : CubeIcon}
                    className="size-3 text-[#17ACBA]"
                    strokeWidth={2}
                  />
                  <span>
                    {hud.vehicleMode === "ship"
                      ? "ROCKET"
                      : hud.vehicleMode.toUpperCase()}
                  </span>
                  {hud.miniFlag && <span className="text-pink-400">· MINI</span>}
                  {hud.gravityInverted && <span className="text-sky-400">· INV</span>}
                </span>

                {/* Secret Coin Pips */}
                {!isEndless && (
                  <div className="hidden sm:flex items-center gap-1" aria-label="Secret Coins">
                    {[0, 1, 2].map((idx) => {
                      const active = hud.runCoins[idx] || hud.coins[idx];
                      return (
                        <span
                          key={idx}
                          className={cn(
                            "size-2 rounded-full border transition-colors",
                            hud.runCoins[idx]
                              ? "border-amber-400 bg-amber-400"
                              : active
                                ? "border-amber-400/70 bg-amber-400/35"
                                : isDark
                                  ? "border-white/25"
                                  : "border-[#0F1523]/25"
                          )}
                        />
                      );
                    })}
                  </div>
                )}

                <span className="font-bold text-[#17ACBA]">
                  {isEndless ? `${hud.progressPct}m` : `${hud.progressPct}%`}
                </span>
              </div>
            </div>

            {!isEndless && (
              <div
                className={cn(
                  "relative h-1.5 w-full overflow-hidden rounded-full",
                  isDark ? "bg-white/12" : "bg-[#0F1523]/12"
                )}
              >
                {/* Normal Best-% Marker */}
                {hud.bestPct > 2 && hud.bestPct < 100 && (
                  <div
                    className={cn(
                      "absolute top-0 bottom-0 w-0.5 z-10",
                      isDark ? "bg-white/75" : "bg-[#0F1523]/65"
                    )}
                    style={{ left: `${hud.bestPct}%` }}
                    title={`Best ${hud.bestPct}%`}
                  />
                )}
                <div
                  className="h-full rounded-full bg-[#17ACBA] transition-[width] duration-100"
                  style={{ width: `${hud.progressPct}%` }}
                />
              </div>
            )}
          </div>

          <AnimatePresence>
            {hud.banner && hud.status === "playing" && (
              <motion.div
                key={hud.banner}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={cn(
                  "rounded-full border px-3 py-0.5 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase backdrop-blur-md",
                  isDark
                    ? "border-[#17ACBA]/40 bg-[#0F1523]/85 text-[#17ACBA]"
                    : "border-[#17ACBA]/40 bg-white/90 text-[#0F1523]"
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
        <div className="pointer-events-none fixed top-[64px] inset-x-0 z-10 flex justify-center px-4 sm:hidden">
          <button
            type="button"
            onClick={() => setDismissRotateHint(true)}
            className={cn(
              "pointer-events-auto inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] tracking-wider backdrop-blur-md",
              isDark
                ? "border-white/12 bg-[#0F1523]/80 text-white/75"
                : "border-[#0F1523]/12 bg-white/85 text-[#0F1523]/75"
            )}
          >
            <HugeiconsIcon icon={SmartPhone01Icon} className="size-3.5 text-[#17ACBA]" strokeWidth={2} />
            <span>Rotate landscape for wider view · Tap anywhere to jump</span>
          </button>
        </div>
      )}

      {/* ── Whisper-Quiet Bottom Telemetry Dock ── */}
      <div className="pointer-events-none fixed bottom-0 inset-x-0 z-20 flex justify-center px-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div
          className={cn(
            "pointer-events-auto w-full max-w-[630px] flex items-center justify-between gap-2 sm:gap-3 rounded-2xl border px-3.5 sm:px-4 py-2.5 shadow-lg backdrop-blur-xl",
            isDark
              ? "border-white/12 bg-[#111827]/90 text-[#F4F7FA]"
              : "border-[#0F1523]/12 bg-white/92 text-[#0F1523]"
          )}
        >
          <div className="flex items-center gap-3.5 sm:gap-5 font-mono">
            <div>
              <div className={cn("text-[9px] uppercase tracking-widest", mutedText)}>
                Score
              </div>
              <div className="text-sm sm:text-base font-bold leading-tight">
                {hud.score}
              </div>
            </div>
            <div>
              <div className={cn("text-[9px] uppercase tracking-widest", mutedText)}>
                Attempt
              </div>
              <div className="text-sm sm:text-base font-bold leading-tight text-[#17ACBA]">
                {String(hud.attempt).padStart(2, "0")}
              </div>
            </div>
            <div>
              <div className={cn("text-[9px] uppercase tracking-widest", mutedText)}>
                Best
              </div>
              <div className="text-sm sm:text-base font-bold leading-tight">
                {isEndless ? `${hud.bestPct}m` : `${hud.bestPct}%`}
              </div>
            </div>
            <div className="hidden sm:block">
              <div className={cn("text-[9px] uppercase tracking-widest", mutedText)}>
                Speed
              </div>
              <div className="text-sm sm:text-base font-bold leading-tight">
                {hud.speedMultiplier}×
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {hud.practiceMode && hud.status === "playing" && (
              <button
                type="button"
                onClick={onPlaceCheckpoint}
                className="rounded-xl border border-[#2DD4BF]/40 bg-[#2DD4BF]/12 px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#2DD4BF] hover:bg-[#2DD4BF]/20 cursor-pointer"
                title="Place Practice Checkpoint (Z)"
              >
                + CP ({hud.checkpointCount})
              </button>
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

            {(hud.status === "playing" || hud.status === "paused") && (
              <button
                type="button"
                onClick={onTogglePause}
                aria-label={hud.status === "paused" ? "Resume run" : "Pause run"}
                className={cn(
                  "flex size-8 items-center justify-center rounded-xl border transition-colors cursor-pointer",
                  isDark
                    ? "border-white/12 hover:bg-white/10"
                    : "border-[#0F1523]/12 hover:bg-[#0F1523]/5"
                )}
              >
                <HugeiconsIcon
                  icon={hud.status === "paused" ? PlayIcon : PauseIcon}
                  className="size-3.5"
                  strokeWidth={2}
                />
              </button>
            )}

            <button
              type="button"
              onClick={onRestart}
              aria-label="Restart run"
              className={cn(
                "flex size-8 items-center justify-center rounded-xl border transition-colors cursor-pointer",
                isDark
                  ? "border-white/12 hover:bg-white/10"
                  : "border-[#0F1523]/12 hover:bg-[#0F1523]/5"
              )}
            >
              <HugeiconsIcon icon={RefreshIcon} className="size-3.5" strokeWidth={2} />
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
