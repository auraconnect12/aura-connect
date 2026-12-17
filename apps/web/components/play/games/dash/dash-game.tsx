"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon,
  Award01Icon,
  LockIcon,
  PlayIcon,
  Settings02Icon,
  StarIcon,
} from "@hugeicons/core-free-icons";
import { Badge } from "@workspace/ui/components/badge";
import { Button } from "@workspace/ui/components/button";
import { cn } from "@/lib/utils";
import {
  type StudioTheme,
  resizeCanvasToDpr,
} from "../../engine/canvas-utils";
import {
  computeDashEndlessScore,
  computeDashStageScore,
  type PlayLeaderboardGame,
  type PlayLeaderboardMode,
} from "@/lib/play-score-validation";
import { getUtcDateKey } from "../../engine/prng";
import { soundEngine } from "../../engine/sound-engine";
import { DASH_STAGES, type DashStageId } from "./dash-levels";
import { DashEngine, type DashHudSnapshot } from "./dash-engine";
import { renderDashCanvas } from "./dash-renderer";
import { isStageUnlocked, type DashSettingsData } from "./save/save-data";
import { DashHud } from "./ui/hud";
import { LevelSelectDialog } from "./ui/level-select-dialog";
import { DashPauseMenu } from "./ui/pause-menu";
import { DashSettingsPanel } from "./ui/settings-panel";
import { DashVictoryCard } from "./ui/victory-card";

interface DashGameProps {
  theme: StudioTheme;
  onOpenLeaderboard: (game: PlayLeaderboardGame, mode?: PlayLeaderboardMode) => void;
  onScoreSubmitted?: () => void;
}

