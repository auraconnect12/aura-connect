import type { StudioTheme } from "../../engine/canvas-utils";
import {
  CEILING_Y,
  type DashEngine,
  ORB_TRIGGER_RADIUS,
  PLAYER_SIZE,
  TILE_SIZE,
} from "./dash-engine";
import {
  computeFadingBlockAlpha,
  computeMovingSawRow,
} from "./engine/collision";
import { COIN_TRIGGER_RADIUS, MINI_SCALE } from "./engine/constants";

// Cached browser Image singleton for the official Aura Dash SVG emblem
let auraIconImg: HTMLImageElement | null = null;
let auraIconReady = false;

function getAuraDashIcon(): HTMLImageElement | null {
  if (typeof window === "undefined") return null;
  if (!auraIconImg) {
    const img = new window.Image();
    img.onload = () => {
      auraIconReady = true;
    };
    img.src = "/aura-dash-icon.svg";
    auraIconImg = img;
  }
  return auraIconReady ? auraIconImg : null;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return `rgba(23, 172, 186, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
}

export function renderDashCanvas(
  ctx: CanvasRenderingContext2D,
  engine: DashEngine,
  width: number,
  height: number,
  theme: StudioTheme,
  timeSec: number
): void {
  const isDark = theme === "obsidian";
  const biome = engine.activeBiome;
  const accent = biome.accent;
  const reducedMotion = engine.settings.reducedMotion;
  const beat = reducedMotion ? 0 : engine.beatPulse;
  const isLowQuality =
    engine.settings.quality === "low" ||
    (engine.settings.quality === "auto" && engine.fpsEstimate < 42);
  const viewScale = Math.max(0.85, Math.min(1.0, engine.settings.viewScale));

  const progressFrac =
    engine.stage.lengthCols > 0
      ? Math.min(1, engine.playerX / (engine.stage.lengthCols * TILE_SIZE))
      : (engine.elapsedSeconds * 0.015) % 1;

  const groundScreenY = Math.round(height * 0.75);
  const playerScreenAnchorX = Math.round(
    width < 640 ? width * 0.24 : Math.min(310, width * 0.26)
  );

  let shakeX = 0;
  let shakeY = 0;
  if (!reducedMotion && engine.shakeTime > 0) {
    const mag = engine.shakeIntensity * (engine.shakeTime / 0.22);
    shakeX = (Math.random() - 0.5) * mag * 2;
    shakeY = (Math.random() - 0.5) * mag * 2;
  }

  const worldToScreenX = (wx: number) =>
    playerScreenAnchorX + (wx - engine.cameraX) + shakeX;
  const worldToScreenY = (wy: number) =>
    groundScreenY + (wy - engine.cameraY) + shakeY;

  // ── 1. Light, Airy Atmospheric Sky Gradient (Zero Heavy Corner Wash) ─
  const skyGrad = ctx.createLinearGradient(0, 0, 0, groundScreenY);
  if (isDark) {
    const horizonAlpha = 0.06 + progressFrac * 0.05 + beat * 0.04;
    skyGrad.addColorStop(0, biome.skyTopDark);
    skyGrad.addColorStop(0.65, biome.skyMidDark);
    skyGrad.addColorStop(1, hexToRgba(accent, horizonAlpha));
  } else {
    skyGrad.addColorStop(0, biome.skyTopLight);
    skyGrad.addColorStop(0.7, biome.skyMidLight);
    skyGrad.addColorStop(1, hexToRgba(accent, 0.075));
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle Celestial Halo Disc
  const sunX = width * 0.76 - ((engine.cameraX * 0.012) % (width * 0.3));
  const sunY = groundScreenY * 0.32;
  const sunR = Math.min(width, height) * 0.1 + beat * 4;
  const sunGrad = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, sunR * 2.1);
  sunGrad.addColorStop(0, hexToRgba(accent, isDark ? 0.14 : 0.11));
  sunGrad.addColorStop(0.55, hexToRgba(accent, 0.035));
  sunGrad.addColorStop(1, hexToRgba(accent, 0));
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR * 2.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR * 0.62, 0, Math.PI * 2);
  ctx.strokeStyle = isDark
    ? hexToRgba(accent, 0.18 + beat * 0.15)
    : `rgba(15, 21, 35, ${(0.09 + beat * 0.08).toFixed(2)})`;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();

  // ── 2. Parallax Layer 1: Far Faceted Mountains (0.10x) ────────────
  drawMountainRange(
    ctx,
    width,
    groundScreenY - engine.cameraY * 0.14,
    engine.cameraX * 0.1,
    isDark ? biome.mountainDark : biome.mountainLight,
    isDark ? hexToRgba(accent, 0.12) : "rgba(15, 21, 35, 0.06)",
    125,
    205
  );

  // ── 3. Parallax Layer 2: Architectural Monoliths (0.26x) ──────────
  drawArchitecturalPillars(
    ctx,
    width,
    groundScreenY - engine.cameraY * 0.28,
    engine.cameraX * 0.26,
    isDark,
    beat,
    accent
  );

  // ── 4. Parallax Layer 3: Floating Dust Motes & Speed Streaks ──────
  ctx.save();
  const dustCount = isLowQuality ? 10 : 30;
  for (let i = 0; i < dustCount; i++) {
    const seed = i * 97.31;
    const speedFactor = 0.18 + (i % 4) * 0.08;
    const mx =
      width -
      (((seed * 19 + engine.cameraX * speedFactor + timeSec * 14) % (width + 80)) - 40);
    const my =
      45 +
      ((seed * 23) % Math.max(120, groundScreenY - 95)) +
      Math.sin(timeSec * 1.4 + i) * 5;
    const mr = 1.05 + (i % 3) * 0.55;
    ctx.fillStyle =
      i % 3 === 0
        ? hexToRgba(accent, 0.22 + beat * 0.18)
        : isDark
          ? "rgba(244, 247, 250, 0.15)"
          : "rgba(15, 21, 35, 0.09)";
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
  }

  if (engine.speedMultiplier >= 1.18 && engine.status === "playing") {
    ctx.strokeStyle = hexToRgba(accent, engine.speedMultiplier >= 1.38 ? 0.34 : 0.22);
    ctx.lineWidth = engine.speedMultiplier >= 1.38 ? 1.8 : 1.2;
    for (let s = 0; s < 12; s++) {
      const sy = 75 + ((s * 67) % Math.max(120, groundScreenY - 120));
      const len = 52 + (s % 3) * 32;
      const sx =
        width -
        (((s * 211 + engine.cameraX * 1.45) % (width + len + 120)) - len);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + len, sy);
      ctx.stroke();
    }
  }
  ctx.restore();

  const viewLeft = -playerScreenAnchorX * (1 / viewScale - 1) - 80;
  const viewRight =
    playerScreenAnchorX + (width - playerScreenAnchorX) / viewScale + 120;
  const viewWidth = viewRight - viewLeft;

  ctx.save();
  if (viewScale < 0.999) {
    ctx.translate(playerScreenAnchorX, groundScreenY);
    ctx.scale(viewScale, viewScale);
    ctx.translate(-playerScreenAnchorX, -groundScreenY);
  }

  // ── 5. Beveled Ground Floor Plane + 3D Perspective Grid ───────────
  const gY = worldToScreenY(0);
  const floorSpanH = (height - gY) / viewScale + 140;
  const floorGrad = ctx.createLinearGradient(0, gY, 0, gY + floorSpanH);
  if (isDark) {
    floorGrad.addColorStop(0, "#10192D");
    floorGrad.addColorStop(1, "#070B14");
  } else {
    floorGrad.addColorStop(0, "#0F1523");
    floorGrad.addColorStop(1, "#182238");
  }
  ctx.fillStyle = floorGrad;
  ctx.fillRect(viewLeft, gY, viewWidth, floorSpanH);

  ctx.save();
  ctx.beginPath();
  ctx.rect(viewLeft, gY, viewWidth, floorSpanH);
  ctx.clip();

  const floorGridStep = TILE_SIZE * 1.5;
  const scrollOffset = ((engine.cameraX % floorGridStep) + floorGridStep) % floorGridStep;
  ctx.strokeStyle = hexToRgba(accent, 0.16 + beat * 0.09);
  ctx.lineWidth = 1;

  for (
    let gx = viewLeft - scrollOffset - floorGridStep;
    gx < viewRight + floorGridStep * 2;
    gx += floorGridStep
  ) {
    ctx.beginPath();
    ctx.moveTo(gx, gY);
    ctx.lineTo(gx - 56, gY + floorSpanH);
    ctx.stroke();
  }

  [22, 54, 102, 168].forEach((offset, idx) => {
    ctx.strokeStyle = `rgba(244, 247, 250, ${(0.08 - idx * 0.016).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(viewLeft, gY + offset);
    ctx.lineTo(viewRight, gY + offset);
    ctx.stroke();
  });

  const pSize = engine.miniFlag ? PLAYER_SIZE * MINI_SCALE : PLAYER_SIZE;
  const playerColNow = engine.playerX / TILE_SIZE;

  if (engine.status !== "crashed") {
    const px = worldToScreenX(engine.playerX + pSize * 0.5);
    const heightAboveFloor = Math.max(0, -(engine.playerY + pSize));
    const reflAlpha = Math.max(0.04, 0.3 - heightAboveFloor / 380);
    const reflW = Math.max(12, pSize * 0.9 - heightAboveFloor * 0.05);
    ctx.fillStyle = hexToRgba(accent, reflAlpha);
    ctx.beginPath();
    ctx.ellipse(px, gY + 12, reflW * 0.65, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Floor glowing horizon rail
  ctx.fillStyle = accent;
  ctx.fillRect(viewLeft, gY - 1.5, viewWidth, 3);

  // ── 6. Sleek Architectural Ceiling Girder Rail (ZERO Black Curtain!) ─
  // Drawn cleanly as an 18px suspended truss beam right at CEILING_Y, fading smoothly by distance!
  let ceilingVisibility =
    engine.gravityDirection === -1 || engine.vehicleMode === "ship" ? 1 : 0;

  if (ceilingVisibility < 1) {
    let minAheadCols = Infinity;
    for (const o of engine.objects) {
      if (
        o.flipped ||
        o.type === "portal_gravity_flip" ||
        o.type === "portal_ship" ||
        o.row >= 5.2
      ) {
        const dCols = o.col - engine.playerX / TILE_SIZE;
        if (dCols > -14 && dCols < 34) {
          const absDist = Math.max(0, dCols);
          if (absDist < minAheadCols) minAheadCols = absDist;
        }
      }
    }
    if (minAheadCols < 34) {
      ceilingVisibility = Math.max(
        ceilingVisibility,
        minAheadCols <= 18 ? 1 : 1 - (minAheadCols - 18) / 16
      );
    }
  }

  const cY = worldToScreenY(CEILING_Y);
  if (ceilingVisibility > 0.02 && cY > 24) {
    ctx.save();
    ctx.globalAlpha = ceilingVisibility;
    const beamH = 16;
    const railColor = engine.gravityDirection === -1 ? "#38BDF8" : accent;

    // Suspended architectural girder body (16px tall only — sky & HUD stay 100% open!)
    ctx.fillStyle = isDark ? "rgba(15, 23, 42, 0.92)" : "#0F1523";
    ctx.fillRect(viewLeft, cY - beamH, viewWidth, beamH);

    // Subtle moving diagonal truss ticks along the girder
    const trussStep = 36;
    const trussOff = ((engine.cameraX % trussStep) + trussStep) % trussStep;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    ctx.lineWidth = 1;
    for (let tx = viewLeft - trussOff; tx < viewRight + trussStep; tx += trussStep) {
      ctx.beginPath();
      ctx.moveTo(tx, cY - beamH + 2);
      ctx.lineTo(tx + 14, cY - 2);
      ctx.stroke();
    }

    // Crisp underside contact rail
    ctx.fillStyle = railColor;
    ctx.fillRect(viewLeft, cY - 2, viewWidth, 2.5);
    ctx.restore();
  }

  // Best Progress Flag
  if (engine.stage.lengthCols > 0 && engine.bestPct > 3 && engine.bestPct < 100) {
    const bestX = worldToScreenX(
      (engine.bestPct / 100) * engine.stage.lengthCols * TILE_SIZE
    );
    if (bestX > viewLeft - 40 && bestX < viewRight + 40) {
      ctx.save();
      ctx.setLineDash([4, 5]);
      ctx.strokeStyle = hexToRgba(accent, 0.45);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(bestX, gY - 140);
      ctx.lineTo(bestX, gY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = accent;
      ctx.font = '600 10px "Geist Mono", ui-monospace, monospace';
      ctx.textAlign = "center";
      ctx.fillText(`BEST ${engine.bestPct}%`, bestX, gY - 148);
      ctx.restore();
    }
  }

  // ── 7. Stage Finish Gate (100%) ───────────────────────────────────
  if (engine.stage.lengthCols > 0) {
    const finishX = worldToScreenX(engine.stage.lengthCols * TILE_SIZE);
    if (finishX > viewLeft - 120 && finishX < viewRight + 120) {
      ctx.save();
      const gateGrad = ctx.createLinearGradient(finishX - 42, 0, finishX + 42, 0);
      gateGrad.addColorStop(0, hexToRgba(accent, 0));
      gateGrad.addColorStop(0.5, hexToRgba(accent, 0.34));
      gateGrad.addColorStop(1, hexToRgba(accent, 0));
      ctx.fillStyle = gateGrad;
      ctx.fillRect(finishX - 42, Math.max(0, cY), 84, gY - Math.max(0, cY));

      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(finishX, Math.max(0, cY));
      ctx.lineTo(finishX, gY);
      ctx.stroke();

      ctx.fillStyle = isDark ? "#F4F7FA" : "#0F1523";
      ctx.font = '700 11px "Geist Mono", ui-monospace, monospace';
      ctx.textAlign = "center";
      ctx.fillText("100% FINISH", finishX, gY - 190);
      ctx.restore();
    }
  }

  // ── 8. Render All World Objects ───────────────────────────────────
  for (const obj of engine.objects) {
    const wx = obj.col * TILE_SIZE;
    const ow = (obj.w ?? 1) * TILE_SIZE;
    const oh = (obj.h ?? 1) * TILE_SIZE;
    const sx = worldToScreenX(wx);
    if (sx > viewRight) break;
    if (sx + ow < viewLeft) continue;

    const effRow =
      obj.type === "saw_moving"
        ? computeMovingSawRow(obj, engine.elapsedSeconds, engine.stage.bpm)
        : obj.row;
    const sBottom = worldToScreenY(-effRow * TILE_SIZE);
    const sTop = sBottom - oh;

    if (obj.type === "block" || obj.type === "fading_block") {
      const fadeAlpha =
        obj.type === "fading_block"
          ? computeFadingBlockAlpha(
              obj,
              playerColNow,
              engine.elapsedSeconds,
              engine.stage.bpm
            )
          : 1;
      ctx.save();
      ctx.globalAlpha = fadeAlpha;
      ctx.fillStyle = isDark ? "#17223B" : "#141D30";
      ctx.beginPath();
      ctx.roundRect(sx + 1, sTop + 1, ow - 2, oh - 2, 5);
      ctx.fill();

      ctx.strokeStyle =
        obj.type === "fading_block" && fadeAlpha < 0.55
          ? hexToRgba("#A855F7", 0.75)
          : "rgba(244, 247, 250, 0.14)";
      if (obj.type === "fading_block" && fadeAlpha < 0.7) {
        ctx.setLineDash([4, 4]);
      }
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.clip();
      const tilesX = Math.max(1, Math.floor(obj.w ?? 1));
      ctx.strokeStyle = hexToRgba(
        obj.type === "fading_block" ? "#A855F7" : accent,
        0.24
      );
      ctx.lineWidth = 1;
      for (let tx = 0; tx < tilesX; tx++) {
        ctx.strokeRect(
          sx + tx * TILE_SIZE + 9,
          sTop + 9,
          TILE_SIZE - 18,
          Math.max(8, Math.min(oh, TILE_SIZE) - 18)
        );
      }

      ctx.fillStyle = obj.type === "fading_block" ? "#A855F7" : accent;
      ctx.fillRect(sx + 3, sTop + 1, ow - 6, 3);
      if (engine.gravityDirection === -1) {
        ctx.fillStyle = "#38BDF8";
        ctx.fillRect(sx + 3, sBottom - 4, ow - 6, 3);
      }
      ctx.restore();
    } else if (obj.type === "slope_up" || obj.type === "slope_down") {
      ctx.save();
      ctx.beginPath();
      if (!obj.flipped) {
        if (obj.type === "slope_up") {
          ctx.moveTo(sx, sBottom);
          ctx.lineTo(sx + ow, sTop);
          ctx.lineTo(sx + ow, sBottom);
        } else {
          ctx.moveTo(sx, sTop);
          ctx.lineTo(sx + ow, sBottom);
          ctx.lineTo(sx, sBottom);
        }
      } else {
        if (obj.type === "slope_up") {
          ctx.moveTo(sx, sTop);
          ctx.lineTo(sx + ow, sTop);
          ctx.lineTo(sx + ow, sBottom);
        } else {
          ctx.moveTo(sx, sTop);
          ctx.lineTo(sx + ow, sTop);
          ctx.lineTo(sx, sBottom);
        }
      }
      ctx.closePath();
      ctx.fillStyle = isDark ? "#17223B" : "#141D30";
      ctx.fill();
      ctx.strokeStyle = obj.flipped ? "#38BDF8" : accent;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    } else if (obj.type === "sawblade" || obj.type === "saw_moving") {
      if (obj.type === "saw_moving" && obj.moveAmp) {
        const railCenterX = sx + ow * 0.5;
        const railMinY = worldToScreenY(-(obj.row + obj.moveAmp) * TILE_SIZE) - oh * 0.5;
        const railMaxY = worldToScreenY(-(obj.row - obj.moveAmp) * TILE_SIZE) - oh * 0.5;
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = "rgba(244, 63, 94, 0.35)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(railCenterX, railMinY);
        ctx.lineTo(railCenterX, railMaxY);
        ctx.stroke();
        ctx.restore();
      }
      // Spinning 10-tooth Architectural Sawblade
      ctx.save();
      const cx = sx + ow * 0.5;
      const cy = sBottom - oh * 0.5;
      const rOuter = Math.min(ow, oh) * 0.48;
      const rInner = rOuter * 0.68;
      const teeth = 10;

      ctx.translate(cx, cy);
      ctx.rotate(timeSec * 5.2);

      // Subtle danger halo
      ctx.beginPath();
      ctx.arc(0, 0, rOuter + 4, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(244, 63, 94, 0.28)";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Notched saw polygon
      ctx.beginPath();
      for (let i = 0; i < teeth * 2; i++) {
        const ang = (i / (teeth * 2)) * Math.PI * 2;
        const rad = i % 2 === 0 ? rOuter : rInner;
        const px = Math.cos(ang) * rad;
        const py = Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = isDark ? "#0A0F1D" : "#0F1523";
      ctx.fill();
      ctx.strokeStyle = "#FB7185";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Center mechanical hub ring
      ctx.beginPath();
      ctx.arc(0, 0, rInner * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = "#17ACBA";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0, rInner * 0.22, 0, Math.PI * 2);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();

      ctx.restore();
    } else if (
      obj.type === "spike" ||
      obj.type === "spike_mini" ||
      obj.type === "fake_spike"
    ) {
      ctx.save();
      const isFake = obj.type === "fake_spike";
      const midX = sx + ow * 0.5;
      const baseLine = obj.flipped ? sTop : sBottom;
      const tipInset = obj.type === "spike_mini" ? 2 : 4;
      const tipY = obj.flipped ? sBottom - tipInset : sTop + tipInset;
      const tipDotY = obj.flipped ? sBottom - 6 : sTop + 6;

      if (isFake) {
        ctx.globalAlpha = 0.36;
        ctx.setLineDash([4, 3]);
      }

      ctx.beginPath();
      ctx.moveTo(sx + 3, baseLine);
      ctx.lineTo(midX, tipY);
      ctx.lineTo(sx + ow - 3, baseLine);
      ctx.closePath();
      if (!isFake) {
        ctx.fillStyle = isDark ? "#0A0F1D" : "#0F1523";
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(sx + 3, baseLine);
        ctx.lineTo(midX, tipY);
        ctx.lineTo(midX, baseLine);
        ctx.closePath();
        ctx.fillStyle = "rgba(255,255,255,0.09)";
        ctx.fill();
      }

      ctx.beginPath();
      ctx.moveTo(sx + 3, baseLine);
      ctx.lineTo(midX, tipY);
      ctx.lineTo(sx + ow - 3, baseLine);
      ctx.closePath();
      ctx.strokeStyle = isFake
        ? accent
        : isDark
          ? "#F4F7FA"
          : "#E11D48";
      ctx.lineWidth = isFake ? 1.4 : 1.6;
      ctx.lineJoin = "round";
      ctx.stroke();

      if (!isFake) {
        ctx.beginPath();
        ctx.arc(midX, tipDotY, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = "#FB7185";
        ctx.fill();
      }
      ctx.restore();
    } else if (
      obj.type === "pad" ||
      obj.type === "pad_low" ||
      obj.type === "pad_blue"
    ) {
      ctx.save();
      const padColor =
        obj.type === "pad_low"
          ? "#F59E0B"
          : obj.type === "pad_blue"
            ? "#38BDF8"
            : accent;
      const pulse = 0.5 + 0.5 * Math.sin(timeSec * 8);
      const yAnchor = obj.flipped ? sTop : sBottom;
      const dir = obj.flipped ? 1 : -1;

      const pGrad = ctx.createLinearGradient(sx, yAnchor, sx, yAnchor + dir * 24);
      pGrad.addColorStop(0, hexToRgba(padColor, 0.45 + pulse * 0.25));
      pGrad.addColorStop(1, hexToRgba(padColor, 0));
      ctx.fillStyle = pGrad;
      ctx.fillRect(
        sx + 4,
        obj.flipped ? yAnchor : yAnchor - 24,
        ow - 8,
        24
      );

      ctx.beginPath();
      ctx.roundRect(
        sx + 5,
        obj.flipped ? yAnchor : yAnchor - 10,
        ow - 10,
        10,
        obj.flipped ? [1, 1, 6, 6] : [6, 6, 1, 1]
      );
      ctx.fillStyle = padColor;
      ctx.fill();

      const cx = sx + ow * 0.5;
      const cy = yAnchor + dir * (16 + pulse * 4);
      ctx.strokeStyle = padColor;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx - 5, cy - dir * 3);
      ctx.lineTo(cx, cy + dir * 2);
      ctx.lineTo(cx + 5, cy - dir * 3);
      ctx.stroke();
      ctx.restore();
    } else if (
      obj.type === "orb" ||
      obj.type === "orb_pink" ||
      obj.type === "orb_super" ||
      obj.type === "orb_flip" ||
      obj.type === "orb_green"
    ) {
      ctx.save();
      const cx = sx + ow * 0.5;
      const cy = sBottom - oh * 0.5;
      const oxWorld = obj.col * TILE_SIZE + TILE_SIZE * 0.5;
      const oyWorld = -(obj.row * TILE_SIZE + TILE_SIZE * 0.5);
      const pDist = Math.hypot(
        engine.playerX + pSize * 0.5 - oxWorld,
        engine.playerY + pSize * 0.5 - oyWorld
      );
      const inRange = !obj.triggered && pDist <= ORB_TRIGGER_RADIUS * 1.15;
      const orbColor =
        obj.type === "orb_super"
          ? "#F59E0B"
          : obj.type === "orb_flip"
            ? "#38BDF8"
            : obj.type === "orb_pink"
              ? "#EC4899"
              : obj.type === "orb_green"
                ? "#22C55E"
                : accent;
      const pulse = 1 + Math.sin(timeSec * 7) * 0.08 + beat * 0.08;

      if (inRange) {
        ctx.beginPath();
        ctx.arc(cx, cy, 27, 0, Math.PI * 2);
        ctx.strokeStyle = hexToRgba(orbColor, 0.58);
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      ctx.translate(cx, cy);
      ctx.rotate(timeSec * (inRange ? 4.4 : 2.5));
      ctx.beginPath();
      ctx.arc(0, 0, (inRange ? 20 : 18) * pulse, 0, Math.PI * 2);
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = obj.triggered ? hexToRgba(orbColor, 0.28) : orbColor;
      ctx.lineWidth = inRange ? 2.5 : 2;
      ctx.stroke();
      ctx.setLineDash([]);

      if (obj.type === "orb_super" || obj.type === "orb_green") {
        ctx.beginPath();
        ctx.arc(0, 0, 23 * pulse, 0, Math.PI * 2);
        ctx.strokeStyle = hexToRgba(orbColor, 0.35);
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(0, 0, inRange ? 12.5 : 11, 0, Math.PI * 2);
      ctx.fillStyle = obj.triggered ? hexToRgba(orbColor, 0.2) : hexToRgba(orbColor, 0.9);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();
      ctx.restore();
    } else if (obj.type === "coin") {
      ctx.save();
      const cx = sx + ow * 0.5;
      const cy = sBottom - oh * 0.5;
      const shimmer = 1 + Math.sin(timeSec * 4.5 + obj.col) * 0.08;
      ctx.translate(cx, cy);
      ctx.scale(Math.cos(timeSec * 2.8) * 0.22 + 0.78, shimmer);
      if (obj.triggered) {
        ctx.globalAlpha = 0.24;
      }
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(251, 191, 36, 0.2)";
      ctx.fill();
      ctx.strokeStyle = "#FBBF24";
      ctx.lineWidth = 2.4;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
      ctx.fillStyle = "#F59E0B";
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, -5);
      ctx.lineTo(3.5, 0);
      ctx.lineTo(0, 5);
      ctx.lineTo(-3.5, 0);
      ctx.closePath();
      ctx.fillStyle = "#FEF3C7";
      ctx.fill();
      ctx.restore();
    } else if (obj.type.startsWith("portal_")) {
      ctx.save();
      const cx = sx + ow * 0.5;
      const portalMap: Record<string, { color: string; tag: string }> = {
        portal_speed_slow: { color: "#64748B", tag: "0.81×" },
        portal_normal: { color: "#F59E0B", tag: "1.00×" },
        portal_fast: { color: "#17ACBA", tag: "1.24×" },
        portal_speed_fast: { color: "#17ACBA", tag: "1.24×" },
        portal_hyper: { color: "#F59E0B", tag: "1.50×" },
        portal_speed_very_fast: { color: "#F59E0B", tag: "1.50×" },
        portal_turbo: { color: "#F43F5E", tag: "1.85×" },
        portal_speed_extreme: { color: "#F43F5E", tag: "1.85×" },
        portal_gravity_flip: { color: "#38BDF8", tag: "FLIP ↑" },
        portal_gravity_normal: { color: "#F59E0B", tag: "DOWN ↓" },
        portal_ship: { color: "#2DD4BF", tag: "ROCKET" },
        portal_ball: { color: "#F97316", tag: "BALL" },
        portal_ufo: { color: "#A855F7", tag: "UFO" },
        portal_wave: { color: "#22D3EE", tag: "WAVE" },
        portal_cube: { color: "#17ACBA", tag: "CUBE" },
        portal_size_mini: { color: "#EC4899", tag: "MINI" },
        portal_size_normal: { color: "#22C55E", tag: "1.0×" },
      };
      const meta = portalMap[obj.type] ?? { color: accent, tag: "GATE" };
      const topY = Math.max(cY, sTop);
      const gateH = sBottom - topY;

      const pGrad = ctx.createLinearGradient(cx - 16, 0, cx + 16, 0);
      pGrad.addColorStop(0, hexToRgba(meta.color, 0));
      pGrad.addColorStop(0.5, hexToRgba(meta.color, 0.22));
      pGrad.addColorStop(1, hexToRgba(meta.color, 0));
      ctx.fillStyle = pGrad;
      ctx.fillRect(cx - 16, topY, 32, gateH);

      ctx.setLineDash([7, 7]);
      ctx.lineDashOffset = -timeSec * 36;
      ctx.strokeStyle = meta.color;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cx, topY);
      ctx.lineTo(cx, sBottom);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = meta.color;
      ctx.font = '700 9px "Geist Mono", ui-monospace, monospace';
      ctx.textAlign = "center";
      ctx.fillText(meta.tag, cx, topY + 20);
      ctx.restore();
    }
  }

  // ── 8b. Practice Mode Checkpoints (World-Space Diamond Beacons) ─
  if (engine.practiceMode && engine.checkpoints.count > 0) {
    ctx.save();
    for (const cp of engine.checkpoints.all) {
      const cpx = worldToScreenX(cp.playerX + PLAYER_SIZE * 0.5);
      if (cpx < -40 || cpx > width + 40) continue;
      const cpy = worldToScreenY(cp.playerY + PLAYER_SIZE * 0.5);
      ctx.save();
      ctx.translate(cpx, cpy);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = hexToRgba("#2DD4BF", cp.isManual ? 0.35 : 0.22);
      ctx.strokeStyle = cp.isManual ? "#2DD4BF" : hexToRgba("#2DD4BF", 0.72);
      ctx.lineWidth = cp.isManual ? 2 : 1.4;
      ctx.fillRect(-7, -7, 14, 14);
      ctx.strokeRect(-7, -7, 14, 14);
      ctx.restore();
    }
    ctx.restore();
  }

  // ── 9. Shockwaves & Motion Ribbon Trail ───────────────────────────
  for (const sw of engine.shockwaves) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(
      worldToScreenX(sw.x),
      worldToScreenY(sw.y),
      sw.radius,
      0,
      Math.PI * 2
    );
    ctx.strokeStyle =
      sw.color === "coral"
        ? "#FB7185"
        : sw.color === "white"
          ? "#FFFFFF"
          : accent;
    ctx.globalAlpha = Math.max(0, sw.alpha);
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();
  }

  if (engine.trail.length > 2 && engine.status !== "crashed") {
    ctx.save();
    if (engine.vehicleMode === "wave") {
      ctx.beginPath();
      const first = engine.trail[0]!;
      ctx.moveTo(worldToScreenX(first.x), worldToScreenY(first.y));
      for (let i = 1; i < engine.trail.length; i++) {
        const pt = engine.trail[i]!;
        ctx.lineTo(worldToScreenX(pt.x), worldToScreenY(pt.y));
      }
      ctx.strokeStyle = hexToRgba(accent, 0.85);
      ctx.lineWidth = engine.miniFlag ? 4 : 6;
      ctx.lineJoin = "miter";
      ctx.lineCap = "square";
      ctx.stroke();
    } else {
      for (let i = 1; i < engine.trail.length; i++) {
        const prev = engine.trail[i - 1]!;
        const curr = engine.trail[i]!;
        const frac = i / engine.trail.length;
        ctx.beginPath();
        ctx.moveTo(worldToScreenX(prev.x), worldToScreenY(prev.y));
        ctx.lineTo(worldToScreenX(curr.x), worldToScreenY(curr.y));
        ctx.strokeStyle = hexToRgba(accent, curr.alpha * frac * 0.56);
        ctx.lineWidth = Math.max(
          2,
          frac * (engine.vehicleMode === "ship" ? 16 : 14) * (engine.miniFlag ? 0.65 : 1)
        );
        ctx.lineCap = "round";
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // ── 10. Player Avatar (Cube · Rocket · Ball · UFO · Wave) ────────
  if (engine.status !== "crashed") {
    const cx = worldToScreenX(engine.playerX + pSize * 0.5);
    const cy = worldToScreenY(engine.playerY + pSize * 0.5);
    const half = PLAYER_SIZE * 0.5;
    const sizeScale = engine.miniFlag ? MINI_SCALE : 1;
    const scaleY = engine.squashY * sizeScale;
    const scaleX = (2 - engine.squashY) * sizeScale;
    const iconImg = getAuraDashIcon();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scaleX, scaleY);
    ctx.rotate((engine.playerRotation * Math.PI) / 180);

    if (engine.vehicleMode === "ship") {
      // ── Sleek Futuristic Aero Rocket Craft + Aura Emblem Canopy ──
      const thrusting = engine.isHoldingJump;
      const flameLen = (thrusting ? 24 : 11) + Math.sin(timeSec * 52) * (thrusting ? 6 : 2);

      // Plasma exhaust plume at tail (-22px)
      const fGrad = ctx.createLinearGradient(-20, 0, -20 - flameLen, 0);
      fGrad.addColorStop(0, "#FFFFFF");
      fGrad.addColorStop(0.35, accent);
      fGrad.addColorStop(1, hexToRgba(accent, 0));
      ctx.fillStyle = fGrad;
      ctx.beginPath();
      ctx.moveTo(-18, -5.5);
      ctx.lineTo(-20 - flameLen, 0);
      ctx.lineTo(-18, 5.5);
      ctx.closePath();
      ctx.fill();

      // Upper & Lower swept delta wings
      ctx.fillStyle = "#182238";
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-22, -16);
      ctx.lineTo(-2, -11);
      ctx.lineTo(-14, -5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-22, 16);
      ctx.lineTo(-2, 11);
      ctx.lineTo(-14, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Main chamfered aerodynamic hull fuselage
      ctx.fillStyle = "#0F1523";
      ctx.beginPath();
      ctx.moveTo(half + 12, 0); // Sharp rocket nose tip
      ctx.lineTo(8, -14);
      ctx.lineTo(-18, -11);
      ctx.lineTo(-22, -6);
      ctx.lineTo(-22, 6);
      ctx.lineTo(-18, 11);
      ctx.lineTo(8, 14);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = isDark ? "rgba(255,255,255,0.9)" : accent;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Nose cyan tip accent
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(half + 12, 0);
      ctx.lineTo(14, -6);
      ctx.lineTo(14, 6);
      ctx.closePath();
      ctx.fill();

      // Seated cockpit emblem using Aura SVG!
      if (iconImg) {
        ctx.drawImage(iconImg, 82, 82, 251, 251, -11, -11, 22, 22);
      }
    } else if (engine.vehicleMode === "ball") {
      // ── Geometric Gravity-Flip Core Wheel ──
      ctx.fillStyle = "#0F1523";
      ctx.beginPath();
      ctx.arc(0, 0, half, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = isDark ? "rgba(255,255,255,0.9)" : accent;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // 4 radial blades
      ctx.fillStyle = accent;
      for (let b = 0; b < 4; b++) {
        ctx.save();
        ctx.rotate((b * Math.PI) / 2);
        ctx.beginPath();
        ctx.moveTo(4, -3);
        ctx.lineTo(half - 4, -5);
        ctx.lineTo(half - 4, 5);
        ctx.lineTo(4, 3);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();
    } else if (engine.vehicleMode === "ufo") {
      // ── Architectural Domed Interceptor Saucer ──
      // Top canopy dome
      ctx.beginPath();
      ctx.arc(0, -3, 12, Math.PI, 0);
      ctx.fillStyle = hexToRgba(accent, 0.35);
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Sleek hull disc
      ctx.fillStyle = "#0F1523";
      ctx.beginPath();
      ctx.roundRect(-half, -4, PLAYER_SIZE, 14, 7);
      ctx.fill();
      ctx.strokeStyle = isDark ? "rgba(255,255,255,0.88)" : accent;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Hover rim nodes
      ctx.fillStyle = accent;
      [-10, 0, 10].forEach((nx) => {
        ctx.beginPath();
        ctx.arc(nx, 3, 2.2, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (engine.vehicleMode === "wave") {
      // ── Precision 45° Razor Wave Dart ──
      ctx.fillStyle = "#0F1523";
      ctx.beginPath();
      ctx.moveTo(half + 4, 0);
      ctx.lineTo(-half + 2, -13);
      ctx.lineTo(-half + 7, 0);
      ctx.lineTo(-half + 2, 13);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = isDark ? "#FFFFFF" : accent;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(half - 1, 0);
      ctx.lineTo(-4, -6);
      ctx.lineTo(-4, 6);
      ctx.closePath();
      ctx.fill();
    } else {
      // ── High-Contrast Midnight Navy Aura Cube Container + SVG Icon ──
      if (isDark && !isLowQuality) {
        ctx.shadowColor = hexToRgba(accent, 0.36);
        ctx.shadowBlur = 10;
      }

      ctx.fillStyle = "#0F1523";
      ctx.beginPath();
      ctx.roundRect(-half, -half, PLAYER_SIZE, PLAYER_SIZE, 8);
      ctx.fill();

      ctx.shadowBlur = 0;

      ctx.strokeStyle = isDark ? "rgba(255, 255, 255, 0.88)" : accent;
      ctx.lineWidth = 2;
      ctx.stroke();

      if (iconImg) {
        const inset = 3.5;
        ctx.drawImage(
          iconImg,
          82,
          82,
          251,
          251,
          -half + inset,
          -half + inset,
          PLAYER_SIZE - inset * 2,
          PLAYER_SIZE - inset * 2
        );
      } else {
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.roundRect(-half + 7, -half + 7, PLAYER_SIZE - 14, PLAYER_SIZE - 14, 4);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  // ── 11. Kinetic Particles ─────────────────────────────────────────
  for (const p of engine.particles) {
    ctx.save();
    ctx.translate(worldToScreenX(p.x), worldToScreenY(p.y));
    ctx.rotate(p.rotation);
    ctx.globalAlpha = Math.max(0, p.alpha);
    ctx.fillStyle =
      p.color === "white"
        ? "#FFFFFF"
        : p.color === "coral"
          ? "#FB7185"
          : p.color === "ink"
            ? "#0F1523"
            : accent;
    ctx.fillRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size);
    ctx.restore();
  }

  // ── 12. Speed Portal 120ms Stretch Pulse & Streaks ────────────────
  if (engine.speedTransitionTimer > 0) {
    const frac = Math.min(1, engine.speedTransitionTimer / 0.12);
    ctx.save();
    ctx.strokeStyle = hexToRgba(accent, frac * 0.32);
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) {
      const sy = ((i + 0.5) / 6) * groundScreenY;
      const len = 80 + frac * 140;
      const xStart = ((i * 237 + engine.cameraX * 1.4) % (width + 200)) - 100;
      ctx.beginPath();
      ctx.moveTo(xStart, sy);
      ctx.lineTo(xStart - len, sy);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ── 13. Hitbox & Grid Debug Overlay (`H` / ?debug=1) ──────────────
  if (engine.debugOverlay) {
    renderDebugOverlay(ctx, engine, width, groundScreenY, worldToScreenX, worldToScreenY);
  }
  ctx.restore();
}

function renderDebugOverlay(
  ctx: CanvasRenderingContext2D,
  engine: DashEngine,
  width: number,
  groundScreenY: number,
  worldToScreenX: (wx: number) => number,
  worldToScreenY: (wy: number) => number
): void {
  ctx.save();

  // Grid columns & labels
  const startCol = Math.max(0, Math.floor((engine.cameraX - width * 0.35) / TILE_SIZE));
  const endCol = Math.ceil((engine.cameraX + width * 0.9) / TILE_SIZE);
  ctx.font = '600 9px "Geist Mono", ui-monospace, monospace';
  ctx.textAlign = "center";

  for (let col = startCol; col <= endCol; col++) {
    const gx = worldToScreenX(col * TILE_SIZE);
    ctx.strokeStyle = col % 5 === 0 ? "rgba(56, 189, 248, 0.24)" : "rgba(148, 163, 184, 0.1)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, groundScreenY);
    ctx.stroke();

    if (col % 5 === 0) {
      ctx.fillStyle = "rgba(56, 189, 248, 0.85)";
      ctx.fillText(`c${col}`, gx + TILE_SIZE * 0.5, groundScreenY - 6);
    }
  }

  // Visible object hitboxes
  for (const obj of engine.objects) {
    const ox = obj.col * TILE_SIZE;
    const ow = (obj.w ?? 1) * TILE_SIZE;
    const oh = (obj.h ?? 1) * TILE_SIZE;
    const sx = worldToScreenX(ox);
    if (sx > width + 80) break;
    if (sx + ow < -80) continue;

    const effRow =
      obj.type === "saw_moving"
        ? computeMovingSawRow(obj, engine.elapsedSeconds, engine.stage.bpm)
        : obj.row;
    const sBottom = worldToScreenY(-effRow * TILE_SIZE);
    const sTop = sBottom - oh;

    if (obj.type === "block" || obj.type === "fading_block") {
      ctx.strokeStyle = "#22C55E";
      ctx.lineWidth = 1.4;
      ctx.strokeRect(sx + 2, sTop, ow - 4, oh);
    } else if (obj.type === "slope_up" || obj.type === "slope_down") {
      ctx.strokeStyle = "#22C55E";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(sx + 2, sTop, ow - 4, oh);
    } else if (obj.type === "spike" || obj.type === "spike_mini") {
      const isMini = obj.type === "spike_mini";
      const sLeft = sx + (isMini ? 10 : 12);
      const sRight = sx + ow - (isMini ? 10 : 12);
      const tInset = isMini ? 7 : 14;
      const hTop = obj.flipped ? sTop : sTop + tInset;
      const hBottom = obj.flipped ? sBottom - tInset : sBottom;
      ctx.strokeStyle = "#F43F5E";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(sLeft, hTop, sRight - sLeft, hBottom - hTop);
    } else if (obj.type === "sawblade" || obj.type === "saw_moving") {
      const cx = sx + ow * 0.5;
      const cy = sBottom - oh * 0.5;
      const radius = Math.min(ow, oh) * 0.36;
      ctx.strokeStyle = "#F43F5E";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();
    } else if (obj.type.startsWith("orb")) {
      const cx = sx + ow * 0.5;
      const cy = sBottom - oh * 0.5;
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, ORB_TRIGGER_RADIUS, 0, Math.PI * 2);
      ctx.stroke();
    } else if (obj.type === "coin") {
      const cx = sx + ow * 0.5;
      const cy = sBottom - oh * 0.5;
      ctx.strokeStyle = "#FBBF24";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, COIN_TRIGGER_RADIUS, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Player hitbox
  const activeSz = engine.miniFlag ? PLAYER_SIZE * MINI_SCALE : PLAYER_SIZE;
  const inset = engine.miniFlag ? 2 : 3;
  const px = worldToScreenX(engine.playerX + inset);
  const py = worldToScreenY(engine.playerY + inset);
  ctx.strokeStyle = "#F59E0B";
  ctx.lineWidth = 1.8;
  ctx.strokeRect(px, py, activeSz - inset * 2, activeSz - inset);

  // Telemetry debug badge + local death histogram bar
  const colNow = (engine.playerX / TILE_SIZE).toFixed(1);
  const deaths = engine.saveData.deaths[engine.stage.id] ?? [];
  for (const dc of deaths) {
    const dx = worldToScreenX(dc * TILE_SIZE);
    if (dx < -20 || dx > width + 20) continue;
    ctx.fillStyle = "rgba(244, 63, 94, 0.35)";
    ctx.fillRect(dx - 3, groundScreenY - 10, 6, 10);
  }
  const label = `FPS ${engine.fpsEstimate} (${engine.lastFrameMs.toFixed(1)}ms) · col ${colNow} · vy ${Math.round(engine.playerVy)} · ${engine.speedMultiplier.toFixed(2)}x · objs ${engine.objects.length} · deaths ${deaths.length}`;
  ctx.fillStyle = "rgba(15, 21, 35, 0.86)";
  ctx.fillRect(14, groundScreenY + 14, Math.min(width - 28, 480), 22);
  ctx.fillStyle = "#38BDF8";
  ctx.textAlign = "left";
  ctx.font = '600 10px "Geist Mono", ui-monospace, monospace';
  ctx.fillText(label, 22, groundScreenY + 29);

  ctx.restore();
}

function drawMountainRange(
  ctx: CanvasRenderingContext2D,
  width: number,
  baseY: number,
  scrollX: number,
  fill: string,
  ridgeStroke: string,
  minH: number,
  maxH: number
): void {
  const segW = 190;
  const startIdx = Math.floor(scrollX / segW) - 1;
  const count = Math.ceil(width / segW) + 3;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-40, baseY + 120);

  for (let i = 0; i <= count; i++) {
    const idx = startIdx + i;
    const x = idx * segW - scrollX;
    const hHash = Math.abs(Math.sin(idx * 1.73 + 0.4) * Math.cos(idx * 0.89));
    const peakY = baseY - (minH * 0.45 + hHash * (maxH - minH * 0.45));
    ctx.lineTo(x, peakY);
  }

  ctx.lineTo(width + 60, baseY + 120);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();

  ctx.strokeStyle = ridgeStroke;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
}

function drawArchitecturalPillars(
  ctx: CanvasRenderingContext2D,
  width: number,
  baseY: number,
  scrollX: number,
  isDark: boolean,
  beat: number,
  accent: string
): void {
  const spacing = 220;
  const startIdx = Math.floor(scrollX / spacing) - 1;
  const count = Math.ceil(width / spacing) + 3;

  ctx.save();
  for (let i = 0; i < count; i++) {
    const idx = startIdx + i;
    const x = idx * spacing - scrollX;
    const hHash = Math.abs(Math.sin(idx * 2.41 + 1.1));
    const pillarW = 36 + Math.floor(hHash * 38);
    const pillarH = 75 + Math.floor(hHash * 135);
    const y = baseY - pillarH;

    ctx.fillStyle = isDark
      ? "rgba(20, 30, 52, 0.58)"
      : "rgba(15, 21, 35, 0.05)";
    ctx.fillRect(x, y, pillarW, pillarH + 60);

    ctx.fillStyle = hexToRgba(accent, 0.12 + beat * 0.12);
    ctx.fillRect(x + pillarW * 0.5 - 1, y + 14, 2, pillarH - 28);

    if (Math.abs(idx) % 3 === 1) {
      const dy = y - 28 - Math.sin(idx) * 10;
      ctx.beginPath();
      ctx.moveTo(x + pillarW * 0.5, dy - 10);
      ctx.lineTo(x + pillarW * 0.5 + 8, dy);
      ctx.lineTo(x + pillarW * 0.5, dy + 10);
      ctx.lineTo(x + pillarW * 0.5 - 8, dy);
      ctx.closePath();
      ctx.strokeStyle = isDark
        ? hexToRgba(accent, 0.24)
        : "rgba(15, 21, 35, 0.12)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }
  ctx.restore();
}
