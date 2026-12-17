import type { DashEngine, DashRenderQualityTier } from "../dash-engine";
import { hexToRgba } from "./color-utils";
import { getCachedFarStrip, getCachedMidStrip } from "./sprite-cache";
import type { ResolvedThemePalette } from "./themes";

export function drawSkyLayer(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  groundScreenY: number,
  palette: ResolvedThemePalette,
  isDark: boolean,
  beat: number,
  progressFrac: number
): void {
  // Always lay an opaque base first so transparent gradient stops never expose underlying buffers
  ctx.fillStyle = isDark ? palette.skyMidDark : palette.skyTopLight;
  ctx.fillRect(0, 0, width, height);

  const gradBottom = Math.max(height, groundScreenY + 120);
  const skyGrad = ctx.createLinearGradient(0, 0, 0, gradBottom);
  if (isDark) {
    const horizonAlpha = 0.08 + progressFrac * 0.05 + beat * 0.03;
    skyGrad.addColorStop(0, palette.skyTopDark);
    skyGrad.addColorStop(0.58, palette.skyMidDark);
    skyGrad.addColorStop(1, hexToRgba(palette.accent, horizonAlpha));
  } else {
    skyGrad.addColorStop(0, palette.skyTopLight);
    skyGrad.addColorStop(0.62, palette.skyMidLight);
    skyGrad.addColorStop(1, hexToRgba(palette.accent, 0.045));
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);
}

