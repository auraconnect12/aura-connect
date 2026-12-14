export type StudioTheme = "paper" | "obsidian";

export type SignalShape = "circle" | "square" | "triangle" | "diamond";

export interface StudioPalette {
  bg: string;
  surface: string;
  gridDot: string;
  gridLine: string;
  ink: string;
  inkMuted: string;
  inkSubtle: string;
  accent: string;
  accentSoft: string;
  accentGlow: string;
  amber: string;
  coral: string;
  routeIdle: string;
  routeActive: string;
  hubFill: string;
  hubBorder: string;
  nodeFill: string;
}

export function getStudioPalette(theme: StudioTheme): StudioPalette {
  if (theme === "obsidian") {
    return {
      bg: "#0B101B",
      surface: "#111827",
      gridDot: "rgba(241, 245, 249, 0.11)",
      gridLine: "rgba(241, 245, 249, 0.055)",
      ink: "#F4F7FA",
      inkMuted: "rgba(244, 247, 250, 0.62)",
      inkSubtle: "rgba(244, 247, 250, 0.24)",
      accent: "#17ACBA",
      accentSoft: "rgba(23, 172, 186, 0.18)",
      accentGlow: "rgba(23, 172, 186, 0.35)",
      amber: "#F59E0B",
      coral: "#FB7185",
      routeIdle: "rgba(244, 247, 250, 0.30)",
      routeActive: "#17ACBA",
      hubFill: "#141D2E",
      hubBorder: "rgba(244, 247, 250, 0.26)",
      nodeFill: "#0F172A",
    };
  }

  return {
    bg: "#F7F8FA",
    surface: "#FFFFFF",
    gridDot: "rgba(15, 21, 35, 0.10)",
    gridLine: "rgba(15, 21, 35, 0.05)",
    ink: "#0F1523",
    inkMuted: "rgba(15, 21, 35, 0.58)",
    inkSubtle: "rgba(15, 21, 35, 0.20)",
    accent: "#17ACBA",
    accentSoft: "rgba(23, 172, 186, 0.13)",
    accentGlow: "rgba(23, 172, 186, 0.28)",
    amber: "#D97706",
    coral: "#E11D48",
    routeIdle: "rgba(15, 21, 35, 0.26)",
    routeActive: "#17ACBA",
    hubFill: "#FFFFFF",
    hubBorder: "rgba(15, 21, 35, 0.22)",
    nodeFill: "#FFFFFF",
  };
}

export function resizeCanvasToDpr(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D
): { width: number; height: number; dpr: number } {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const width = Math.max(1, Math.floor(rect.width));
  const height = Math.max(1, Math.floor(rect.height));

  if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { width, height, dpr };
}

export function dist(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(bx - ax, by - ay);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/** Quadratic Bezier point at t in [0, 1] */
export function quadPoint(
  ax: number,
  ay: number,
  cx: number,
  cy: number,
  bx: number,
  by: number,
  t: number
): { x: number; y: number } {
  const mt = 1 - t;
  return {
    x: mt * mt * ax + 2 * mt * t * cx + t * t * bx,
    y: mt * mt * ay + 2 * mt * t * cy + t * t * by,
  };
}

/** Compute an architectural slight curve control point between two endpoints */
export function getRouteControlPoint(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  bendFactor = 0.14
): { x: number; y: number } {
  const mx = (ax + bx) * 0.5;
  const my = (ay + by) * 0.5;
  const dx = bx - ax;
  const dy = by - ay;
  const len = Math.hypot(dx, dy) || 1;
  // Subtle perpendicular offset for calm transit-map curves
  const nx = -dy / len;
  const ny = dx / len;
  const sign = ax <= bx ? 1 : -1;
  const offset = Math.min(54, len * bendFactor) * sign;
  return { x: mx + nx * offset, y: my + ny * offset };
}

/** Approximate minimum distance from point (px, py) to quadratic bezier */
export function distanceToQuadBezier(
  px: number,
  py: number,
  ax: number,
  ay: number,
  cx: number,
  cy: number,
  bx: number,
  by: number,
  samples = 14
): number {
  let minD = Infinity;
  for (let i = 0; i <= samples; i++) {
    const pt = quadPoint(ax, ay, cx, cy, bx, by, i / samples);
    const d = Math.hypot(px - pt.x, py - pt.y);
    if (d < minD) minD = d;
  }
  return minD;
}

/** Draw clean Swiss-geometric signal glyphs (circle, square, triangle, diamond) */
export function drawSignalGlyph(
  ctx: CanvasRenderingContext2D,
  shape: SignalShape,
  x: number,
  y: number,
  size: number,
  options: {
    fill?: string;
    stroke?: string;
    lineWidth?: number;
  }
): void {
  ctx.save();
  ctx.beginPath();

  if (shape === "circle") {
    ctx.arc(x, y, size, 0, Math.PI * 2);
  } else if (shape === "square") {
    const r = size * 0.88;
    const rad = Math.max(2, size * 0.22);
    ctx.roundRect(x - r, y - r, r * 2, r * 2, rad);
  } else if (shape === "triangle") {
    const h = size * 1.05;
    ctx.moveTo(x, y - h);
    ctx.lineTo(x + h * 0.94, y + h * 0.72);
    ctx.lineTo(x - h * 0.94, y + h * 0.72);
    ctx.closePath();
  } else {
    // Diamond (VIP priority)
    const r = size * 1.08;
    ctx.moveTo(x, y - r);
    ctx.lineTo(x + r, y);
    ctx.lineTo(x, y + r);
    ctx.lineTo(x - r, y);
    ctx.closePath();
  }

  if (options.fill) {
    ctx.fillStyle = options.fill;
    ctx.fill();
  }
  if (options.stroke) {
    ctx.strokeStyle = options.stroke;
    ctx.lineWidth = options.lineWidth ?? 1.8;
    ctx.lineJoin = "round";
    ctx.stroke();
  }

  ctx.restore();
}

export const SHAPE_META: Record<
  SignalShape,
  { label: string; channel: string; symbol: string }
> = {
  circle: { label: "Voice", channel: "Voice & Concierge", symbol: "○" },
  square: { label: "Chat", channel: "Omnichannel Chat", symbol: "□" },
  triangle: { label: "Tech", channel: "Tier-2 Diagnostics", symbol: "△" },
  diamond: { label: "VIP", channel: "Priority Concierge", symbol: "◇" },
};
