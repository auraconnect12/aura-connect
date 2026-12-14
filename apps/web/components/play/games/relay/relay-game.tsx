"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  PlayIcon,
  PauseIcon,
  RefreshIcon,
  Copy01Icon,
  Tick01Icon,
  FlashIcon,
  Award01Icon,
  ArrowRight01Icon,
} from "@hugeicons/core-free-icons";
import {
  type StudioTheme,
  resizeCanvasToDpr,
} from "../../engine/canvas-utils";
import { formatReadableDateKey } from "../../engine/prng";
import { soundEngine } from "../../engine/sound-engine";
import {
  RelayEngine,
  type RelayHudSnapshot,
  type RelayMode,
} from "./relay-engine";
import { renderRelayCanvas } from "./relay-renderer";

interface RelayGameProps {
  theme: StudioTheme;
  onOpenLeaderboard: (game: "relay" | "cadence", mode?: RelayMode) => void;
  onScoreSubmitted?: () => void;
}

const BEST_SCORE_PREFIX = "aura_relay_best_";

function loadBestScore(mode: RelayMode, dateKey: string): number {
  if (typeof window === "undefined") return 0;
  try {
    const key =
      mode === "daily"
        ? `${BEST_SCORE_PREFIX}daily_${dateKey}`
        : `${BEST_SCORE_PREFIX}endless`;
    return Number(window.localStorage.getItem(key) || "0") || 0;
  } catch {
    return 0;
  }
}

function saveBestScore(mode: RelayMode, dateKey: string, score: number): number {
  const prev = loadBestScore(mode, dateKey);
  const next = Math.max(prev, score);
  if (typeof window !== "undefined") {
    try {
      const key =
        mode === "daily"
          ? `${BEST_SCORE_PREFIX}daily_${dateKey}`
          : `${BEST_SCORE_PREFIX}endless`;
      window.localStorage.setItem(key, String(next));
    } catch {
      // ignore storage errors
    }
  }
  return next;
}

