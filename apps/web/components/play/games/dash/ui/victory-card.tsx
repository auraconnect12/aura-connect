"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HugeiconsIcon } from "@hugeicons/react";
import { RefreshIcon, StarIcon, Tick01Icon } from "@hugeicons/core-free-icons";
import { Badge } from "@workspace/ui/components/badge";
import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import { cn } from "@/lib/utils";
import { computeDashStageScore } from "@/lib/play-score-validation";
import type { StudioTheme } from "../../../engine/canvas-utils";
import { DASH_STAGES, type DashStageId } from "../dash-levels";
import type { DashHudSnapshot } from "../dash-engine";
import { isStageUnlocked, type DashSaveV2 } from "../save/save-data";

interface DashVictoryCardProps {
  hud: DashHudSnapshot;
  theme: StudioTheme;
  saveData: DashSaveV2;
  nickname: string;
  onNicknameChange: (value: string) => void;
  submitting: boolean;
  submitted: boolean;
  submitError: string | null;
  onSubmitScore: (e: React.FormEvent) => void;
  onPlayNormalFromPractice: () => void;
  onReplay: () => void;
  onSelectNextStage: (nextStageId: DashStageId) => void;
  onOpenStageSelect: () => void;
  onOpenLeaderboard: () => void;
}

function formatRunClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function DashVictoryCard({
  hud,
  theme,
  saveData,
  nickname,
  onNicknameChange,
  submitting,
  submitted,
  submitError,
  onSubmitScore,
  onPlayNormalFromPractice,
  onReplay,
  onSelectNextStage,
  onOpenStageSelect,
  onOpenLeaderboard,
}: DashVictoryCardProps) {
  const isDark = theme === "obsidian";
  const idx = DASH_STAGES.findIndex((s) => s.id === hud.stageId);
  const nextStage =
    idx >= 0 && idx < DASH_STAGES.length - 1
      ? DASH_STAGES[idx + 1]!
      : DASH_STAGES[DASH_STAGES.length - 1]!;
  const nextUnlocked = isStageUnlocked(saveData, nextStage.requiredStars ?? 0);
  const runCoinsCount = hud.runCoins.filter(Boolean).length;
  const displayScore = hud.practiceMode
    ? 0
    : computeDashStageScore({
        coinsCount: runCoinsCount,
        stars: hud.stars,
        attempts: hud.attempt,
      });

  return (
    <AnimatePresence>
      {hud.status === "victory" && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-30 flex items-center justify-center bg-black/35 backdrop-blur-xs p-4"
        >
          <div
            className={cn(
              isDark && "dark",
              "w-full max-w-[440px] rounded-2xl border border-border bg-popover/96 text-popover-foreground p-6 sm:p-7 shadow-2xl flex flex-col gap-5"
            )}
          >
            {/* Header + Stars + New Best Badge */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">
                    {hud.practiceMode ? "Practice Cleared · 100%" : "Stage Cleared · 100%"}
                  </span>
                  {hud.isNewBest && !hud.practiceMode && (
                    <Badge className="font-mono text-[9px] uppercase tracking-wider">
                      NEW BEST
                    </Badge>
                  )}
                </div>
                <h2 className="font-heading text-2xl font-bold">
                  {hud.stageCode} {hud.stageName} Complete
                </h2>
              </div>

              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-primary/40 bg-primary/15 text-primary">
                <HugeiconsIcon icon={Tick01Icon} className="size-5" strokeWidth={2.5} />
              </div>
            </div>

            {/* 1-3 Stars & Secret Coin Summary */}
            <div className="flex items-center justify-between rounded-xl border border-border bg-muted/40 px-4 py-2.5">
              <div className="flex items-center gap-1.5">
                {[1, 2, 3].map((starNum) => {
                  const lit = !hud.practiceMode && hud.stars >= starNum;
                  return (
                    <HugeiconsIcon
                      key={starNum}
                      icon={StarIcon}
                      className={cn(
                        "size-5 transition-transform",
                        lit ? "text-amber-400 scale-105" : "text-muted-foreground/30"
                      )}
                      strokeWidth={2}
                    />
                  );
                })}
                <span className="ml-1.5 font-mono text-xs font-semibold">
                  {hud.practiceMode ? "Practice Clear" : `${hud.stars}/3 Stars`}
                </span>
              </div>

              <div className="flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
                <span>Coins</span>
                {[0, 1, 2].map((i) => {
                  const earned = hud.coins[i] || hud.runCoins[i];
                  return (
                    <span
                      key={i}
                      className={cn(
                        "size-2.5 rounded-full border",
                        earned
                          ? "border-amber-400 bg-amber-400"
                          : "border-muted-foreground/40"
                      )}
                    />
                  );
                })}
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-3 gap-2.5 rounded-xl border border-border bg-muted/30 p-3.5 font-mono">
              <div>
                <div className="text-[10px] uppercase text-muted-foreground">Time</div>
                <div className="text-lg font-bold text-primary">
                  {formatRunClock(hud.elapsedSeconds)}
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase text-muted-foreground">Score</div>
                <div className="text-lg font-bold">{displayScore}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase text-muted-foreground">Attempts</div>
                <div className="text-lg font-bold">{hud.attempt}</div>
              </div>
            </div>

            {/* Leaderboard Form or Practice Notice */}
            {hud.practiceMode ? (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-teal-500/35 bg-teal-500/10 px-3.5 py-2.5 font-mono text-xs text-teal-700 dark:text-teal-400">
                <span>Practice clear! Clear Normal mode to log ranks &amp; stars.</span>
                <button
                  type="button"
                  onClick={onPlayNormalFromPractice}
                  className="shrink-0 underline cursor-pointer font-semibold"
                >
                  Play Normal
                </button>
              </div>
            ) : !submitted ? (
              <form onSubmit={onSubmitScore} className="flex flex-col gap-1.5">
                <div className="flex gap-2">
                  <Input
                    type="text"
                    maxLength={16}
                    value={nickname}
                    onChange={(e) => onNicknameChange(e.target.value)}
                    placeholder="Your name for Aura Leaderboard..."
                    className="flex-1 h-9 rounded-xl font-mono text-xs"
                  />
                  <Button
                    type="submit"
                    disabled={submitting}
                    variant="secondary"
                    className="h-9 px-3.5 rounded-xl font-mono text-xs font-semibold"
                  >
                    {submitting ? "..." : "Submit"}
                  </Button>
                </div>
                {submitError && (
                  <p className="font-mono text-[11px] text-rose-500">{submitError}</p>
                )}
              </form>
            ) : (
              <div className="flex items-center justify-between rounded-xl border border-primary/35 bg-primary/10 px-3.5 py-2 font-mono text-xs text-primary">
                <span>Score logged on Aura Leaderboard!</span>
                <button
                  type="button"
                  onClick={onOpenLeaderboard}
                  className="underline cursor-pointer font-semibold"
                >
                  View
                </button>
              </div>
            )}

            {/* Navigation Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                onClick={() => {
                  if (nextUnlocked) {
                    onSelectNextStage(nextStage.id);
                  } else {
                    onOpenStageSelect();
                  }
                }}
                className="flex-1 h-10 rounded-xl font-semibold"
              >
                {nextUnlocked ? `Next: ${nextStage.name} →` : "Stage Select →"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={onReplay}
                className="h-10 rounded-xl font-mono text-xs text-foreground gap-1.5"
              >
                <HugeiconsIcon icon={RefreshIcon} data-icon="inline-start" strokeWidth={2} />
                <span>Replay</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={onOpenStageSelect}
                className="h-10 rounded-xl font-mono text-xs text-foreground"
              >
                Stages
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
