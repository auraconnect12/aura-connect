import type { DashStageId, StageTheme } from "../levels/types";
import { hexToRgba } from "./color-utils";

const STRIP_W = 2048;
const STRIP_H = 260;

const farStripCache = new Map<string, HTMLCanvasElement>();
const midStripCache = new Map<string, HTMLCanvasElement>();
const glowStampCache = new Map<string, HTMLCanvasElement>();

function createOffscreen(w: number, h: number): HTMLCanvasElement | null {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

/**
 * Tileable 2048px offscreen mountain/skyline/crystal strip (Section 8.6).
 * Drawn once per theme+polarity and blitted cleanly with drawImage().
 */
export function getCachedFarStrip(
  theme: StageTheme,
  isDark: boolean
): HTMLCanvasElement | null {
  const key = `${theme.themeId}:${isDark ? "d" : "l"}`;
  const existing = farStripCache.get(key);
  if (existing) return existing;

  const canvas = createOffscreen(STRIP_W, STRIP_H);
  if (!canvas) return null;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const fill = isDark ? theme.mountainDark : theme.mountainLight;
  const ridge = isDark
    ? hexToRgba(theme.accent, 0.085)
    : "rgba(15, 21, 35, 0.055)";
  const baseY = STRIP_H;

  if (theme.themeId === "horizon") {
    // Architectural city skyline strip (recessed height & muted lines so foreground stands out)
    const count = 24;
    const step = STRIP_W / count;
    ctx.fillStyle = fill;
    ctx.strokeStyle = ridge;
    ctx.lineWidth = 1;
    for (let i = 0; i < count; i++) {
      const x = i * step;
      const w = step * 0.78;
      const h = 50 + ((i * 53) % 75);
      ctx.fillRect(x, baseY - h, w, h);
      ctx.strokeRect(x, baseY - h, w, h);
    }
  } else if (theme.themeId === "prism") {
    // Softly faceted crystal silhouettes
    const count = 16;
    const step = STRIP_W / count;
    for (let i = 0; i < count; i++) {
      const x = i * step;
      const midX = x + step * 0.5;
      const peak = baseY - (62 + ((i * 67) % 80));
      ctx.beginPath();
      ctx.moveTo(x - 10, baseY);
      ctx.lineTo(midX - 8, peak + 16);
      ctx.lineTo(midX, peak);
      ctx.lineTo(midX + 16, peak + 22);
      ctx.lineTo(x + step + 10, baseY);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = ridge;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  } else if (theme.themeId === "velocity") {
    const count = 16;
    const step = STRIP_W / count;
    ctx.fillStyle = fill;
    ctx.strokeStyle = ridge;
    ctx.lineWidth = 1;
    for (let i = 0; i < count; i++) {
      const x = i * step;
      const h = 48 + ((i * 41) % 62);
      ctx.beginPath();
      ctx.moveTo(x, baseY);
      ctx.lineTo(x + step * 0.55, baseY - h);
      ctx.lineTo(x + step, baseY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else if (theme.themeId === "apex") {
    // Recessed obsidian horizon ridge
    const count = 16;
    const step = STRIP_W / count;
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    for (let i = 0; i < count; i++) {
      const x = i * step;
      const h = 62 + ((i * 71) % 78);
      ctx.lineTo(x + step * 0.35, baseY - h * 0.65);
      ctx.lineTo(x + step * 0.6, baseY - h);
      ctx.lineTo(x + step, baseY - 22);
    }
    ctx.lineTo(STRIP_W, baseY);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = ridge;
    ctx.lineWidth = 1;
    ctx.stroke();
  } else {
    // Smooth quiet harmonic mountain silhouette (periodic at 2048px)
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    const segments = 32;
    const segW = STRIP_W / segments;
    for (let i = 0; i <= segments; i++) {
      const ang = (i / segments) * Math.PI * 2;
      const h =
        58 +
        Math.sin(ang * 3 + 0.5) * 22 +
        Math.cos(ang * 5 - 0.8) * 16 +
        Math.sin(ang * 8) * 9;
      ctx.lineTo(i * segW, baseY - h);
    }
    ctx.lineTo(STRIP_W, baseY);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = ridge;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  farStripCache.set(key, canvas);
  return canvas;
}

/**
 * Tileable 2048px mid-ground architectural silhouettes (lighthouses, glass towers, domes, pyramids, kelp, pylons).
 */
export function getCachedMidStrip(
  stageId: DashStageId,
  theme: StageTheme,
  isDark: boolean
): HTMLCanvasElement | null {
  const key = `${theme.themeId}:${stageId}:${isDark ? "d" : "l"}`;
  const existing = midStripCache.get(key);
  if (existing) return existing;

  const canvas = createOffscreen(STRIP_W, STRIP_H);
  if (!canvas) return null;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const baseY = STRIP_H;
  const bodyColor = isDark
    ? hexToRgba(theme.mountainDark, 0.34)
    : "rgba(15, 21, 35, 0.022)";
  const lineColor = isDark
    ? hexToRgba(theme.accent, 0.075)
    : "rgba(15, 21, 35, 0.045)";

  const slots = 8;
  const spacing = STRIP_W / slots;

  for (let i = 0; i < slots; i++) {
    const x = i * spacing + 45;
    const h = 58 + ((i * 37) % 62);

    if (theme.themeId === "dawn") {
      if (i % 4 === 0) {
        ctx.fillStyle = bodyColor;
        ctx.beginPath();
        ctx.moveTo(x + 8, baseY);
        ctx.lineTo(x + 14, baseY - 108);
        ctx.lineTo(x + 28, baseY - 108);
        ctx.lineTo(x + 34, baseY);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = hexToRgba(theme.secondary, 0.28);
        ctx.fillRect(x + 16, baseY - 115, 10, 7);
      } else {
        ctx.fillStyle = bodyColor;
        ctx.fillRect(x, baseY - 36, 76, 8);
        ctx.fillRect(x + 12, baseY - 36, 6, 36);
        ctx.fillRect(x + 56, baseY - 36, 6, 36);
      }
    } else if (theme.themeId === "horizon") {
      const tw = 48 + ((i * 13) % 20);
      const th = 72 + ((i * 41) % 65);
      ctx.fillStyle = bodyColor;
      ctx.fillRect(x, baseY - th, tw, th);
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 1;
      ctx.strokeRect(x, baseY - th, tw, th);
    } else if (theme.themeId === "inversion") {
      const dw = 68;
      ctx.fillStyle = bodyColor;
      ctx.fillRect(x, baseY - 52, dw, 52);
      ctx.beginPath();
      ctx.arc(x + dw * 0.5, baseY - 52, dw * 0.44, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 1;
      ctx.stroke();
    } else if (theme.themeId === "neon_grid") {
      const pw = 96;
      const ph = 54 + ((i * 29) % 42);
      ctx.beginPath();
      ctx.moveTo(x, baseY);
      ctx.lineTo(x + pw * 0.5, baseY - ph);
      ctx.lineTo(x + pw, baseY);
      ctx.closePath();
      ctx.fillStyle = bodyColor;
      ctx.fill();
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 1;
      ctx.stroke();
    } else if (theme.themeId === "deep_current") {
      ctx.strokeStyle = isDark
        ? hexToRgba(theme.accent, 0.08)
        : "rgba(15, 21, 35, 0.04)";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x + 20, baseY);
      ctx.bezierCurveTo(x + 8, baseY - h * 0.35, x + 32, baseY - h * 0.7, x + 16, baseY - h);
      ctx.stroke();
    } else {
      const pw = 32 + ((i * 19) % 22);
      ctx.fillStyle = bodyColor;
      ctx.fillRect(x, baseY - h, pw, h);
    }
  }

  midStripCache.set(key, canvas);
  return canvas;
}

/**
 * Cached 64x64 radial glow stamp to replace expensive per-frame `ctx.shadowBlur`.
 */
export function getCachedGlowStamp(hexColor: string): HTMLCanvasElement | null {
  const existing = glowStampCache.get(hexColor);
  if (existing) return existing;

  const size = 64;
  const canvas = createOffscreen(size, size);
  if (!canvas) return null;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const r = size * 0.5;
  const grad = ctx.createRadialGradient(r, r, 2, r, r, r);
  grad.addColorStop(0, hexToRgba(hexColor, 0.55));
  grad.addColorStop(0.45, hexToRgba(hexColor, 0.18));
  grad.addColorStop(1, hexToRgba(hexColor, 0));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  glowStampCache.set(hexColor, canvas);
  return canvas;
}