export function RelayGame({
  theme,
  onOpenLeaderboard,
  onScoreSubmitted,
}: RelayGameProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const engineRef = React.useRef<RelayEngine | null>(null);
  const themeRef = React.useRef<StudioTheme>(theme);
  themeRef.current = theme;

  const [hud, setHud] = React.useState<RelayHudSnapshot | null>(null);
  const [bestScore, setBestScore] = React.useState(0);
  const [copied, setCopied] = React.useState(false);

  // Leaderboard quick-submit state
  const [nickname, setNickname] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const isDark = theme === "obsidian";

  React.useEffect(() => {
    const engine = new RelayEngine((snapshot) => {
      setHud(snapshot);
      if (snapshot.status === "gameover") {
        const updatedBest = saveBestScore(
          snapshot.mode,
          snapshot.dateKey,
          snapshot.score
        );
        setBestScore(updatedBest);
      }
    });
    engineRef.current = engine;
    const initial = engine.getHudSnapshot();
    setHud(initial);
    setBestScore(loadBestScore(initial.mode, initial.dateKey));

    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const { width, height } = resizeCanvasToDpr(canvas, ctx);
          engine.update(dt, width, height);
          renderRelayCanvas(ctx, engine, width, height, themeRef.current, now / 1000);
        }
      }
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Keyboard shortcuts
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement instanceof HTMLInputElement ||
        document.activeElement instanceof HTMLTextAreaElement
      ) {
        return;
      }
      const engine = engineRef.current;
      const canvas = canvasRef.current;
      if (!engine || !canvas) return;

      if (e.code === "Space") {
        e.preventDefault();
        if (engine.status === "ready") {
          engine.start();
        } else if (engine.status === "playing") {
          const rect = engine.getPlayfieldRect(canvas.clientWidth, canvas.clientHeight);
          engine.deployFlexBoostAuto(rect);
        } else if (engine.status === "paused") {
          engine.togglePause();
        }
      } else if (e.key === "p" || e.key === "P" || e.key === "Escape") {
        if (engine.status === "playing" || engine.status === "paused") {
          engine.togglePause();
        }
      } else if (e.key === "r" || e.key === "R") {
        if (engine.status !== "ready") {
          setSubmitted(false);
          setSubmitError(null);
          engine.reset(engine.mode, true);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleModeSwitch = (nextMode: RelayMode) => {
    const engine = engineRef.current;
    if (!engine) return;
    soundEngine.playHoverTick(540);
    setSubmitted(false);
    setSubmitError(null);
    engine.reset(nextMode, false);
    setBestScore(loadBestScore(nextMode, engine.dateKey));
  };

  const handleRestart = () => {
    const engine = engineRef.current;
    if (!engine) return;
    soundEngine.playShiftChime();
    setSubmitted(false);
    setSubmitError(null);
    setCopied(false);
    engine.reset(engine.mode, true);
  };

  const handleDeployBoost = () => {
    const engine = engineRef.current;
    const canvas = canvasRef.current;
    if (!engine || !canvas) return;
    const rect = engine.getPlayfieldRect(canvas.clientWidth, canvas.clientHeight);
    engine.deployFlexBoostAuto(rect);
  };

  const handleCopyShareCard = async () => {
    if (!hud) return;
    const cells = hud.breachLog
      .slice(-18)
      .map((ok) => (ok ? "■" : "×"))
      .join("");
    const title =
      hud.mode === "daily"
        ? `AURA RELAY · Daily ${hud.dateKey}`
        : `AURA RELAY · Endless Shift`;
    const summary = [
      title,
      `Grade ${hud.grade} | ${hud.resolved} Signals | ${hud.slaPct}% SLA | Score ${hud.score}`,
      cells || "■■■■■",
      `Play at ${typeof window !== "undefined" ? window.location.origin : ""}/play`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      soundEngine.playRouteSnap();
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore clipboard errors
    }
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
          game: "relay",
          mode: hud.mode,
          dateKey: hud.dateKey,
          playerName: cleanName,
          score: hud.score,
          metricPrimary: `${hud.resolved} signals`,
          metricSecondary: `${hud.slaPct}% SLA`,
          durationSec: Math.max(1, hud.elapsedSeconds),
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setSubmitError(data.error || "Could not save score.");
      } else {
        setSubmitted(true);
        soundEngine.playSignalResolved(8, true);
        onScoreSubmitted?.();
      }
    } catch {
      setSubmitError("Network error while saving score.");
    } finally {
      setSubmitting(false);
    }
  };

  // Pointer handlers on canvas
  const getLocalCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const engine = engineRef.current;
    if (!engine) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const { x, y } = getLocalCoords(e);
    engine.handlePointerDown(
      x,
      y,
      e.currentTarget.clientWidth,
      e.currentTarget.clientHeight,
      e.pointerType === "touch"
    );
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const engine = engineRef.current;
    if (!engine) return;
    const { x, y } = getLocalCoords(e);
    engine.handlePointerMove(
      x,
      y,
      e.currentTarget.clientWidth,
      e.currentTarget.clientHeight
    );
  };

  const onPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const engine = engineRef.current;
    if (!engine) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const { x, y } = getLocalCoords(e);
    engine.handlePointerUp(
      x,
      y,
      e.currentTarget.clientWidth,
      e.currentTarget.clientHeight,
      e.pointerType === "touch"
    );
  };

  const cardSurface = isDark
    ? "bg-[#111827]/95 border-white/15 text-[#F4F7FA]"
    : "bg-white/95 border-[#0F1523]/12 text-[#0F1523]";

  const mutedText = isDark ? "text-white/60" : "text-[#0F1523]/60";

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* Retina Full-Bleed Canvas */}
      <canvas
        ref={canvasRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="block h-full w-full touch-none cursor-crosshair"
        aria-label="RELAY global signal routing board"
      />

      {/* Surge / Shift Notification Banner */}
      <AnimatePresence>
        {hud?.surgeBanner && hud.status === "playing" && (
          <motion.div
            key={hud.surgeBanner}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className={`pointer-events-none fixed left-1/2 top-[76px] z-20 -translate-x-1/2 rounded-full border px-4 py-1.5 font-mono text-[11px] font-semibold tracking-[0.14em] uppercase shadow-sm backdrop-blur-md ${
              isDark
                ? "border-[#17ACBA]/45 bg-[#0F1523]/90 text-[#17ACBA]"
                : "border-[#17ACBA]/40 bg-white/95 text-[#0F1523]"
            }`}
          >
            {hud.surgeBanner}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Start Overlay (Ready State) */}
      <AnimatePresence>
        {hud?.status === "ready" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-20 flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              className={`pointer-events-auto w-full max-w-[440px] rounded-2xl border p-6 sm:p-7 shadow-xl backdrop-blur-xl ${cardSurface}`}
            >
              <div className="flex items-center justify-between gap-3 mb-4">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#17ACBA]">
                  Signature Experience · 01
                </span>
                <span className={`font-mono text-[11px] ${mutedText}`}>
                  BEST {bestScore}
                </span>
              </div>

              <h1 className="font-heading text-2xl sm:text-[1.75rem] font-bold tracking-[-0.01em] mb-2">
                RELAY
              </h1>
              <p className={`text-sm leading-relaxed mb-5 ${mutedText}`}>
                Drag incoming signal nodes to their matching global hubs before
                the SLA ring closes. Tap any active line to re-route capacity
                under peak surges.
              </p>

              {/* Minimal Geometric Legend */}
              <div
                className={`grid grid-cols-4 gap-2 rounded-xl border p-3 mb-5 font-mono text-[10px] uppercase tracking-wider ${
                  isDark
                    ? "border-white/10 bg-white/[0.03]"
                    : "border-[#0F1523]/8 bg-[#F7F8FA]"
                }`}
              >
                <div className="flex flex-col items-center gap-1">
                  <span className="text-sm leading-none">○</span>
                  <span className={mutedText}>Voice</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <span className="text-sm leading-none">□</span>
                  <span className={mutedText}>Chat</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <span className="text-sm leading-none">△</span>
                  <span className={mutedText}>Tech</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <span className="text-sm leading-none text-[#17ACBA]">◇</span>
                  <span className="text-[#17ACBA]">VIP 2×</span>
                </div>
              </div>

              {/* Mode Selector: Daily vs Endless */}
              <div
                className={`grid grid-cols-2 gap-1.5 rounded-xl border p-1 mb-5 ${
                  isDark
                    ? "border-white/10 bg-black/25"
                    : "border-[#0F1523]/10 bg-[#F4F6F9]"
                }`}
              >
                {(
                  [
                    {
                      id: "daily",
                      label: "Daily Shift",
                      sub: formatReadableDateKey(hud.dateKey),
                    },
                    {
                      id: "endless",
                      label: "Endless Shift",
                      sub: "Dynamic Waves",
                    },
                  ] as const
                ).map((item) => {
                  const active = hud.mode === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleModeSwitch(item.id)}
                      className={`rounded-lg px-3 py-2 text-left transition-colors cursor-pointer ${
                        active
                          ? isDark
                            ? "bg-white text-[#0F1523]"
                            : "bg-[#0F1523] text-white"
                          : isDark
                            ? "text-white/65 hover:text-white"
                            : "text-[#0F1523]/65 hover:text-[#0F1523]"
                      }`}
                    >
                      <div className="font-mono text-[11px] font-semibold uppercase tracking-wider">
                        {item.label}
                      </div>
                      <div className="text-[10px] opacity-70">{item.sub}</div>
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
                  <span>Begin Shift</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLeaderboard("relay", hud.mode)}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3.5 py-3 font-mono text-xs font-medium transition-colors cursor-pointer ${
                    isDark
                      ? "border-white/15 hover:bg-white/10"
                      : "border-[#0F1523]/15 hover:bg-[#0F1523]/5"
                  }`}
                  title="View Leaderboard"
                >
                  <HugeiconsIcon icon={Award01Icon} className="size-4" strokeWidth={1.8} />
                  <span className="hidden sm:inline">Ranks</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pause Overlay */}
      <AnimatePresence>
        {hud?.status === "paused" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-20 flex items-center justify-center bg-black/20 backdrop-blur-[2px] p-4"
          >
            <div
              className={`w-full max-w-xs rounded-2xl border p-6 text-center shadow-xl ${cardSurface}`}
            >
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#17ACBA] block mb-2">
                Shift Paused
              </span>
              <h2 className="font-heading text-xl font-bold mb-5">
                {hud.resolved} Signals Routed
              </h2>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => engineRef.current?.togglePause()}
                  className="flex-1 rounded-xl bg-[#17ACBA] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#149DA9] cursor-pointer"
                >
                  Resume
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  className={`rounded-xl border px-4 py-2.5 text-sm font-medium cursor-pointer ${
                    isDark
                      ? "border-white/15 hover:bg-white/10"
                      : "border-[#0F1523]/15 hover:bg-[#0F1523]/5"
                  }`}
                >
                  Restart
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Shift Complete Report Card */}
      <AnimatePresence>
        {hud?.status === "gameover" && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 flex items-center justify-center bg-black/25 backdrop-blur-xs p-4"
          >
            <div
              className={`w-full max-w-[440px] rounded-2xl border p-6 sm:p-7 shadow-2xl ${cardSurface}`}
            >
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#17ACBA] block mb-1">
                    {hud.mode === "daily"
                      ? `Daily Shift · ${hud.dateKey}`
                      : "Endless Shift Complete"}
                  </span>
                  <h2 className="font-heading text-2xl font-bold">
                    Shift Report
                  </h2>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#17ACBA]/40 bg-[#17ACBA]/12 font-heading text-xl font-bold text-[#17ACBA]">
                  {hud.grade}
                </div>
              </div>

              {/* Crisp Metric Grid */}
              <div
                className={`grid grid-cols-3 gap-2.5 rounded-xl border p-3.5 mb-5 ${
                  isDark
                    ? "border-white/10 bg-white/[0.03]"
                    : "border-[#0F1523]/10 bg-[#F7F8FA]"
                }`}
              >
                <div>
                  <div className={`font-mono text-[10px] uppercase ${mutedText}`}>
                    Score
                  </div>
                  <div className="font-mono text-lg font-bold">{hud.score}</div>
                </div>
                <div>
                  <div className={`font-mono text-[10px] uppercase ${mutedText}`}>
                    Routed
                  </div>
                  <div className="font-mono text-lg font-bold">{hud.resolved}</div>
                </div>
                <div>
                  <div className={`font-mono text-[10px] uppercase ${mutedText}`}>
                    SLA Rate
                  </div>
                  <div className="font-mono text-lg font-bold text-[#17ACBA]">
                    {hud.slaPct}%
                  </div>
                </div>
              </div>

              {/* Optional Global Leaderboard Submit */}
              {!submitted ? (
                <form onSubmit={handleSubmitScore} className="mb-5">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={16}
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      placeholder="Initials or name for leaderboard..."
                      className={`flex-1 rounded-xl border px-3.5 py-2 text-xs font-mono outline-none transition-colors ${
                        isDark
                          ? "border-white/15 bg-black/30 text-white placeholder:text-white/35 focus:border-[#17ACBA]"
                          : "border-[#0F1523]/15 bg-white text-[#0F1523] placeholder:text-[#0F1523]/40 focus:border-[#17ACBA]"
                      }`}
                    />
                    <button
                      type="submit"
                      disabled={submitting}
                      className={`rounded-xl border px-3.5 py-2 font-mono text-xs font-semibold transition-colors cursor-pointer ${
                        isDark
                          ? "border-white/20 bg-white text-[#0F1523] hover:bg-white/90"
                          : "border-[#0F1523] bg-[#0F1523] text-white hover:bg-[#182238]"
                      }`}
                    >
                      {submitting ? "Saving..." : "Log Rank"}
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
                  <span>Score logged on Aura Leaderboard.</span>
                  <button
                    type="button"
                    onClick={() => onOpenLeaderboard("relay", hud.mode)}
                    className="underline cursor-pointer"
                  >
                    View
                  </button>
                </div>
              )}

              {/* Action Row */}
              <div className="flex items-center gap-2.5 mb-5">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#17ACBA] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#149DA9] cursor-pointer"
                >
                  <HugeiconsIcon icon={RefreshIcon} className="size-4" strokeWidth={2} />
                  <span>Play Again</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyShareCard}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 font-mono text-xs font-medium cursor-pointer ${
                    isDark
                      ? "border-white/15 hover:bg-white/10"
                      : "border-[#0F1523]/15 hover:bg-[#0F1523]/5"
                  }`}
                >
                  <HugeiconsIcon
                    icon={copied ? Tick01Icon : Copy01Icon}
                    className="size-3.5 text-[#17ACBA]"
                    strokeWidth={2}
                  />
                  <span>{copied ? "Copied" : "Share"}</span>
                </button>
              </div>

              {/* Subtle Brand Closing Line */}
              <div
                className={`border-t pt-4 flex items-center justify-between gap-3 text-xs ${
                  isDark ? "border-white/10 text-white/55" : "border-[#0F1523]/10 text-[#0F1523]/60"
                }`}
              >
                <p className="leading-snug">
                  You routed <strong className={isDark ? "text-white" : "text-[#0F1523]"}>{hud.resolved}</strong> signals at{" "}
                  <strong className={isDark ? "text-white" : "text-[#0F1523]"}>{hud.slaPct}%</strong> SLA. Dedicated Aura teams run this 24/7.
                </p>
                <Link
                  href="/contact"
                  className="shrink-0 inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#17ACBA] hover:underline"
                >
                  <span>Talk</span>
                  <HugeiconsIcon icon={ArrowRight01Icon} className="size-3" strokeWidth={2} />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Whisper-Quiet Bottom Telemetry Dock */}
      {hud && (
        <div className="pointer-events-none fixed bottom-4 left-1/2 z-20 -translate-x-1/2 px-3 w-full max-w-[680px]">
          <div
            className={`pointer-events-auto flex items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 shadow-lg backdrop-blur-xl ${
              isDark
                ? "border-white/12 bg-[#111827]/90 text-[#F4F7FA]"
                : "border-[#0F1523]/12 bg-white/92 text-[#0F1523]"
            }`}
          >
            {/* Telemetry Counters */}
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
                  SLA
                </div>
                <div className="text-sm sm:text-base font-bold leading-tight text-[#17ACBA]">
                  {hud.slaPct}%
                </div>
              </div>
              <div className="hidden sm:block">
                <div className={`text-[9px] uppercase tracking-widest ${mutedText}`}>
                  Shift
                </div>
                <div className="text-sm sm:text-base font-bold leading-tight">
                  0{hud.shift}
                </div>
              </div>
              <div>
                <div className={`text-[9px] uppercase tracking-widest ${mutedText}`}>
                  Breaches
                </div>
                <div className="flex items-center gap-1.5 mt-1">
                  {Array.from({ length: hud.maxBreaches }).map((_, idx) => (
                    <span
                      key={idx}
                      className={`h-2 w-2 rounded-full transition-colors ${
                        idx < hud.breaches
                          ? "bg-rose-500"
                          : isDark
                            ? "bg-white/20"
                            : "bg-[#0F1523]/15"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Interactive Controls */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={hud.status !== "playing" || hud.boostCharges <= 0}
                onClick={handleDeployBoost}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-[11px] font-semibold transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  hud.boostCharges > 0 && hud.status === "playing"
                    ? "border-[#17ACBA]/50 bg-[#17ACBA]/12 text-[#17ACBA] hover:bg-[#17ACBA] hover:text-white"
                    : isDark
                      ? "border-white/12 text-white/50"
                      : "border-[#0F1523]/12 text-[#0F1523]/50"
                }`}
                title="Deploy Flex Team Boost (Spacebar)"
              >
                <HugeiconsIcon icon={FlashIcon} className="size-3.5" strokeWidth={2} />
                <span className="hidden xs:inline">Flex</span>
                <span>×{hud.boostCharges}</span>
              </button>

              {hud.status === "playing" || hud.status === "paused" ? (
                <button
                  type="button"
                  onClick={() => engineRef.current?.togglePause()}
                  aria-label={hud.status === "paused" ? "Resume shift" : "Pause shift"}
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
                onClick={handleRestart}
                aria-label="Restart shift"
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