function formatClock(sec?: number): string {
  if (!sec || sec <= 0) return "∞";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function DashGame({
  theme,
  onOpenLeaderboard,
  onScoreSubmitted,
}: DashGameProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const engineRef = React.useRef<DashEngine | null>(null);
  const themeRef = React.useRef<StudioTheme>(theme);
  themeRef.current = theme;

  const [hud, setHud] = React.useState<DashHudSnapshot | null>(null);
  const [stageDialogOpen, setStageDialogOpen] = React.useState(false);
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [debugOverlay, setDebugOverlay] = React.useState(false);

  const [nickname, setNickname] = React.useState("");

  React.useEffect(() => {
    try {
      const savedName = window.localStorage.getItem("aura_dash_player_name");
      if (savedName) setNickname(savedName);
    } catch {
      // ignore storage errors
    }
  }, []);
  const [submitting, setSubmitting] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const stageDialogRef = React.useRef(stageDialogOpen);
  stageDialogRef.current = stageDialogOpen;
  const settingsOpenRef = React.useRef(settingsOpen);
  settingsOpenRef.current = settingsOpen;

  const isDark = theme === "obsidian";

  const allowDebug = React.useMemo(() => {
    if (process.env.NODE_ENV !== "production") return true;
    if (typeof window !== "undefined" && window.location.search.includes("debug=1")) {
      return true;
    }
    return false;
  }, []);

  React.useEffect(() => {
    const engine = new DashEngine((snapshot) => {
      setHud(snapshot);
    });
    engineRef.current = engine;
    setHud(engine.getHudSnapshot());

    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      engine.update(dt);

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const { width, height } = resizeCanvasToDpr(canvas, ctx);
          renderDashCanvas(ctx, engine, width, height, themeRef.current, now / 1000);
        }
      }
      rafId = window.requestAnimationFrame(loop);
    };

    const handleVisibilityChange = () => {
      if (document.hidden && engine.status === "playing") {
        engine.togglePause();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    rafId = window.requestAnimationFrame(loop);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.cancelAnimationFrame(rafId);
      soundEngine.stopDashSong();
    };
  }, []);

  // Keyboard Controls: Space / Up Arrow / W to Jump, P/Esc to pause, R to restart, Z Add CP, X/Backspace Undo CP, H Debug
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement instanceof HTMLInputElement ||
        document.activeElement instanceof HTMLTextAreaElement
      ) {
        return;
      }
      // Let open modals (LevelSelectDialog / DashSettingsPanel) handle their own keyboard interactions
      if (stageDialogRef.current || settingsOpenRef.current) {
        return;
      }

      const engine = engineRef.current;
      if (!engine) return;

      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
        e.preventDefault();
        if (engine.status === "ready") {
          const reqStars = engine.stage.requiredStars ?? 0;
          if (!isStageUnlocked(engine.saveData, reqStars)) {
            engine.setPracticeMode(true, false);
          }
          engine.start();
          return;
        }
        if (!e.repeat) {
          engine.pressJump();
        }
      } else if (e.key === "p" || e.key === "P" || e.key === "Escape") {
        if (engine.status === "playing" || engine.status === "paused") {
          engine.togglePause();
        }
      } else if (e.key === "r" || e.key === "R") {
        setSubmitted(false);
        setSubmitError(null);
        engine.resetRun(true);
      } else if (e.key === "z" || e.key === "Z") {
        if (!e.repeat && engine.practiceMode && engine.status === "playing") {
          engine.placeCheckpoint(true);
        }
      } else if (e.key === "x" || e.key === "X" || e.key === "Backspace") {
        if (e.key === "Backspace") e.preventDefault();
        if (
          !e.repeat &&
          engine.practiceMode &&
          (engine.status === "playing" || engine.status === "crashed" || engine.status === "paused")
        ) {
          engine.removeLastCheckpoint();
        }
      } else if (e.key === "h" || e.key === "H") {
        if (allowDebug) {
          engine.debugOverlay = !engine.debugOverlay;
          setDebugOverlay(engine.debugOverlay);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
        engineRef.current?.releaseJump();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [allowDebug]);

  const handleStageSelect = React.useCallback((stageId: DashStageId) => {
    setSubmitted(false);
    setSubmitError(null);
    engineRef.current?.selectStage(stageId, false);
  }, []);

  const handleStartStage = React.useCallback(
    (stageId: DashStageId, practiceMode: boolean) => {
      const engine = engineRef.current;
      if (!engine) return;
      setSubmitted(false);
      setSubmitError(null);
      if (engine.stage.id !== stageId) {
        engine.selectStage(stageId, false);
      }
      engine.setPracticeMode(practiceMode, false);
      engine.start();
    },
    []
  );

  const handleOpenStageDialog = React.useCallback(() => {
    const engine = engineRef.current;
    if (engine && engine.status === "playing") {
      engine.togglePause();
    }
    soundEngine.playHoverTick(560);
    setStageDialogOpen(true);
  }, []);

  const handleUpdateSettings = React.useCallback(
    (partial: Partial<DashSettingsData>) => {
      engineRef.current?.applySettings(partial, true);
    },
    []
  );

  const handleSubmitScore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hud || submitting || submitted) return;
    const cleanName = nickname.trim();
    if (cleanName.length < 2) {
      setSubmitError("Enter at least 2 characters.");
      return;
    }

    const activeMode: PlayLeaderboardMode =
      hud.stageId === "endless"
        ? "endless"
        : hud.stageId === "daily"
          ? "daily"
          : "stage";
    const coinsCount = hud.runCoins.filter(Boolean).length;
    const computedScore =
      activeMode === "endless"
        ? computeDashEndlessScore({
            distanceTiles: hud.progressPct,
            coinsCount,
          })
        : computeDashStageScore({
            coinsCount,
            stars: hud.stars,
            attempts: hud.attempt,
          });
    const metricPrimary =
      activeMode === "endless"
        ? `ENDLESS ${hud.progressPct}m`
        : `${hud.stageCode} ${hud.stageName} · ${hud.elapsedSeconds.toFixed(1)}s`;
    const metricSecondary =
      activeMode === "endless"
        ? `Coins ${coinsCount} · ${hud.speedMultiplier.toFixed(2)}×`
        : `${hud.stars}★ · ${coinsCount}/3 Coins · Att ${hud.attempt}`;

    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/play/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          game: "dash",
          mode: activeMode,
          dateKey: getUtcDateKey(),
          playerName: cleanName,
          score: computedScore,
          metricPrimary,
          metricSecondary,
          durationSec: Math.max(2, hud.elapsedSeconds),
        }),
      });
      const data = (await res.json()) as { error?: string; id?: string };
      if (!res.ok) {
        setSubmitError(data.error || "Could not save score.");
      } else {
        setSubmitted(true);
        try {
          window.localStorage.setItem("aura_dash_player_name", cleanName);
          if (data.id) {
            window.localStorage.setItem(
              `aura_dash_last_id_${activeMode}`,
              data.id
            );
          }
        } catch {
          // ignore storage errors
        }
        soundEngine.playDashCollect();
        onScoreSubmitted?.();
      }
    } catch {
      setSubmitError("Network error while saving score.");
    } finally {
      setSubmitting(false);
    }
  };

  const engine = engineRef.current;
  const activeStage =
    DASH_STAGES.find((s) => s.id === (hud?.stageId ?? "dawn")) ?? DASH_STAGES[0]!;
  const isEndless = activeStage.id === "endless";
  const saveData = engine?.saveData;
  const activeUnlocked = saveData
    ? isStageUnlocked(saveData, activeStage.requiredStars ?? 0)
    : true;

  return (
    <div
      className={cn(
        isDark && "dark",
        "relative h-full w-full overflow-hidden select-none"
      )}
    >
      {/* Full-Viewport Retina Canvas (touch-action none + context-menu disabled) */}
      <canvas
        ref={canvasRef}
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          if (stageDialogOpen || settingsOpen) return;
          e.preventDefault();
          const eng = engineRef.current;
          if (!eng) return;
          if (eng.status === "ready") {
            const reqStars = eng.stage.requiredStars ?? 0;
            if (!isStageUnlocked(eng.saveData, reqStars)) {
              eng.setPracticeMode(true, false);
            }
            eng.start();
            return;
          }
          eng.pressJump();
        }}
        onPointerUp={() => engineRef.current?.releaseJump()}
        onPointerCancel={() => engineRef.current?.releaseJump()}
        onPointerLeave={() => engineRef.current?.releaseJump()}
        className="block h-full w-full touch-none cursor-pointer"
        aria-label="AURA DASH geometric rhythm runner"
      />

      {/* ── Live HUD & Bottom Telemetry Dock ── */}
      {hud && (
        <DashHud
          hud={hud}
          theme={theme}
          onPlaceCheckpoint={() => engineRef.current?.placeCheckpoint(true)}
          onRemoveCheckpoint={() => engineRef.current?.removeLastCheckpoint()}
          onTogglePractice={() => engineRef.current?.togglePracticeMode()}
          onOpenStageSelect={handleOpenStageDialog}
          onTogglePause={() => engineRef.current?.togglePause()}
          onRestart={() => {
            setSubmitted(false);
            setSubmitError(null);
            engineRef.current?.resetRun(true);
          }}
          onOpenSettings={() => {
            if (engineRef.current?.status === "playing") {
              engineRef.current.togglePause();
            }
            soundEngine.playHoverTick(540);
            setSettingsOpen(true);
          }}
        />
      )}

      {/* ── Active Stage Ready Card (Carousel Dialog Launcher) ── */}
      <AnimatePresence>
        {hud?.status === "ready" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-20 flex items-center justify-center p-3 sm:p-4 pointer-events-none"
          >
            <div
              className={cn(
                isDark && "dark",
                "pointer-events-auto w-full max-w-[500px] max-h-[82dvh] overflow-y-auto rounded-2xl border border-border bg-popover/94 text-popover-foreground p-5 sm:p-6 shadow-2xl backdrop-blur-xl flex flex-col gap-4"
              )}
            >
              {/* Brand & Total Stars Row */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/50 bg-[#0F1523] p-1">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/aura-dash-icon.svg"
                      alt="Aura Dash Cube"
                      className="size-full object-contain scale-125"
                    />
                  </div>
                  <div>
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-primary block">
                      Signature Runner · {activeStage.code}
                    </span>
                    <h1 className="font-heading text-xl sm:text-2xl font-bold tracking-tight leading-tight">
                      AURA DASH
                    </h1>
                  </div>
                </div>

                <Badge variant="secondary" className="font-mono text-[11px] gap-1">
                  <HugeiconsIcon icon={StarIcon} className="text-amber-400" strokeWidth={2} />
                  <span>{hud.totalStars}★</span>
                </Badge>
              </div>

              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Tap, click, or hold <strong className="text-foreground">Spacebar</strong> to clear beat-synced obstacles, pilot Aero Rockets, and master mid-air gravity orbs.
              </p>

              {/* Selected Stage Showcase Card (opens Embla Carousel Slider Dialog) */}
              <button
                type="button"
                onClick={handleOpenStageDialog}
                className="group w-full rounded-xl border border-border bg-muted/45 hover:border-primary/60 hover:bg-muted/75 p-4 text-left transition-all cursor-pointer flex flex-col gap-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="flex size-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold text-white"
                      style={{ backgroundColor: activeStage.biome.accent }}
                    >
                      {activeStage.code}
                    </span>
                    <span className="font-heading text-base font-bold tracking-wide truncate">
                      {activeStage.name}
                    </span>
                    <Badge variant="outline" className="font-mono text-[9px] uppercase">
                      {activeStage.difficulty}
                    </Badge>
                  </div>

                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-primary font-semibold shrink-0 group-hover:translate-x-0.5 transition-transform">
                    <span>Stages ({DASH_STAGES.length})</span>
                    <HugeiconsIcon icon={ArrowRight01Icon} className="size-3.5" strokeWidth={2} />
                  </span>
                </div>

                <p className="text-xs text-muted-foreground truncate">
                  {activeStage.subtitle}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <span>{activeStage.bpm} BPM</span>
                    <span>·</span>
                    <span>{formatClock(activeStage.durationSec)}</span>
                    {!isEndless && (
                      <>
                        <span>·</span>
                        <span className="inline-flex items-center gap-0.5 text-amber-400">
                          {hud.stars}★
                        </span>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {hud.practiceBestPct > 0 && !isEndless && (
                      <span className="text-[10px] text-teal-700 dark:text-teal-400">
                        PRAC {hud.practiceBestPct}%
                      </span>
                    )}
                    <span className="font-bold text-primary">
                      BEST {isEndless ? `${hud.bestPct}m` : `${hud.bestPct}%`}
                    </span>
                  </div>
                </div>
              </button>

              {/* Launch Actions */}
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  disabled={!activeUnlocked}
                  onClick={() => handleStartStage(activeStage.id, false)}
                  className="flex-1 min-w-[140px] h-10 rounded-xl font-semibold gap-2"
                >
                  <HugeiconsIcon
                    icon={activeUnlocked ? PlayIcon : LockIcon}
                    data-icon="inline-start"
                    strokeWidth={2}
                  />
                  <span>
                    {activeUnlocked
                      ? "Play (Space)"
                      : `Requires ${activeStage.requiredStars ?? 0}★`}
                  </span>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleStartStage(activeStage.id, true)}
                  className="h-10 rounded-xl font-mono text-xs border-teal-500/45 text-teal-600 dark:text-teal-400 hover:bg-teal-500/10"
                  title="Practice Mode with auto-checkpoints (Z)"
                >
                  Practice
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() =>
                    onOpenLeaderboard(
                      "dash",
                      activeStage.id === "endless"
                        ? "endless"
                        : activeStage.id === "daily"
                          ? "daily"
                          : "stage"
                    )
                  }
                  aria-label="View Global Leaderboard"
                  title="Global Leaderboard"
                  className="h-10 w-10 rounded-xl text-foreground"
                >
                  <HugeiconsIcon icon={Award01Icon} strokeWidth={1.8} />
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => {
                    soundEngine.playHoverTick(540);
                    setSettingsOpen(true);
                  }}
                  aria-label="Dash Settings"
                  title="Settings"
                  className="h-10 w-10 rounded-xl text-foreground"
                >
                  <HugeiconsIcon icon={Settings02Icon} strokeWidth={1.8} />
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Pause Overlay ── */}
      {hud && (
        <DashPauseMenu
          hud={hud}
          theme={theme}
          onResume={() => engineRef.current?.togglePause()}
          onRestart={() => {
            setSubmitted(false);
            setSubmitError(null);
            engineRef.current?.resetRun(true);
          }}
          onTogglePractice={() => engineRef.current?.togglePracticeMode()}
          onRemoveCheckpoint={() => engineRef.current?.removeLastCheckpoint()}
          onOpenSettings={() => {
            soundEngine.playHoverTick(540);
            setSettingsOpen(true);
          }}
          onOpenStageSelect={handleOpenStageDialog}
        />
      )}

      {/* ── Victory Overlay (100% Stage Cleared) ── */}
      {hud && saveData && (
        <DashVictoryCard
          hud={hud}
          theme={theme}
          saveData={saveData}
          nickname={nickname}
          onNicknameChange={setNickname}
          submitting={submitting}
          submitted={submitted}
          submitError={submitError}
          onSubmitScore={handleSubmitScore}
          onPlayNormalFromPractice={() => {
            const eng = engineRef.current;
            if (!eng) return;
            eng.setPracticeMode(false, false);
            eng.resetRun(true);
          }}
          onReplay={() => {
            setSubmitted(false);
            setSubmitError(null);
            engineRef.current?.resetRun(true);
          }}
          onSelectNextStage={(nextId) => {
            setSubmitted(false);
            setSubmitError(null);
            engineRef.current?.selectStage(nextId, true);
          }}
          onOpenStageSelect={handleOpenStageDialog}
          onOpenLeaderboard={() =>
            onOpenLeaderboard(
              "dash",
              hud.stageId === "endless"
                ? "endless"
                : hud.stageId === "daily"
                  ? "daily"
                  : "stage"
            )
          }
        />
      )}

      {/* ── Embla Carousel Stage Select Dialog ── */}
      {hud && saveData && (
        <LevelSelectDialog
          open={stageDialogOpen}
          onOpenChange={setStageDialogOpen}
          theme={theme}
          stages={DASH_STAGES}
          selectedStageId={hud.stageId}
          saveData={saveData}
          onSelectStage={handleStageSelect}
          onStartStage={handleStartStage}
          onOpenLeaderboard={() => {
            setStageDialogOpen(false);
            onOpenLeaderboard(
              "dash",
              hud.stageId === "endless"
                ? "endless"
                : hud.stageId === "daily"
                  ? "daily"
                  : "stage"
            );
          }}
          onOpenSettings={() => {
            setStageDialogOpen(false);
            setSettingsOpen(true);
          }}
        />
      )}

      {/* ── Audio, Visual & Accessibility Settings Dialog ── */}
      {saveData && (
        <DashSettingsPanel
          open={settingsOpen}
          onOpenChange={setSettingsOpen}
          theme={theme}
          settings={engine?.settings ?? saveData.settings}
          unlocks={saveData.unlocks}
          onUpdateSettings={handleUpdateSettings}
          allowDebug={allowDebug}
          debugOverlay={debugOverlay}
          onToggleDebugOverlay={(next) => {
            if (engineRef.current) {
              engineRef.current.debugOverlay = next;
              setDebugOverlay(next);
            }
          }}
        />
      )}
    </div>
  );
}
