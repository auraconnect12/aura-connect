"use client";

import { motion, AnimatePresence } from "framer-motion";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  PlayIcon,
  RefreshIcon,
  Settings02Icon,
  UndoIcon,
} from "@hugeicons/core-free-icons";
import { Button } from "@workspace/ui/components/button";
import { Kbd } from "@workspace/ui/components/kbd";
import { Switch } from "@workspace/ui/components/switch";
import { cn } from "@/lib/utils";
import type { StudioTheme } from "../../../engine/canvas-utils";
import type { DashHudSnapshot } from "../dash-engine";

interface DashPauseMenuProps {
  hud: DashHudSnapshot;
  theme: StudioTheme;
  onResume: () => void;
  onRestart: () => void;
  onTogglePractice: () => void;
  onRemoveCheckpoint: () => void;
  onOpenSettings: () => void;
  onOpenStageSelect: () => void;
}

export function DashPauseMenu({
  hud,
  theme,
  onResume,
  onRestart,
  onTogglePractice,
  onRemoveCheckpoint,
  onOpenSettings,
  onOpenStageSelect,
}: DashPauseMenuProps) {
  const isDark = theme === "obsidian";
  const isEndless = hud.stageId === "endless";

  return (
    <AnimatePresence>
      {hud.status === "paused" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-20 flex items-center justify-center bg-black/30 backdrop-blur-xs p-4"
        >
          <div
            className={cn(
              isDark && "dark",
              "w-full max-w-xs rounded-2xl border p-5 sm:p-6 shadow-2xl border-border bg-popover/95 text-popover-foreground backdrop-blur-xl flex flex-col gap-4"
            )}
          >
            <div className="text-center flex flex-col gap-1">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">
                {hud.stageCode} {hud.stageName} · Paused
              </span>
              <h2 className="font-heading text-xl font-bold">
                {isEndless
                  ? `${hud.progressPct}m Reached`
                  : `${hud.progressPct}% Complete`}
              </h2>
            </div>

            <div className="flex flex-col gap-2">
              <Button
                type="button"
                onClick={onResume}
                className="w-full h-10 rounded-xl font-semibold gap-2"
              >
                <HugeiconsIcon icon={PlayIcon} data-icon="inline-start" strokeWidth={2} />
                <span>Resume Run</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={onRestart}
                className="w-full h-9 rounded-xl font-mono text-xs text-foreground gap-2"
              >
                <HugeiconsIcon icon={RefreshIcon} data-icon="inline-start" strokeWidth={2} />
                <span>Restart Run</span>
              </Button>

              <div className="flex items-center justify-between rounded-xl border border-border bg-muted/60 px-3 py-2">
                <div className="flex flex-col">
                  <span className="font-mono text-xs font-medium">Practice Mode</span>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    Z add CP · X remove stuck CP
                  </span>
                </div>
                <Switch
                  checked={hud.practiceMode}
                  onCheckedChange={() => onTogglePractice()}
                  aria-label="Toggle Practice Mode"
                  className="data-unchecked:bg-slate-300 dark:data-unchecked:bg-white/20"
                />
              </div>

              {hud.practiceMode && hud.checkpointCount > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={onRemoveCheckpoint}
                  className="w-full h-9 rounded-xl font-mono text-xs text-rose-700 dark:text-rose-300 border-rose-500/35 hover:bg-rose-500/10 gap-2"
                >
                  <HugeiconsIcon icon={UndoIcon} data-icon="inline-start" strokeWidth={2} />
                  <span>Undo Last Checkpoint ({hud.checkpointCount})</span>
                </Button>
              )}

              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onOpenSettings}
                  className="h-9 rounded-xl font-mono text-xs text-foreground gap-1.5"
                >
                  <HugeiconsIcon icon={Settings02Icon} data-icon="inline-start" strokeWidth={1.8} />
                  <span>Settings</span>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={onOpenStageSelect}
                  className="h-9 rounded-xl font-mono text-xs text-foreground"
                >
                  Stage Select
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 pt-1 border-t border-border font-mono text-[10px] text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Kbd>Space</Kbd> Jump
              </span>
              <span className="inline-flex items-center gap-1">
                <Kbd>Z</Kbd> Add CP
              </span>
              <span className="inline-flex items-center gap-1">
                <Kbd>X</Kbd> Undo CP
              </span>
              <span className="inline-flex items-center gap-1">
                <Kbd>R</Kbd> Restart
              </span>
              <span className="inline-flex items-center gap-1">
                <Kbd>P</Kbd> Pause
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
