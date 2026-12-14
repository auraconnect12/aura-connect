"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  RefreshIcon,
  Award01Icon,
} from "@hugeicons/core-free-icons";
import {
  type StudioTheme,
  getStudioPalette,
  resizeCanvasToDpr,
} from "../../engine/canvas-utils";
import { getUtcDateKey } from "../../engine/prng";
import { soundEngine } from "../../engine/sound-engine";

interface CadenceGameProps {
  theme: StudioTheme;
  onOpenLeaderboard: (game: "relay" | "cadence") => void;
  onScoreSubmitted?: () => void;
}

type CadenceStatus = "ready" | "playing" | "gameover";

interface CadenceSnapshot {
  status: CadenceStatus;
  score: number;
  streak: number;
  multiplier: number;
  lastDeltaMs: number | null;
  lastLabel: "PERFECT" | "CLEAN" | "MISSED" | null;
  avgDeltaMs: number;
  grade: string;
}

const BEST_CADENCE_KEY = "aura_cadence_best";

function computeCadenceGrade(streak: number, avgMs: number): string {
  if (streak >= 22 && avgMs <= 22) return "S+";
  if (streak >= 14 && avgMs <= 30) return "S";
  if (streak >= 8) return "A";
  if (streak >= 4) return "B";
  return "C";
}