export function drawCelestialLayer(
  ctx: CanvasRenderingContext2D,
  engine: DashEngine,
  width: number,
  height: number,
  groundScreenY: number,
  palette: ResolvedThemePalette,
  isDark: boolean,
  beat: number,
  progressFrac: number,
  timeSec: number,
  quality: DashRenderQualityTier
): void {
  const kind = palette.theme.celestialKind;
  const cx =
    kind === "synth-sun" || kind === "tunnel-core"
      ? width * 0.62
      : width * 0.76 - ((engine.cameraX * 0.008) % (width * 0.28));
  const cy =
    kind === "rising-sun"
      ? groundScreenY * (0.64 - progressFrac * 0.36)
      : groundScreenY * 0.34;
  const baseR = Math.min(width, height) * 0.105 + beat * 3.5;

  ctx.save();

  if (kind === "synth-sun") {
    // Outrun horizontal striped sun
    const sunGrad = ctx.createLinearGradient(0, cy - baseR, 0, cy + baseR);
    sunGrad.addColorStop(0, palette.secondary);
    sunGrad.addColorStop(0.55, palette.accent);
    sunGrad.addColorStop(1, isDark ? "#241236" : palette.skyMidLight);

    ctx.beginPath();
    ctx.arc(cx, cy, baseR, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = sunGrad;
    ctx.fillRect(cx - baseR, cy - baseR, baseR * 2, baseR * 2);

    // Synthwave horizontal scan slices
    ctx.fillStyle = isDark ? palette.skyMidDark : palette.skyMidLight;
    for (let s = 1; s <= 5; s++) {
      const sy = cy + (s / 6) * baseR * 0.92;
      const sh = 1.5 + s * 1.1;
      ctx.fillRect(cx - baseR, sy, baseR * 2, sh);
    }
    ctx.restore();
    return;
  }

  if (kind === "tunnel-core") {
    // Converging hyper tunnel rings
    const ringCount = quality === "low" ? 3 : 6;
    for (let r = 0; r < ringCount; r++) {
      const phase = ((timeSec * 0.65 * engine.speedMultiplier + r / ringCount) % 1);
      const rad = 24 + phase * Math.max(width, height) * 0.55;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.strokeStyle = hexToRgba(palette.accent, (1 - phase) * (isDark ? 0.2 : 0.11));
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (kind === "constellation-moon") {
    // Observatory constellation web + crisp lunar crescent
    if (quality !== "low") {
      ctx.strokeStyle = hexToRgba(palette.secondary, isDark ? 0.22 : 0.13);
      ctx.lineWidth = 1;
      const pts: [number, number][] = [
        [width * 0.18, groundScreenY * 0.2],
        [width * 0.27, groundScreenY * 0.28],
        [width * 0.34, groundScreenY * 0.17],
        [width * 0.43, groundScreenY * 0.26],
        [width * 0.52, groundScreenY * 0.18],
      ];
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const [px, py] = pts[i]!;
        const driftY = engine.gravityDirection === -1 ? -6 : 6;
        if (i === 0) ctx.moveTo(px, py + driftY);
        else ctx.lineTo(px, py + driftY);
      }
      ctx.stroke();
      ctx.fillStyle = hexToRgba(palette.accent, isDark ? 0.55 : 0.35);
      for (const [px, py] of pts) {
        const driftY = engine.gravityDirection === -1 ? -6 : 6;
        ctx.beginPath();
        ctx.arc(px, py + driftY, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  if (kind === "abyss-shafts") {
    // Volumetric underwater light shafts pouring down from surface
    const shaftCount = quality === "low" ? 2 : 5;
    for (let i = 0; i < shaftCount; i++) {
      const xTop = ((width * (0.15 + i * 0.2)) - (engine.cameraX * 0.04) % (width * 0.25) + width) % width;
      const sGrad = ctx.createLinearGradient(xTop, 0, xTop + 70, groundScreenY);
      sGrad.addColorStop(0, hexToRgba(palette.accent, isDark ? 0.12 : 0.08));
      sGrad.addColorStop(1, hexToRgba(palette.accent, 0));
      ctx.fillStyle = sGrad;
      ctx.beginPath();
      ctx.moveTo(xTop - 22, 0);
      ctx.lineTo(xTop + 22, 0);
      ctx.lineTo(xTop + 120, groundScreenY);
      ctx.lineTo(xTop + 12, groundScreenY);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (kind === "volcano-gears") {
    // Rotating industrial gears in background for Forge
    if (quality !== "low") {
      const gSpots: [number, number, number][] = [
        [width * 0.25, groundScreenY * 0.28, 36],
        [width * 0.72, groundScreenY * 0.22, 48],
      ];
      ctx.strokeStyle = hexToRgba(palette.accent, isDark ? 0.16 : 0.09);
      ctx.lineWidth = 2;
      for (const [gx, gy, gr] of gSpots) {
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(timeSec * 0.5);
        ctx.beginPath();
        ctx.arc(0, 0, gr, 0, Math.PI * 2);
        ctx.stroke();
        for (let t = 0; t < 8; t++) {
          const a = (t / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * (gr - 4), Math.sin(a) * (gr - 4));
          ctx.lineTo(Math.cos(a) * (gr + 8), Math.sin(a) * (gr + 8));
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    ctx.restore();
    return;
  }

  if (kind === "core-nebula") {
    // Concentric Aura Core contracting geometric rings
    const rCount = quality === "low" ? 2 : 4;
    for (let i = 0; i < rCount; i++) {
      const phase = 1 - ((timeSec * 0.45 + i / rCount) % 1);
      const rad = 18 + phase * Math.min(width, groundScreenY) * 0.4;
      ctx.strokeStyle = hexToRgba(
        i % 2 === 0 ? palette.accent : palette.secondary,
        phase * (isDark ? 0.2 : 0.11)
      );
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (kind === "aurora-eclipse") {
    // Flowing magenta-rose aurora ribbons behind dark eclipse core
    if (quality !== "low") {
      ctx.beginPath();
      for (let x = 0; x <= width; x += 48) {
        const y =
          groundScreenY * 0.24 +
          Math.sin(x * 0.008 + timeSec * 0.9) * 20 +
          Math.cos(x * 0.015 - timeSec * 0.6) * 12;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = hexToRgba(palette.secondary, isDark ? 0.22 : 0.14);
      ctx.lineWidth = 14;
      ctx.lineCap = "round";
      ctx.stroke();
    }
  }

  // Standard soft halo + focal ring (dawn, horizon, prism, constellation moon, aurora)
  const haloColor = kind === "rising-sun" ? palette.secondary : palette.accent;
  const sunGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, baseR * 2.1);
  sunGrad.addColorStop(0, hexToRgba(haloColor, isDark ? 0.2 : 0.13));
  sunGrad.addColorStop(0.55, hexToRgba(palette.accent, 0.045));
  sunGrad.addColorStop(1, hexToRgba(palette.accent, 0));
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, baseR * 2.1, 0, Math.PI * 2);
  ctx.fill();

  if (kind === "prism-halo") {
    ctx.translate(cx, cy);
    ctx.rotate(timeSec * 0.35);
    const d = baseR * 0.72;
    ctx.beginPath();
    ctx.moveTo(0, -d);
    ctx.lineTo(d * 0.75, 0);
    ctx.lineTo(0, d);
    ctx.lineTo(-d * 0.75, 0);
    ctx.closePath();
    ctx.strokeStyle = hexToRgba(palette.accent, isDark ? 0.32 + beat * 0.16 : 0.18);
    ctx.lineWidth = 1.6;
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(cx, cy, baseR * 0.62, 0, Math.PI * 2);
    ctx.strokeStyle = isDark
      ? hexToRgba(haloColor, 0.22 + beat * 0.14)
      : `rgba(15, 21, 35, ${(0.09 + beat * 0.08).toFixed(2)})`;
    ctx.lineWidth = 1.3;
    ctx.stroke();
  }

  ctx.restore();
}

export function drawParallaxLayers(
  ctx: CanvasRenderingContext2D,
  engine: DashEngine,
  width: number,
  groundScreenY: number,
  palette: ResolvedThemePalette,
  isDark: boolean,
  beat: number,
  timeSec: number,
  quality: DashRenderQualityTier
): void {
  // Anchor parallax bottoms below the camera floor (gY) so climbing/flying never exposes a floating seam
  const floorScreenY = groundScreenY - engine.cameraY;
  const farBaseY = Math.max(floorScreenY + 2, groundScreenY - engine.cameraY * 0.14 + 2);
  const midBaseY = Math.max(floorScreenY + 2, groundScreenY - engine.cameraY * 0.26 + 2);

  // Layer 3: Far cached 2048px tile strip (0.09x camera scroll)
  const farStrip = getCachedFarStrip(palette.theme, isDark);
  if (farStrip) {
    const farY = farBaseY - farStrip.height;
    const scroll = ((engine.cameraX * 0.09) % farStrip.width + farStrip.width) % farStrip.width;
    for (let x = -scroll; x < width; x += farStrip.width) {
      ctx.drawImage(farStrip, x, farY);
    }
  }

  // Layer 4: Mid cached 2048px strip (0.24x camera scroll)
  const midStrip = getCachedMidStrip(engine.stage.id, palette.theme, isDark);
  if (midStrip) {
    const midY = midBaseY - midStrip.height;
    const scroll = ((engine.cameraX * 0.24) % midStrip.width + midStrip.width) % midStrip.width;
    for (let x = -scroll; x < width; x += midStrip.width) {
      ctx.drawImage(midStrip, x, midY);
    }
  }

  // Live signature mid-layer animated accents (kept high in sky above jump corridor)
  if (quality !== "low") {
    if (palette.theme.themeId === "deep_current") {
      ctx.save();
      const jCount = 3;
      for (let i = 0; i < jCount; i++) {
        const jx =
          width -
          (((i * 380 + engine.cameraX * 0.16 + timeSec * 10) % (width + 180)) - 60);
        const jy =
          groundScreenY * (0.18 + i * 0.08) + Math.sin(timeSec * 1.6 + i * 2) * 8;
        ctx.beginPath();
        ctx.arc(jx, jy, 9 + beat * 1.2, Math.PI, 0);
        ctx.fillStyle = hexToRgba(palette.accent, isDark ? 0.1 : 0.06);
        ctx.fill();
        ctx.strokeStyle = hexToRgba(palette.secondary, 0.16);
        ctx.lineWidth = 1;
        ctx.stroke();
        for (let t = -1; t <= 1; t++) {
          ctx.beginPath();
          ctx.moveTo(jx + t * 4, jy);
          ctx.lineTo(jx + t * 4 + Math.sin(timeSec * 2.5 + t + i) * 3, jy + 12);
          ctx.stroke();
        }
      }
      ctx.restore();
    } else if (palette.theme.themeId === "prism") {
      ctx.save();
      for (let i = 0; i < 3; i++) {
        const px =
          width - (((i * 420 + engine.cameraX * 0.14) % (width + 180)) - 60);
        const py = groundScreenY * (0.18 + i * 0.08) + Math.sin(timeSec * 1.2 + i) * 6;
        ctx.strokeStyle = hexToRgba(
          i % 2 === 0 ? palette.accent : palette.secondary,
          isDark ? 0.11 : 0.07
        );
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(px - 14, py + 6);
        ctx.lineTo(px + 14, py - 6);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // Smooth full-horizon separation haze (spans past floorScreenY so no horizontal cut appears on high climbs)
  const hazeBottom = Math.max(groundScreenY, floorScreenY) + 40;
  const veilGrad = ctx.createLinearGradient(0, groundScreenY * 0.25, 0, hazeBottom);
  const veilBase = isDark ? palette.skyMidDark : palette.skyTopLight;
  veilGrad.addColorStop(0, hexToRgba(veilBase, 0));
  veilGrad.addColorStop(0.75, hexToRgba(veilBase, isDark ? 0.24 : 0.34));
  veilGrad.addColorStop(1, hexToRgba(veilBase, isDark ? 0.24 : 0.34));
  ctx.fillStyle = veilGrad;
  ctx.fillRect(0, groundScreenY * 0.25, width, hazeBottom - groundScreenY * 0.25);
}

export function drawAmbientParticles(
  ctx: CanvasRenderingContext2D,
  engine: DashEngine,
  width: number,
  groundScreenY: number,
  palette: ResolvedThemePalette,
  isDark: boolean,
  beat: number,
  timeSec: number,
  quality: DashRenderQualityTier
): void {
  const kind = palette.theme.particleKind;
  // Quiet, recessed atmospheric particles kept high in the sky zone above obstacle corridor
  const count = quality === "high" ? 14 : quality === "medium" ? 9 : 5;
  const maxBandH = Math.max(80, groundScreenY * 0.66 - 42);

  ctx.save();
  for (let i = 0; i < count; i++) {
    const seed = i * 97.31;
    const spd = 0.12 + (i % 3) * 0.05;
    const x =
      width -
      (((seed * 19 + engine.cameraX * spd + timeSec * 14) % (width + 80)) - 40);

    let yBase = 42 + ((seed * 23) % maxBandH);
    if (kind === "bubbles") {
      yBase = groundScreenY * 0.72 - ((seed * 27 + timeSec * (18 + (i % 3) * 8)) % maxBandH);
    } else if (kind === "embers") {
      yBase = groundScreenY * 0.72 - ((seed * 31 + timeSec * (22 + (i % 4) * 8)) % maxBandH);
    } else if (kind === "shooting-stars" && engine.gravityDirection === -1) {
      yBase = 42 + ((seed * 29 + timeSec * 18) % maxBandH);
    } else {
      yBase += Math.sin(timeSec * 1.2 + i) * 4;
    }

    if (kind === "birds-dust" && i < 3 && quality !== "low") {
      ctx.strokeStyle = isDark
        ? hexToRgba(palette.secondary, 0.18)
        : "rgba(15, 21, 35, 0.12)";
      ctx.lineWidth = 1.1;
      const flap = Math.sin(timeSec * 4.5 + i) * 2;
      ctx.beginPath();
      ctx.moveTo(x - 5, yBase - flap);
      ctx.lineTo(x, yBase + 1.5);
      ctx.lineTo(x + 5, yBase - flap);
      ctx.stroke();
    } else if (kind === "speed-streaks" || kind === "cloud-streaks") {
      const len =
        kind === "speed-streaks"
          ? 16 + 14 * Math.min(1.5, engine.speedMultiplier)
          : 20 + (i % 3) * 10;
      ctx.strokeStyle = hexToRgba(
        i % 2 === 0 ? palette.accent : palette.secondary,
        isDark ? 0.08 : 0.05
      );
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, yBase);
      ctx.lineTo(x + len, yBase);
      ctx.stroke();
    } else if (kind === "bubbles") {
      ctx.strokeStyle = hexToRgba(palette.accent, isDark ? 0.16 : 0.11);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, yBase, 1.5 + (i % 2) * 0.9, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      const r = 1.0 + (i % 2) * 0.45;
      ctx.fillStyle =
        i % 3 === 0
          ? hexToRgba(palette.accent, 0.1 + beat * 0.05)
          : isDark
            ? "rgba(244, 247, 250, 0.085)"
            : "rgba(15, 21, 35, 0.055)";
      ctx.beginPath();
      ctx.arc(x, yBase, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
