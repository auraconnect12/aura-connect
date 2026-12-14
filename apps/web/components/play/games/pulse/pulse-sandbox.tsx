"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { RefreshIcon } from "@hugeicons/core-free-icons";
import {
  type StudioTheme,
  getStudioPalette,
  resizeCanvasToDpr,
} from "../../engine/canvas-utils";
import {
  type PulseInstrument,
  soundEngine,
} from "../../engine/sound-engine";

type PulseMode = "ripples" | "orbit" | "topography" | "resonance";

interface WaveEmitter {
  x: number;
  y: number;
  bornAt: number;
  strength: number;
  persistent?: boolean;
}

const MODE_OPTIONS: { id: PulseMode; label: string; hint: string }[] = [
  { id: "ripples", label: "Ripples", hint: "Play keys A–L, press Space for chord, or click the field" },
  { id: "orbit", label: "Orbit", hint: "Sweep pointer to sculpt currents · Press A–L for notes" },
  { id: "topography", label: "Topography", hint: "Contour elevation field · Play keyboard keys A–L" },
  { id: "resonance", label: "Resonance", hint: "Click to place harmonic emitters · Press A–L to resonate" },
];

const INSTRUMENT_OPTIONS: { id: PulseInstrument; label: string }[] = [
  { id: "kalimba", label: "Kalimba" },
  { id: "synth", label: "Synth" },
  { id: "bell", label: "Glass Bell" },
  { id: "lofi", label: "Lo-Fi Keys" },
];

// Clean 10-key home-row playable pentatonic instrument (plus Spacebar chord!)
const KEY_STRIP: { key: string; code: string; noteIdx: number; noteName: string }[] = [
  { key: "A", code: "KeyA", noteIdx: 3, noteName: "A3" },
  { key: "S", code: "KeyS", noteIdx: 4, noteName: "B3" },
  { key: "D", code: "KeyD", noteIdx: 5, noteName: "D4" },
  { key: "F", code: "KeyF", noteIdx: 6, noteName: "E4" },
  { key: "G", code: "KeyG", noteIdx: 7, noteName: "F#4" },
  { key: "H", code: "KeyH", noteIdx: 8, noteName: "A4" },
  { key: "J", code: "KeyJ", noteIdx: 9, noteName: "B4" },
  { key: "K", code: "KeyK", noteIdx: 10, noteName: "D5" },
  { key: "L", code: "KeyL", noteIdx: 11, noteName: "E5" },
  { key: ";", code: "Semicolon", noteIdx: 12, noteName: "F#5" },
];

// Secondary keyboard mappings (top row 1-9, Z-M, Q-P) so virtually any key plays cleanly!
const EXTRA_KEY_MAP: Record<string, number> = {
  Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Digit5: 4,
  Digit6: 5, Digit7: 6, Digit8: 7, Digit9: 8, Digit0: 9,
  KeyZ: 0, KeyX: 1, KeyC: 2, KeyV: 3, KeyB: 4, KeyN: 5, KeyM: 6,
  KeyQ: 6, KeyW: 7, KeyE: 8, KeyR: 9, KeyT: 10, KeyY: 11, KeyU: 12, KeyI: 13, KeyO: 14,
};