export function CadenceGame({
  theme,
  onOpenLeaderboard,
  onScoreSubmitted,
}: CadenceGameProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const themeRef = React.useRef<StudioTheme>(theme);
  themeRef.current = theme;

  const stateRef = React.useRef({
    status: "ready" as CadenceStatus,
    score: 0,
    streak: 0,
    multiplier: 1,
    deltas: [] as number[],
    // Ring animation: progress goes 0 -> 1.35; exact alignment is at progress === 1.0
    cycleDuration: 1.45, // seconds to reach target (1.0)
    ringProgress: 0.25,
    flashAlpha: 0,
    flashColor: "accent" as "accent" | "ink" | "coral",
    recoil: 0,
    startedAt: 0,
  });

  const [hud, setHud] = React.useState<CadenceSnapshot>({
    status: "ready",
    score: 0,
    streak: 0,
    multiplier: 1,
    lastDeltaMs: null,
    lastLabel: null,
    avgDeltaMs: 0,
    grade: "C",
  });

  const [bestScore, setBestScore] = React.useState(0);
  const [nickname, setNickname] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const isDark = theme === "obsidian";

  React.useEffect(() => {
    try {
      setBestScore(Number(window.localStorage.getItem(BEST_CADENCE_KEY) || "0") || 0);
    } catch {
      setBestScore(0);
    }
  }, []);

  const syncHud = React.useCallback(
    (
      lastDeltaMs: number | null,
      lastLabel: "PERFECT" | "CLEAN" | "MISSED" | null
    ) => {
      const s = stateRef.current;
      const avg =
        s.deltas.length > 0
          ? Math.round(s.deltas.reduce((a, b) => a + b, 0) / s.deltas.length)
          : 0;
      const grade = computeCadenceGrade(s.streak, avg);

      if (s.status === "gameover") {
        setBestScore((prev) => {
          const next = Math.max(prev, s.score);
          try {
            window.localStorage.setItem(BEST_CADENCE_KEY, String(next));
          } catch {
            // ignore
          }
          return next;
        });
      }

      setHud({
        status: s.status,
        score: s.score,
        streak: s.streak,
        multiplier: s.multiplier,
        lastDeltaMs,
        lastLabel,
        avgDeltaMs: avg,
        grade,
      });
    },
    []
  );

  const startNewRun = React.useCallback(() => {
    const s = stateRef.current;
    s.status = "playing";
    s.score = 0;
    s.streak = 0;
    s.multiplier = 1;
    s.deltas = [];
    s.cycleDuration = 1.48;
    s.ringProgress = 0;
    s.flashAlpha = 0;
    s.recoil = 0;
    s.startedAt = performance.now();
    setSubmitted(false);
    setSubmitError(null);
    soundEngine.playShiftChime();
    syncHud(null, null);
  }, [syncHud]);

  const handleStrike = React.useCallback(() => {
    const s = stateRef.current;
    soundEngine.unlock();

    if (s.status === "ready") {
      startNewRun();
      return;
    }
    if (s.status !== "playing") return;

    // Time offset in milliseconds relative to exact alignment (ringProgress === 1.0)
    const deltaMs = Math.round(Math.abs(1.0 - s.ringProgress) * s.cycleDuration * 1000);

    // Tolerance band tightens gently as streak grows
    const perfectBand = Math.max(20, 34 - s.streak * 0.45);
    const cleanBand = Math.max(58, 92 - s.streak * 1.1);

    if (deltaMs <= perfectBand) {
      s.streak += 1;
      s.multiplier = Math.min(8, 1 + Math.floor(s.streak / 4));
      s.score += 100 * s.multiplier;
      s.deltas.push(deltaMs);
      s.flashAlpha = 0.85;
      s.flashColor = "accent";
      s.recoil = 10;
      // Next beat accelerates subtly with organic musical variation
      s.cycleDuration = Math.max(0.68, 1.45 - s.streak * 0.032 + (Math.random() - 0.5) * 0.12);
      s.ringProgress = 0;
      soundEngine.playCadenceHit("perfect", s.streak);
      syncHud(deltaMs, "PERFECT");
    } else if (deltaMs <= cleanBand) {
      s.streak += 1;
      s.multiplier = Math.min(8, 1 + Math.floor(s.streak / 5));
      s.score += 45 * s.multiplier;
      s.deltas.push(deltaMs);
      s.flashAlpha = 0.55;
      s.flashColor = "ink";
      s.recoil = 5;
      s.cycleDuration = Math.max(0.72, 1.45 - s.streak * 0.028 + (Math.random() - 0.5) * 0.12);
      s.ringProgress = 0;
      soundEngine.playCadenceHit("clean", s.streak);
      syncHud(deltaMs, "CLEAN");
    } else {
      s.status = "gameover";
      s.flashAlpha = 0.9;
      s.flashColor = "coral";
      soundEngine.playBreach();
      syncHud(deltaMs, "MISSED");
    }
  }, [startNewRun, syncHud]);

  // Keyboard support (Spacebar / Enter)
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement instanceof HTMLInputElement ||
        document.activeElement instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.code === "Space") {
        e.preventDefault();
        if (stateRef.current.status === "gameover") {
          startNewRun();
        } else {
          handleStrike();
        }
      } else if (e.key === "r" || e.key === "R") {
        startNewRun();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleStrike, startNewRun]);

  // 60-120fps Retina Render Loop
  React.useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const s = stateRef.current;

      if (s.status === "playing") {
        s.ringProgress += dt / s.cycleDuration;
        // Auto-miss if ring collapses way past target
        if (s.ringProgress >= 1.28) {
          s.status = "gameover";
          s.flashAlpha = 0.9;
          s.flashColor = "coral";
          soundEngine.playBreach();
          syncHud(Math.round(0.28 * s.cycleDuration * 1000), "MISSED");
        }
      } else if (s.status === "ready") {
        // Serene breathing idle dial preview
        s.ringProgress = 0.55 + 0.35 * Math.sin(now * 0.0018);
      }

      s.flashAlpha = Math.max(0, s.flashAlpha - dt * 2.4);
      s.recoil += (0 - s.recoil) * Math.min(1, dt * 12);

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const { width, height } = resizeCanvasToDpr(canvas, ctx);
          const palette = getStudioPalette(themeRef.current);

          ctx.fillStyle = palette.bg;
          ctx.fillRect(0, 0, width, height);

          // Subtle architectural dot matrix
          const gap = 30;
          ctx.fillStyle = palette.gridDot;
          for (let gx = (width % gap) * 0.5; gx < width; gx += gap) {
            for (let gy = (height % gap) * 0.5; gy < height; gy += gap) {
              ctx.beginPath();
              ctx.arc(gx, gy, 1.0, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          const cx = width * 0.5;
          const cy = height * 0.5;
          const baseSize = Math.min(width, height) * 0.32;
          const targetR = Math.max(68, Math.min(138, baseSize));
          const maxOuterR = targetR * 1.92;

          // Precision Braun Chronograph Ticks (60 radial hairlines)
          ctx.save();
          for (let i = 0; i < 60; i++) {
            const angle = (i / 60) * Math.PI * 2 - Math.PI / 2;
            const isMajor = i % 5 === 0;
            const rIn = targetR + (isMajor ? 14 : 18);
            const rOut = targetR + 24;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(angle) * rIn, cy + Math.sin(angle) * rIn);
            ctx.lineTo(cx + Math.cos(angle) * rOut, cy + Math.sin(angle) * rOut);
            ctx.strokeStyle = isMajor ? palette.inkMuted : palette.inkSubtle;
            ctx.lineWidth = isMajor ? 1.5 : 1;
            ctx.stroke();
          }

          // Crosshair axis hairlines
          ctx.strokeStyle = palette.gridLine;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(cx - maxOuterR - 18, cy);
          ctx.lineTo(cx + maxOuterR + 18, cy);
          ctx.moveTo(cx, cy - maxOuterR - 18);
          ctx.lineTo(cx, cy + maxOuterR + 18);
          ctx.stroke();

          // Flash Feedback Ring
          if (s.flashAlpha > 0.01) {
            ctx.beginPath();
            ctx.arc(cx, cy, targetR + (1 - s.flashAlpha) * 42, 0, Math.PI * 2);
            ctx.strokeStyle =
              s.flashColor === "accent"
                ? palette.accent
                : s.flashColor === "coral"
                  ? palette.coral
                  : palette.ink;
            ctx.globalAlpha = s.flashAlpha;
            ctx.lineWidth = 3;
            ctx.stroke();
            ctx.globalAlpha = 1;
          }

          // Fixed Target Calibration Ring (#17ACBA)
          ctx.beginPath();
          ctx.arc(cx, cy, targetR + s.recoil * 0.5, 0, Math.PI * 2);
          ctx.strokeStyle = palette.accent;
          ctx.lineWidth = 2.6;
          ctx.stroke();

          // Subtle target band inner/outer guide
          ctx.beginPath();
          ctx.arc(cx, cy, targetR - 6, 0, Math.PI * 2);
          ctx.strokeStyle = palette.accentSoft;
          ctx.lineWidth = 1;
          ctx.stroke();

          // Moving Contracting Calibration Ring
          const currentR = Math.max(
            12,
            maxOuterR - s.ringProgress * (maxOuterR - targetR)
          );
          const nearAlignment = Math.abs(currentR - targetR) <= 10;

          ctx.beginPath();
          ctx.arc(cx, cy, currentR, 0, Math.PI * 2);
          ctx.strokeStyle = nearAlignment ? palette.accent : palette.ink;
          ctx.lineWidth = nearAlignment ? 3.2 : 2.0;
          ctx.stroke();

          // Center precision dot
          ctx.beginPath();
          ctx.arc(cx, cy, 4, 0, Math.PI * 2);
          ctx.fillStyle = palette.accent;
          ctx.fill();

          ctx.restore();
        }
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [syncHud]);

  const handleSubmitScore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || submitted) return;
    const cleanName = nickname.trim();
    if (cleanName.length < 2) {
      setSubmitError("Enter at least 2 characters.");
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    const dur = Math.max(
      1,
      Math.round((performance.now() - stateRef.current.startedAt) / 1000)
    );
    try {
      const res = await fetch("/api/play/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          game: "cadence",
          mode: "endless",
          dateKey: getUtcDateKey(),
          playerName: cleanName,
          score: hud.score,
          metricPrimary: `${hud.streak} streak`,
          metricSecondary: `±${hud.avgDeltaMs}ms avg`,
          durationSec: dur,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setSubmitError(data.error || "Could not save score.");
      } else {
        setSubmitted(true);
        soundEngine.playSignalResolved(7, true);
        onScoreSubmitted?.();
      }
    } catch {
      setSubmitError("Network error while saving score.");
    } finally {
      setSubmitting(false);
    }
  };

  const cardSurface = isDark
    ? "bg-[#111827]/95 border-white/15 text-[#F4F7FA]"
    : "bg-white/95 border-[#0F1523]/12 text-[#0F1523]";
  const mutedText = isDark ? "text-white/60" : "text-[#0F1523]/60";

  return (
    <div className="relative h-full w-full overflow-hidden">
      <canvas
        ref={canvasRef}
        onPointerDown={handleStrike}
        className="block h-full w-full touch-none cursor-pointer"
        aria-label="CADENCE precision timing dial"
      />

      {/* Live Millisecond Delta Feedback (Centered above dial) */}
      <div className="pointer-events-none fixed left-1/2 top-[84px] z-20 -translate-x-1/2 text-center">
        {hud.status === "ready" ? (
          <div className="space-y-1.5">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#17ACBA] block">
              Precision Challenge · 03
            </span>
            <p className={`font-mono text-xs uppercase tracking-wider ${mutedText}`}>
              Tap or press Spacebar when rings align
            </p>
          </div>
        ) : hud.lastLabel ? (
          <motion.div
            key={`${hud.streak}-${hud.lastDeltaMs}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center gap-0.5"
          >
            <span
              className={`font-mono text-xs font-bold tracking-[0.22em] uppercase ${
                hud.lastLabel === "PERFECT"
                  ? "text-[#17ACBA]"
                  : hud.lastLabel === "MISSED"
                    ? "text-rose-500"
                    : isDark
                      ? "text-white"
                      : "text-[#0F1523]"
              }`}
            >
              {hud.lastLabel}
            </span>
            {hud.lastDeltaMs !== null && (
              <span className={`font-mono text-[11px] ${mutedText}`}>
                ±{hud.lastDeltaMs}ms
              </span>
            )}
          </motion.div>
        ) : (
          <span className={`font-mono text-[11px] uppercase tracking-[0.18em] ${mutedText}`}>
            ALIGN ON CYAN RING
          </span>
        )}
      </div>

      {/* Ready Action Prompt */}
      {hud.status === "ready" && (
        <div className="pointer-events-none fixed inset-x-0 bottom-24 z-20 flex justify-center">
          <button
            type="button"
            onClick={startNewRun}
            className="pointer-events-auto rounded-xl bg-[#17ACBA] px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-white shadow-lg transition-colors hover:bg-[#149DA9] cursor-pointer"
          >
            Tap or Press Space to Start
          </button>
        </div>
      )}

      {/* Game Over Precision Card */}
      <AnimatePresence>
        {hud.status === "gameover" && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 flex items-center justify-center bg-black/25 backdrop-blur-xs p-4"
          >
            <div
              className={`w-full max-w-[400px] rounded-2xl border p-6 shadow-2xl ${cardSurface}`}
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#17ACBA] block mb-1">
                    Cadence Summary
                  </span>
                  <h2 className="font-heading text-xl font-bold">
                    Precision Report
                  </h2>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#17ACBA]/40 bg-[#17ACBA]/12 font-heading text-lg font-bold text-[#17ACBA]">
                  {hud.grade}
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
                  <div className="text-lg font-bold">{hud.score}</div>
                </div>
                <div>
                  <div className={`text-[10px] uppercase ${mutedText}`}>Streak</div>
                  <div className="text-lg font-bold">{hud.streak}</div>
                </div>
                <div>
                  <div className={`text-[10px] uppercase ${mutedText}`}>Avg Δ</div>
                  <div className="text-lg font-bold text-[#17ACBA]">
                    {hud.avgDeltaMs ? `±${hud.avgDeltaMs}ms` : "—"}
                  </div>
                </div>
              </div>

              {hud.score > 0 && !submitted ? (
                <form onSubmit={handleSubmitScore} className="mb-4">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={16}
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      placeholder="Initials or name for ranks..."
                      className={`flex-1 rounded-xl border px-3 py-2 text-xs font-mono outline-none ${
                        isDark
                          ? "border-white/15 bg-black/30 text-white placeholder:text-white/35 focus:border-[#17ACBA]"
                          : "border-[#0F1523]/15 bg-white text-[#0F1523] placeholder:text-[#0F1523]/40 focus:border-[#17ACBA]"
                      }`}
                    />
                    <button
                      type="submit"
                      disabled={submitting}
                      className={`rounded-xl px-3.5 py-2 font-mono text-xs font-semibold cursor-pointer ${
                        isDark
                          ? "bg-white text-[#0F1523]"
                          : "bg-[#0F1523] text-white"
                      }`}
                    >
                      {submitting ? "..." : "Log"}
                    </button>
                  </div>
                  {submitError && (
                    <p className="mt-1 font-mono text-[11px] text-rose-500">
                      {submitError}
                    </p>
                  )}
                </form>
              ) : submitted ? (
                <div className="mb-4 flex items-center justify-between rounded-xl border border-[#17ACBA]/35 bg-[#17ACBA]/10 px-3 py-2 font-mono text-xs text-[#17ACBA]">
                  <span>Logged to Aura Ranks.</span>
                  <button
                    type="button"
                    onClick={() => onOpenLeaderboard("cadence")}
                    className="underline cursor-pointer"
                  >
                    View
                  </button>
                </div>
              ) : null}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={startNewRun}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#17ACBA] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#149DA9] cursor-pointer"
                >
                  <HugeiconsIcon icon={RefreshIcon} className="size-4" strokeWidth={2} />
                  <span>Try Again (Space)</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLeaderboard("cadence")}
                  className={`inline-flex items-center justify-center rounded-xl border px-3.5 py-2.5 cursor-pointer ${
                    isDark
                      ? "border-white/15 hover:bg-white/10"
                      : "border-[#0F1523]/15 hover:bg-[#0F1523]/5"
                  }`}
                  title="View Cadence Leaderboard"
                >
                  <HugeiconsIcon icon={Award01Icon} className="size-4" strokeWidth={1.8} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Precision Telemetry Dock */}
      <div className="pointer-events-none fixed bottom-4 left-1/2 z-20 -translate-x-1/2 px-3">
        <div
          className={`pointer-events-auto flex items-center gap-6 rounded-2xl border px-5 py-2.5 font-mono shadow-lg backdrop-blur-xl ${
            isDark
              ? "border-white/12 bg-[#111827]/90 text-[#F4F7FA]"
              : "border-[#0F1523]/12 bg-white/92 text-[#0F1523]"
          }`}
        >
          <div>
            <div className={`text-[9px] uppercase tracking-widest ${mutedText}`}>
              Score
            </div>
            <div className="text-sm sm:text-base font-bold">{hud.score}</div>
          </div>
          <div>
            <div className={`text-[9px] uppercase tracking-widest ${mutedText}`}>
              Streak
            </div>
            <div className="text-sm sm:text-base font-bold text-[#17ACBA]">
              {hud.streak} <span className="text-xs opacity-70">×{hud.multiplier}</span>
            </div>
          </div>
          <div>
            <div className={`text-[9px] uppercase tracking-widest ${mutedText}`}>
              Best
            </div>
            <div className="text-sm sm:text-base font-bold">{bestScore}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
