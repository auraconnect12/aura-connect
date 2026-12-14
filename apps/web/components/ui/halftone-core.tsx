"use client";

import * as React from "react";
import { hwfHex, hwfStep, hwfWarmth } from "@/components/ui/halftone-wordmark-footer";
import { cn } from "@workspace/ui/lib/utils";

function readCssHex(el: HTMLElement | null, varName: string, fallback: string) {
  if (!el || typeof window === "undefined") return fallback;
  const val = getComputedStyle(el).getPropertyValue(varName).trim();
  return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(val) ? val : fallback;
}

/**
 * Interactive Halftone Nexus Core — reuses the footer's damped spring-physics
 * (hwfStep / hwfWarmth + click shockwave ripple) arranged as a 3D-shaded halftone
 * globe/nexus field with crisp cyan deflection glow on pointer hover and click.
 */
export function InteractiveHalftoneCore({
  size = 340,
  dotGap = 8,
  radius = 84,
  className,
}: {
  size?: number;
  dotGap?: number;
  radius?: number;
  className?: string;
}) {
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  React.useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dpr = 1;
    let px = -1e5;
    let py = -1e5;
    let ring = { x: 0, y: 0, t: -1 };
    let raf = 0;

    // Flat buffer per dot: [x, y, vx, vy, hx, hy, baseR, sphereDepth]
    let dots = new Float32Array(0);
    let count = 0;

    const layout = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);

      const cx = size / 2;
      const cy = size / 2;
      const outerR = size * 0.43;
      const gap = Math.max(5, dotGap);
      const cols = Math.ceil(size / gap);
      const rows = Math.ceil(size / gap);
      const buf: number[] = [];

      for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
          const hx = gx * gap + gap / 2;
          const hy = gy * gap + gap / 2;
          const dx = hx - cx;
          const dy = hy - cy;
          const dist = Math.hypot(dx, dy);

          // Main halftone sphere silhouette + subtle fading equatorial halo band
          if (dist > outerR * 1.12) continue;

          const normR = dist / outerR;
          let coverage = 0;
          let sphereDepth = 0;

          if (normR <= 1) {
            const z = Math.sqrt(Math.max(0, 1 - normR * normR));
            sphereDepth = z;
            // Top-left directional lighting shading on the halftone sphere
            const lx = (dx / outerR) * -0.45 + (dy / outerR) * -0.45 + z * 0.72;
            const shade = Math.max(0.18, Math.min(1, 0.36 + lx * 0.52));
            // Carve subtle concentric orbital bands inside the halftone pattern
            const latWave = Math.abs(Math.sin(normR * Math.PI * 3.2)) * 0.22;
            coverage = Math.max(0.12, Math.min(0.95, shade - latWave));
          } else {
            // Soft dotted outer corona ring
            const fade = 1 - (normR - 1) / 0.12;
            coverage = Math.max(0, fade * 0.26);
          }

          const baseR = Math.sqrt(coverage) * gap * 0.44;
          if (baseR < 0.55) continue;

          buf.push(hx, hy, 0, 0, hx, hy, baseR, sphereDepth);
        }
      }

      dots = new Float32Array(buf);
      count = buf.length / 8;
    };

    const draw = (now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      const forestHex = readCssHex(root, "--forest", "#0F1523");
      const primaryHex = readCssHex(root, "--primary", "#17ACBA");
      const ink = hwfHex(forestHex) || [15, 21, 35];
      const warm = hwfHex(primaryHex) || [23, 172, 186];
      const [inkR, inkG, inkB] = ink;
      const [warmR, warmG, warmB] = warm;

      const r = !reduced ? radius : 0;
      const ringAge = ring.t < 0 ? 1e9 : Math.max(0, now - ring.t);
      const ringR = ringAge * 0.55;
      const span = Math.max(12, r * 0.42);

      // Gentle ambient breathing phase across sphere dots
      const tSec = now * 0.0014;

      for (let i = 0; i < count; i++) {
        const j = i * 8;
        let x = dots[j] ?? 0;
        let y = dots[j + 1] ?? 0;
        let vx = dots[j + 2] ?? 0;
        let vy = dots[j + 3] ?? 0;
        const hx = dots[j + 4] ?? 0;
        const hy = dots[j + 5] ?? 0;
        const baseR = dots[j + 6] ?? 1;
        const depth = dots[j + 7] ?? 0;

        if (!reduced) {
          if (ringAge < 850) {
            const dx = hx - ring.x;
            const dy = hy - ring.y;
            const d = Math.hypot(dx, dy) + 0.001;
            const band = 1 - Math.min(1, Math.abs(d - ringR) / 28);
            if (band > 0) {
              const f = band * 3.4 * (1 - ringAge / 850);
              vx += (dx / d) * f;
              vy += (dy / d) * f;
            }
          }

          const [nextX = hx, nextY = hy, nextVx = 0, nextVy = 0] = hwfStep(
            x,
            y,
            vx,
            vy,
            hx,
            hy,
            px,
            py,
            r
          );
          x = nextX;
          y = nextY;
          vx = nextVx;
          vy = nextVy;
          dots[j] = x;
          dots[j + 1] = y;
          dots[j + 2] = vx;
          dots[j + 3] = vy;
        }

        const wMix = hwfWarmth(x, y, hx, hy, span);
        // Subtle ambient cyan shimmer near equator bands + warm Mix on pointer displacement
        const waveGlow = depth > 0.25 ? Math.max(0, Math.sin(hx * 0.035 + hy * 0.02 - tSec) * 0.22) : 0;
        const colorT = Math.min(1, wMix * 0.92 + waveGlow);

        const cr = Math.round(inkR + (warmR - inkR) * colorT);
        const cg = Math.round(inkG + (warmG - inkG) * colorT);
        const cb = Math.round(inkB + (warmB - inkB) * colorT);
        const alpha = Math.min(0.95, 0.25 + depth * 0.65 + wMix * 0.25);

        ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, baseR * (1 + wMix * 0.18), 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(draw);
    };

    const setPointer = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      px = ((clientX - rect.left) / rect.width) * size;
      py = ((clientY - rect.top) / rect.height) * size;
    };

    const onMove = (e: PointerEvent) => setPointer(e.clientX, e.clientY);
    const onLeave = () => {
      px = -1e5;
      py = -1e5;
    };
    const onDown = (e: PointerEvent) => {
      setPointer(e.clientX, e.clientY);
      ring = { x: px, y: py, t: performance.now() };
    };

    layout();
    raf = requestAnimationFrame(draw);

    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("pointerdown", onDown);

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerdown", onDown);
    };
  }, [size, dotGap, radius]);

  return (
    <div
      ref={rootRef}
      style={{ width: size, height: size }}
      className={cn("relative select-none", className)}
    >
      <canvas
        ref={canvasRef}
        aria-label="Interactive Aura Halftone Operations Core — hover or click to ripple"
        className="block w-full h-full cursor-pointer touch-none"
      />
    </div>
  );
}

export default InteractiveHalftoneCore;