export function PulseSandbox({ theme }: { theme: StudioTheme }) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const themeRef = React.useRef<StudioTheme>(theme);
  themeRef.current = theme;

  const [mode, setMode] = React.useState<PulseMode>("ripples");
  const modeRef = React.useRef<PulseMode>("ripples");
  modeRef.current = mode;

  const [instrument, setInstrument] = React.useState<PulseInstrument>("kalimba");
  const instrumentRef = React.useRef<PulseInstrument>("kalimba");
  instrumentRef.current = instrument;

  const [activeKeyCode, setActiveKeyCode] = React.useState<string | null>(null);
  const activeKeyTimerRef = React.useRef<number | null>(null);

  const wavesRef = React.useRef<WaveEmitter[]>([]);
  const anchorsRef = React.useRef<WaveEmitter[]>([]);
  const pointerRef = React.useRef({
    x: -999,
    y: -999,
    vx: 0,
    vy: 0,
    down: false,
    lastNoteAt: 0,
    lastWaveAt: 0,
  });

  const isDark = theme === "obsidian";

  const triggerMusicalKey = React.useCallback(
    (noteIdx: number, highlightCode?: string) => {
      const canvas = canvasRef.current;
      const now = performance.now() / 1000;
      soundEngine.unlock();
      soundEngine.playPulseInstrument(noteIdx, instrumentRef.current, 0.95);

      if (canvas) {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        const fracX = 0.14 + (noteIdx / 14) * 0.72;
        const fracY = 0.62 - (noteIdx / 14) * 0.28 + (Math.random() - 0.5) * 0.08;
        const px = w * fracX;
        const py = h * fracY;

        wavesRef.current.push({ x: px, y: py, bornAt: now, strength: 1.2 });
        // Also gently pull pointer energy for orbit/topography modes
        pointerRef.current.x = px;
        pointerRef.current.y = py;
      }

      if (highlightCode) {
        setActiveKeyCode(highlightCode);
        if (activeKeyTimerRef.current) {
          window.clearTimeout(activeKeyTimerRef.current);
        }
        activeKeyTimerRef.current = window.setTimeout(() => {
          setActiveKeyCode(null);
        }, 210);
      }
    },
    []
  );

  // Keyboard Instrument Listener (A–; , Q–O, Z–M, 1–0, Spacebar chord!)
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement instanceof HTMLInputElement ||
        document.activeElement instanceof HTMLTextAreaElement ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      ) {
        return;
      }
      if (e.repeat) return;

      if (e.code === "Space") {
        e.preventDefault();
        soundEngine.unlock();
        soundEngine.playPulseChord(instrumentRef.current);
        const canvas = canvasRef.current;
        if (canvas) {
          const now = performance.now() / 1000;
          const w = canvas.clientWidth;
          const h = canvas.clientHeight;
          [0.28, 0.5, 0.72].forEach((fx, i) => {
            wavesRef.current.push({
              x: w * fx,
              y: h * (0.48 + (i - 1) * 0.06),
              bornAt: now + i * 0.04,
              strength: 1.15,
            });
          });
        }
        return;
      }

      const mainKey = KEY_STRIP.find((k) => k.code === e.code);
      if (mainKey) {
        e.preventDefault();
        triggerMusicalKey(mainKey.noteIdx, mainKey.code);
        return;
      }

      const extraIdx = EXTRA_KEY_MAP[e.code];
      if (typeof extraIdx === "number") {
        e.preventDefault();
        const mappedStrip = KEY_STRIP.find((k) => k.noteIdx === extraIdx);
        triggerMusicalKey(extraIdx, mappedStrip?.code);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [triggerMusicalKey]);

  React.useEffect(() => {
    let rafId = 0;

    const initTimeout = window.setTimeout(() => {
      const c = canvasRef.current;
      if (c) {
        wavesRef.current.push({
          x: c.clientWidth * 0.5,
          y: c.clientHeight * 0.48,
          bornAt: performance.now() / 1000,
          strength: 1.0,
        });
      }
    }, 120);

    const render = (nowMs: number) => {
      const now = nowMs / 1000;
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const { width, height } = resizeCanvasToDpr(canvas, ctx);
          const palette = getStudioPalette(themeRef.current);
          const activeMode = modeRef.current;
          const ptr = pointerRef.current;

          ptr.vx *= 0.88;
          ptr.vy *= 0.88;

          ctx.fillStyle = palette.bg;
          ctx.fillRect(0, 0, width, height);

          const waves = wavesRef.current;
          for (let i = waves.length - 1; i >= 0; i--) {
            if (now - waves[i]!.bornAt > 4.6) {
              waves.splice(i, 1);
            }
          }

          const gap = width < 640 ? 22 : 24;
          const cols = Math.ceil(width / gap);
          const rows = Math.ceil(height / gap);
          const offsetX = (width - (cols - 1) * gap) * 0.5;
          const offsetY = (height - (rows - 1) * gap) * 0.5;

          const baseInk = themeRef.current === "obsidian" ? [244, 247, 250] : [15, 21, 35];
          const cyan = [23, 172, 186];

          for (let r = 0; r < rows; r++) {
            const by = offsetY + r * gap;
            for (let c = 0; c < cols; c++) {
              const bx = offsetX + c * gap;

              let dx = 0;
              let dy = 0;
              let energy = 0;

              // Always render active keyboard/click ripples smoothly in every mode!
              for (let w = 0; w < waves.length; w++) {
                const ev = waves[w]!;
                const age = now - ev.bornAt;
                if (age < 0) continue;
                const distToWave = Math.hypot(bx - ev.x, by - ev.y);
                const front = age * 270;
                const delta = distToWave - front;
                const envelope = Math.exp(-(delta * delta) / (2 * 64 * 64));
                const fade = Math.max(0, 1 - age / 4.4);
                const amp = Math.sin(delta * 0.085) * envelope * fade * ev.strength;
                energy += Math.abs(amp) * 1.15;
                if (distToWave > 1) {
                  dx += ((bx - ev.x) / distToWave) * amp * 7;
                  dy += ((by - ev.y) / distToWave) * amp * 7;
                }
              }

              if (activeMode === "ripples") {
                const pd = Math.hypot(bx - ptr.x, by - ptr.y);
                if (pd < 110) {
                  energy += (1 - pd / 110) * 0.45;
                }
              } else if (activeMode === "orbit") {
                const vx = bx - ptr.x;
                const vy = by - ptr.y;
                const d = Math.hypot(vx, vy);
                const radius = ptr.down ? 240 : 170;
                if (d < radius && d > 1) {
                  const falloff = Math.pow(1 - d / radius, 1.6);
                  const swirl = ptr.down ? 18 : 10;
                  dx += (-vy / d) * swirl * falloff - (vx / d) * 6 * falloff;
                  dy += (vx / d) * swirl * falloff - (vy / d) * 6 * falloff;
                  energy += falloff * (ptr.down ? 1.25 : 0.78);
                }
                const breath =
                  0.12 *
                  Math.sin(bx * 0.015 + now * 1.1) *
                  Math.cos(by * 0.015 - now * 0.9);
                energy += Math.max(0, breath);
              } else if (activeMode === "topography") {
                const n1 = Math.sin(bx * 0.011 + now * 0.7) * Math.cos(by * 0.012 - now * 0.45);
                const n2 = Math.sin((bx + by) * 0.008 - now * 0.55);
                let elev = (n1 + n2) * 0.5;
                const pd = Math.hypot(bx - ptr.x, by - ptr.y);
                if (pd < 190) {
                  elev += (1 - pd / 190) * (ptr.down ? 1.1 : 0.65);
                }
                const contour = Math.abs(Math.sin(elev * Math.PI * 2.2));
                energy += Math.pow(contour, 3) * 0.95;
                dy -= elev * 6.5;
              } else {
                const anchors = anchorsRef.current;
                const list =
                  anchors.length > 0
                    ? anchors
                    : [{ x: width * 0.5, y: height * 0.48, bornAt: 0, strength: 0.9 }];
                let sum = 0;
                for (let a = 0; a < list.length; a++) {
                  const an = list[a]!;
                  const d = Math.hypot(bx - an.x, by - an.y);
                  sum += Math.sin(d * 0.055 - now * 3.1) * Math.exp(-d / 420);
                }
                const norm = Math.abs(sum) / Math.max(1, Math.sqrt(list.length));
                energy += norm * 1.1;
                dx += sum * 3.5;
                dy += sum * 3.5;
              }

              const clampedEnergy = Math.min(1, Math.max(0, energy));
              const dotR = 1.25 + clampedEnergy * 4.2;

              const t = Math.min(1, clampedEnergy * 1.15);
              const cr = Math.round(baseInk[0]! + (cyan[0]! - baseInk[0]!) * t);
              const cg = Math.round(baseInk[1]! + (cyan[1]! - baseInk[1]!) * t);
              const cb = Math.round(baseInk[2]! + (cyan[2]! - baseInk[2]!) * t);
              const alpha = 0.16 + clampedEnergy * 0.82;

              ctx.fillStyle = `rgba(${cr},${cg},${cb},${alpha.toFixed(3)})`;
              ctx.beginPath();
              ctx.arc(bx + dx, by + dy, dotR, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          if (activeMode === "resonance") {
            for (const an of anchorsRef.current) {
              ctx.save();
              ctx.beginPath();
              ctx.arc(an.x, an.y, 12 + Math.sin(now * 4) * 2, 0, Math.PI * 2);
              ctx.strokeStyle = palette.accent;
              ctx.lineWidth = 1.5;
              ctx.stroke();

              ctx.beginPath();
              ctx.arc(an.x, an.y, 3.2, 0, Math.PI * 2);
              ctx.fillStyle = palette.accent;
              ctx.fill();
              ctx.restore();
            }
          }
        }
      }
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.clearTimeout(initTimeout);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const now = performance.now() / 1000;

    pointerRef.current.x = x;
    pointerRef.current.y = y;
    pointerRef.current.down = true;
    soundEngine.unlock();

    if (modeRef.current === "ripples") {
      wavesRef.current.push({ x, y, bornAt: now, strength: 1.15 });
      soundEngine.playPulseNote(y / Math.max(1, rect.height), 0.9, instrumentRef.current);
    } else if (modeRef.current === "resonance") {
      const anchors = anchorsRef.current;
      const existingIdx = anchors.findIndex(
        (a) => Math.hypot(a.x - x, a.y - y) < 28
      );
      if (existingIdx !== -1) {
        anchors.splice(existingIdx, 1);
        soundEngine.playRouteDisconnect();
      } else {
        if (anchors.length >= 5) anchors.shift();
        anchors.push({ x, y, bornAt: now, strength: 1.0, persistent: true });
        soundEngine.playPulseNote(y / Math.max(1, rect.height), 1.0, instrumentRef.current);
      }
    } else {
      soundEngine.playPulseNote(y / Math.max(1, rect.height), 0.65, instrumentRef.current);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const ptr = pointerRef.current;
    const speed = Math.hypot(x - ptr.x, y - ptr.y);
    ptr.vx = x - ptr.x;
    ptr.vy = y - ptr.y;
    ptr.x = x;
    ptr.y = y;

    const now = performance.now() / 1000;
    if (ptr.down && modeRef.current === "ripples" && now - ptr.lastWaveAt > 0.14) {
      ptr.lastWaveAt = now;
      wavesRef.current.push({ x, y, bornAt: now, strength: 0.72 });
      if (now - ptr.lastNoteAt > 0.18) {
        ptr.lastNoteAt = now;
        soundEngine.playPulseNote(y / Math.max(1, rect.height), 0.55, instrumentRef.current);
      }
    } else if (ptr.down && speed > 16 && now - ptr.lastNoteAt > 0.24) {
      ptr.lastNoteAt = now;
      soundEngine.playPulseNote(y / Math.max(1, rect.height), 0.45, instrumentRef.current);
    }
  };

  const handlePointerUp = () => {
    pointerRef.current.down = false;
  };

  const handleClear = () => {
    wavesRef.current = [];
    anchorsRef.current = [];
    soundEngine.playHoverTick(460);
  };

  const activeOption = MODE_OPTIONS.find((m) => m.id === mode) ?? MODE_OPTIONS[0]!;

  return (
    <div className="relative h-full w-full overflow-hidden">
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="block h-full w-full touch-none cursor-pointer"
        aria-label="PULSE interactive acoustic halftone instrument"
      />

      {/* Quiet Mode Caption + Instrument Selector */}
      <div className="pointer-events-none fixed left-1/2 top-[72px] z-20 -translate-x-1/2 flex flex-col items-center gap-2 px-4 w-full max-w-lg">
        <div
          className={`pointer-events-auto inline-flex items-center gap-1 rounded-xl border p-1 backdrop-blur-xl ${
            isDark
              ? "border-white/12 bg-[#111827]/85"
              : "border-[#0F1523]/12 bg-white/88"
          }`}
        >
          {INSTRUMENT_OPTIONS.map((inst) => {
            const active = instrument === inst.id;
            return (
              <button
                key={inst.id}
                type="button"
                onClick={() => {
                  setInstrument(inst.id);
                  soundEngine.playPulseInstrument(7, inst.id, 0.75);
                }}
                className={`rounded-lg px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                  active
                    ? isDark
                      ? "bg-white text-[#0F1523]"
                      : "bg-[#0F1523] text-white"
                    : isDark
                      ? "text-white/60 hover:text-white"
                      : "text-[#0F1523]/60 hover:text-[#0F1523]"
                }`}
              >
                {inst.label}
              </button>
            );
          })}
        </div>

        <p
          className={`font-mono text-[10px] sm:text-[11px] tracking-[0.1em] uppercase text-center ${
            isDark ? "text-white/50" : "text-[#0F1523]/50"
          }`}
        >
          {activeOption.hint}
        </p>
      </div>

      {/* Bottom Interactive Keycap Strip + Visual Mode Dock */}
      <div className="pointer-events-none fixed bottom-4 left-1/2 z-20 -translate-x-1/2 flex flex-col items-center gap-2 px-3 w-full max-w-[660px]">
        {/* Playable Keyboard Keycaps (Tap OR Press Keyboard A–;) */}
        <div
          className={`pointer-events-auto flex items-center gap-1 rounded-xl border p-1.5 backdrop-blur-xl max-w-full overflow-x-auto ${
            isDark
              ? "border-white/10 bg-[#111827]/82"
              : "border-[#0F1523]/10 bg-white/85"
          }`}
        >
          {KEY_STRIP.map((k) => {
            const lit = activeKeyCode === k.code;
            return (
              <button
                key={k.code}
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  triggerMusicalKey(k.noteIdx, k.code);
                }}
                className={`flex flex-col items-center justify-center rounded-lg border px-2 sm:px-2.5 py-1.5 font-mono transition-all cursor-pointer shrink-0 ${
                  lit
                    ? "border-[#17ACBA] bg-[#17ACBA] text-white scale-95"
                    : isDark
                      ? "border-white/10 bg-white/[0.04] text-white/80 hover:border-[#17ACBA]/60"
                      : "border-[#0F1523]/10 bg-[#F7F8FA] text-[#0F1523]/80 hover:border-[#17ACBA]/60"
                }`}
              >
                <span className="text-[11px] font-bold leading-none">{k.key}</span>
                <span className="text-[8px] opacity-65 mt-0.5 leading-none">
                  {k.noteName}
                </span>
              </button>
            );
          })}
        </div>

        {/* Visual Physics Mode Selector */}
        <div
          className={`pointer-events-auto flex items-center gap-1 rounded-2xl border p-1.5 shadow-lg backdrop-blur-xl ${
            isDark
              ? "border-white/12 bg-[#111827]/90 text-[#F4F7FA]"
              : "border-[#0F1523]/12 bg-white/92 text-[#0F1523]"
          }`}
        >
          {MODE_OPTIONS.map((opt) => {
            const active = mode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setMode(opt.id);
                  soundEngine.playHoverTick(580);
                }}
                className={`rounded-xl px-3 sm:px-3.5 py-1.5 font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                  active
                    ? "bg-[#17ACBA] text-white"
                    : isDark
                      ? "text-white/65 hover:text-white hover:bg-white/8"
                      : "text-[#0F1523]/65 hover:text-[#0F1523] hover:bg-[#0F1523]/5"
                }`}
              >
                {opt.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={handleClear}
            aria-label="Reset sandbox field"
            title="Clear emitters"
            className={`ml-1 flex h-8 w-8 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
              isDark
                ? "border-white/12 text-white/70 hover:bg-white/10"
                : "border-[#0F1523]/12 text-[#0F1523]/70 hover:bg-[#0F1523]/5"
            }`}
          >
            <HugeiconsIcon icon={RefreshIcon} className="size-3.5" strokeWidth={2} />
          </button>
        </div>
      </div>
    </div>
  );
}
