"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  PlayIcon,
  PauseIcon,
  RefreshIcon,
  Award01Icon,
  Tick01Icon,
} from "@hugeicons/core-free-icons";
import {
  type StudioTheme,
  resizeCanvasToDpr,
} from "../../engine/canvas-utils";
import { getUtcDateKey } from "../../engine/prng";
import { soundEngine } from "../../engine/sound-engine";
import { DASH_STAGES, type DashStageId } from "./dash-levels";
import { DashEngine, type DashHudSnapshot } from "./dash-engine";
import { renderDashCanvas } from "./dash-renderer";

interface DashGameProps {
  theme: StudioTheme;
  onOpenLeaderboard: (game: "relay" | "cadence") => void;
  onScoreSubmitted?: () => void;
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
  const [nickname, setNickname] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const isDark = theme === "obsidian";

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

    rafId = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(rafId);
      soundEngine.stopDashBeat();
    };
  }, []);

  // Keyboard Controls: Space / Up Arrow / W to Jump (hold to auto-hop!), P/Esc to pause, R to restart
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement instanceof HTMLInputElement ||
        document.activeElement instanceof HTMLTextAreaElement
      ) {
        return;
      }
      const engine = engineRef.current;
      if (!engine) return;

      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
        e.preventDefault();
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
  }, []);

  const handleStageSelect = (stageId: DashStageId) => {
    soundEngine.playHoverTick(560);
    setSubmitted(false);
    setSubmitError(null);
    engineRef.current?.selectStage(stageId, false);
  };

  const handleSubmitScore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hud || submitting || submitted) return;
    const cleanName = nickname.trim();
    if (cleanName.length < 2) {
      setSubmitError("Enter at least 2 characters.");
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/play/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          game: "relay", // reuses primary leaderboard slot seamlessly
          mode: hud.stageId === "endless" ? "endless" : "daily",
          dateKey: getUtcDateKey(),
          playerName: cleanName,
          score: hud.score,
          metricPrimary: `${hud.stageName} ${hud.stageId === "endless" ? `${hud.progressPct}m` : `${hud.progressPct}%`}`,
          metricSecondary: `Att ${hud.attempt}`,
          durationSec: Math.max(2, hud.elapsedSeconds),
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setSubmitError(data.error || "Could not save score.");
      } else {
        setSubmitted(true);
        soundEngine.playDashCollect();
        onScoreSubmitted?.();
      }
    } catch {
      setSubmitError("Network error while saving score.");
    } finally {
      setSubmitting(false);
    }
  };

  const cardSurface = isDark
    ? "bg-[#0F1523]/94 border-white/14 text-[#F4F7FA]"
    : "bg-white/95 border-[#0F1523]/12 text-[#0F1523]";
  const mutedText = isDark ? "text-white/60" : "text-[#0F1523]/60";

  const isEndless = hud?.stageId === "endless";

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* Full-Viewport Retina Canvas */}
      <canvas
        ref={canvasRef}
        onPointerDown={(e) => {
          e.preventDefault();
          engineRef.current?.pressJump();
        }}
        onPointerUp={() => engineRef.current?.releaseJump()}
        onPointerCancel={() => engineRef.current?.releaseJump()}
        onPointerLeave={() => engineRef.current?.releaseJump()}
        className="block h-full w-full touch-none cursor-pointer"
        aria-label="AURA DASH geometric rhythm runner"
      />

      {/* ── Live Progress Bar & Sector Banner during gameplay ── */}
      {hud && hud.status !== "ready" && (
        <div className="pointer-events-none fixed left-1/2 top-[70px] sm:top-[74px] z-20 -translate-x-1/2 w-full max-w-[380px] px-4 flex flex-col items-center gap-1.5">
          <div className="w-full">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] mb-1">
              <span className={isDark ? "text-white/75" : "text-[#0F1523]/75"}>
                {hud.stageName} · ATT {String(hud.attempt).padStart(2, "0")}
              </span>
              <span className="font-bold text-[#17ACBA]">
                {isEndless ? `${hud.progressPct}m` : `${hud.progressPct}%`}
              </span>
            </div>
            {!isEndless && (
              <div
                className={`h-1.5 w-full overflow-hidden rounded-full ${
                  isDark ? "bg-white/12" : "bg-[#0F1523]/12"
                }`}
              >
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
                className={`rounded-full border px-3 py-0.5 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase backdrop-blur-md ${
                  isDark
                    ? "border-[#17ACBA]/40 bg-[#0F1523]/85 text-[#17ACBA]"
                    : "border-[#17ACBA]/40 bg-white/90 text-[#0F1523]"
                }`}
              >
                {hud.banner}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* ── Start & 6-Level Difficulty Selector Card (Ready State) ── */}
      <AnimatePresence>
        {hud?.status === "ready" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-20 flex items-center justify-center p-3 sm:p-4 pointer-events-none"
          >
            <div
              className={`pointer-events-auto w-full max-w-[580px] max-h-[80dvh] overflow-y-auto rounded-2xl border p-5 sm:p-6 shadow-2xl backdrop-blur-xl ${cardSurface}`}
            >
              <div className="flex items-center justify-between gap-3 mb-2.5">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#17ACBA]">
                  Signature Runner · 01
                </span>
                <span className={`font-mono text-[11px] ${mutedText}`}>
                  BEST {isEndless ? `${hud.bestPct}m` : `${hud.bestPct}%`}
                </span>
              </div>

              <div className="flex items-center gap-3 mb-1.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#17ACBA]/55 bg-[#0F1523] p-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/aura-dash-icon.svg"
                    alt="Aura Dash Cube"
                    className="h-full w-full object-contain scale-125"
                  />
                </div>
                <h1 className="font-heading text-2xl sm:text-[1.75rem] font-bold tracking-[-0.01em]">
                  AURA DASH
                </h1>
              </div>
              <p className={`text-xs sm:text-sm leading-relaxed mb-4 ${mutedText}`}>
                Tap, click, or hold <strong className={isDark ? "text-white" : "text-[#0F1523]"}>Spacebar</strong> to leap past spikes &amp; sawblades, pilot Aero Rockets, and master mid-air gravity flips.
              </p>

              {/* 6-Level Difficulty Selector Grid (Easy -> Insane -> Non-Repeating Endless) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-5">
                {DASH_STAGES.map((st) => {
                  const active = hud.stageId === st.id;
                  const diffBadgeColor =
                    st.difficulty === "Insane"
                      ? "text-rose-400"
                      : st.difficulty === "Harder"
                        ? "text-amber-400"
                        : st.difficulty === "Hard"
                          ? "text-sky-400"
                          : "text-[#17ACBA]";
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => handleStageSelect(st.id)}
                      className={`w-full flex items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer ${
                        active
                          ? "border-[#17ACBA] bg-[#17ACBA]/12"
                          : isDark
                            ? "border-white/10 bg-white/[0.03] hover:border-white/25"
                            : "border-[#0F1523]/10 bg-[#F7F8FA] hover:border-[#0F1523]/25"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-[11px] font-bold ${
                            active
                              ? "bg-[#17ACBA] text-white"
                              : isDark
                                ? "bg-white/10 text-white/75"
                                : "bg-[#0F1523]/8 text-[#0F1523]/75"
                          }`}
                        >
                          {st.code}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-heading text-xs sm:text-sm font-bold tracking-wide">
                              {st.name}
                            </span>
                            <span
                              className={`font-mono text-[9px] font-semibold uppercase tracking-wider ${
                                active ? diffBadgeColor : mutedText
                              }`}
                            >
                              {st.difficulty}
                            </span>
                          </div>
                          <div className={`text-[10px] truncate ${mutedText}`}>
                            {st.subtitle}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => engineRef.current?.start()}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#17ACBA] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#149DA9] cursor-pointer"
                >
                  <HugeiconsIcon icon={PlayIcon} className="size-4" strokeWidth={2} />
                  <span>Start Run (Space)</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLeaderboard("relay")}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3.5 py-3 font-mono text-xs font-medium transition-colors cursor-pointer ${
                    isDark
                      ? "border-white/15 hover:bg-white/10"
                      : "border-[#0F1523]/15 hover:bg-[#0F1523]/5"
                  }`}
                  title="View Global Leaderboard"
                >
                  <HugeiconsIcon icon={Award01Icon} className="size-4" strokeWidth={1.8} />
                  <span className="hidden sm:inline">Ranks</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Pause Overlay ── */}
      <AnimatePresence>
        {hud?.status === "paused" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-20 flex items-center justify-center bg-black/25 backdrop-blur-xs p-4"
          >
            <div
              className={`w-full max-w-xs rounded-2xl border p-6 text-center shadow-xl ${cardSurface}`}
            >
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#17ACBA] block mb-1.5">
                {hud.stageName} Paused
              </span>
              <h2 className="font-heading text-xl font-bold mb-5">
                {isEndless ? `${hud.progressPct}m Reached` : `${hud.progressPct}% Complete`}
              </h2>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => engineRef.current?.togglePause()}
                  className="w-full rounded-xl bg-[#17ACBA] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#149DA9] cursor-pointer"
                >
                  Resume Run
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => engineRef.current?.resetRun(true)}
                    className={`flex-1 rounded-xl border px-3 py-2 text-xs font-mono font-medium cursor-pointer ${
                      isDark
                        ? "border-white/15 hover:bg-white/10"
                        : "border-[#0F1523]/15 hover:bg-[#0F1523]/5"
                    }`}
                  >
                    Restart
                  </button>
                  <button
                    type="button"
                    onClick={() => engineRef.current?.resetRun(false)}
                    className={`flex-1 rounded-xl border px-3 py-2 text-xs font-mono font-medium cursor-pointer ${
                      isDark
                        ? "border-white/15 hover:bg-white/10"
                        : "border-[#0F1523]/15 hover:bg-[#0F1523]/5"
                    }`}
                  >
                    Stages
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Victory Overlay (100% Stage Cleared!) ── */}
      <AnimatePresence>
        {hud?.status === "victory" && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 flex items-center justify-center bg-black/30 backdrop-blur-xs p-4"
          >
            <div
              className={`w-full max-w-[420px] rounded-2xl border p-6 sm:p-7 shadow-2xl ${cardSurface}`}
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#17ACBA] block mb-1">
                    Stage Cleared · 100%
                  </span>
                  <h2 className="font-heading text-2xl font-bold">
                    {hud.stageName} Complete
                  </h2>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#17ACBA]/40 bg-[#17ACBA]/15 text-[#17ACBA]">
                  <HugeiconsIcon icon={Tick01Icon} className="size-5" strokeWidth={2.5} />
                </div>
              </div>

              <div
                className={`grid grid-cols-3 gap-2.5 rounded-xl border p-3.5 mb-5 font-mono ${
                  isDark
                    ? "border-white/10 bg-white/[0.03]"
                    : "border-[#0F1523]/10 bg-[#F7F8FA]"
                }`}
              >
                <div>
                  <div className={`text-[10px] uppercase ${mutedText}`}>Score</div>
                  <div className="text-lg font-bold text-[#17ACBA]">{hud.score}</div>
                </div>
                <div>
                  <div className={`text-[10px] uppercase ${mutedText}`}>Progress</div>
                  <div className="text-lg font-bold">100%</div>
                </div>
                <div>
                  <div className={`text-[10px] uppercase ${mutedText}`}>Attempts</div>
                  <div className="text-lg font-bold">{hud.attempt}</div>
                </div>
              </div>

              {!submitted ? (
                <form onSubmit={handleSubmitScore} className="mb-5">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={16}
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      placeholder="Your name for Aura Leaderboard..."
                      className={`flex-1 rounded-xl border px-3.5 py-2 text-xs font-mono outline-none ${
                        isDark
                          ? "border-white/15 bg-black/30 text-white placeholder:text-white/35 focus:border-[#17ACBA]"
                          : "border-[#0F1523]/15 bg-white text-[#0F1523] placeholder:text-[#0F1523]/40 focus:border-[#17ACBA]"
                      }`}
                    />
                    <button
                      type="submit"
                      disabled={submitting}
                      className={`rounded-xl px-3.5 py-2 font-mono text-xs font-semibold cursor-pointer ${
                        isDark ? "bg-white text-[#0F1523]" : "bg-[#0F1523] text-white"
                      }`}
                    >
                      {submitting ? "..." : "Log"}
                    </button>
                  </div>
                  {submitError && (
                    <p className="mt-1.5 font-mono text-[11px] text-rose-500">
                      {submitError}
                    </p>
                  )}
                </form>
              ) : (
                <div className="mb-5 flex items-center justify-between rounded-xl border border-[#17ACBA]/35 bg-[#17ACBA]/10 px-3.5 py-2 font-mono text-xs text-[#17ACBA]">
                  <span>Score logged on Aura Leaderboard!</span>
                  <button
                    type="button"
                    onClick={() => onOpenLeaderboard("relay")}
                    className="underline cursor-pointer"
                  >
                    View
                  </button>
                </div>
              )}

              <div className="flex gap-2.5">
                {(() => {
                  const idx = DASH_STAGES.findIndex((s) => s.id === hud.stageId);
                  const nextStage =
                    idx >= 0 && idx < DASH_STAGES.length - 1
                      ? DASH_STAGES[idx + 1]!
                      : DASH_STAGES[DASH_STAGES.length - 1]!;
                  return (
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        engineRef.current?.selectStage(nextStage.id, true);
                      }}
                      className="flex-1 rounded-xl bg-[#17ACBA] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#149DA9] cursor-pointer"
                    >
                      Next: {nextStage.name} →
                    </button>
                  );
                })()}
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    engineRef.current?.resetRun(false);
                  }}
                  className={`rounded-xl border px-4 py-2.5 font-mono text-xs font-medium cursor-pointer ${
                    isDark
                      ? "border-white/15 hover:bg-white/10"
                      : "border-[#0F1523]/15 hover:bg-[#0F1523]/5"
                  }`}
                >
                  Stages
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Whisper-Quiet Bottom Telemetry Dock ── */}
      {hud && (
        <div className="pointer-events-none fixed bottom-4 left-1/2 z-20 -translate-x-1/2 px-3 w-full max-w-[600px]">
          <div
            className={`pointer-events-auto flex items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 shadow-lg backdrop-blur-xl ${
              isDark
                ? "border-white/12 bg-[#111827]/90 text-[#F4F7FA]"
                : "border-[#0F1523]/12 bg-white/92 text-[#0F1523]"
            }`}
          >
            <div className="flex items-center gap-4 sm:gap-6 font-mono">
              <div>
                <div className={`text-[9px] uppercase tracking-widest ${mutedText}`}>
                  Score
                </div>
                <div className="text-sm sm:text-base font-bold leading-tight">
                  {hud.score}
                </div>
              </div>
              <div>
                <div className={`text-[9px] uppercase tracking-widest ${mutedText}`}>
                  Attempt
                </div>
                <div className="text-sm sm:text-base font-bold leading-tight text-[#17ACBA]">
                  {String(hud.attempt).padStart(2, "0")}
                </div>
              </div>
              <div>
                <div className={`text-[9px] uppercase tracking-widest ${mutedText}`}>
                  Best
                </div>
                <div className="text-sm sm:text-base font-bold leading-tight">
                  {isEndless ? `${hud.bestPct}m` : `${hud.bestPct}%`}
                </div>
              </div>
              <div className="hidden sm:block">
                <div className={`text-[9px] uppercase tracking-widest ${mutedText}`}>
                  Speed
                </div>
                <div className="text-sm sm:text-base font-bold leading-tight">
                  {hud.speedMultiplier}×
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => engineRef.current?.resetRun(false)}
                className={`rounded-xl border px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                  isDark
                    ? "border-white/12 text-white/75 hover:bg-white/10"
                    : "border-[#0F1523]/12 text-[#0F1523]/75 hover:bg-[#0F1523]/5"
                }`}
              >
                Stages
              </button>

              {hud.status === "playing" || hud.status === "paused" ? (
                <button
                  type="button"
                  onClick={() => engineRef.current?.togglePause()}
                  aria-label={hud.status === "paused" ? "Resume run" : "Pause run"}
                  className={`flex h-8 w-8 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                    isDark
                      ? "border-white/12 hover:bg-white/10"
                      : "border-[#0F1523]/12 hover:bg-[#0F1523]/5"
                  }`}
                >
                  <HugeiconsIcon
                    icon={hud.status === "paused" ? PlayIcon : PauseIcon}
                    className="size-3.5"
                    strokeWidth={2}
                  />
                </button>
              ) : null}

              <button
                type="button"
                onClick={() => engineRef.current?.resetRun(true)}
                aria-label="Restart run"
                className={`flex h-8 w-8 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                  isDark
                    ? "border-white/12 hover:bg-white/10"
                    : "border-[#0F1523]/12 hover:bg-[#0F1523]/5"
                }`}
              >
                <HugeiconsIcon icon={RefreshIcon} className="size-3.5" strokeWidth={2} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
