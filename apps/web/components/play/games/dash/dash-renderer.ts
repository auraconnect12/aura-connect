import type { StudioTheme } from "../../engine/canvas-utils";
import {
  CEILING_Y,
  type DashEngine,
  ORB_TRIGGER_RADIUS,
  PLAYER_SIZE,
  TILE_SIZE,
} from "./dash-engine";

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
  const beat = engine.beatPulse;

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
  if (engine.shakeTime > 0) {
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
  for (let i = 0; i < 30; i++) {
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

  // ── 5. Beveled Ground Floor Plane + 3D Perspective Grid ───────────
  const gY = worldToScreenY(0);
  const floorGrad = ctx.createLinearGradient(0, gY, 0, height);
  if (isDark) {
    floorGrad.addColorStop(0, "#10192D");
    floorGrad.addColorStop(1, "#070B14");
  } else {
    floorGrad.addColorStop(0, "#0F1523");
    floorGrad.addColorStop(1, "#182238");
  }
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, gY, width, height - gY + 80);

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, gY, width, height - gY + 80);
  ctx.clip();

  const floorGridStep = TILE_SIZE * 1.5;
  const scrollOffset = ((engine.cameraX % floorGridStep) + floorGridStep) % floorGridStep;
  ctx.strokeStyle = hexToRgba(accent, 0.16 + beat * 0.09);
  ctx.lineWidth = 1;

  for (
    let gx = -scrollOffset - floorGridStep;
    gx < width + floorGridStep * 2;
    gx += floorGridStep
  ) {
    ctx.beginPath();
    ctx.moveTo(gx, gY);
    ctx.lineTo(gx - 56, height + 20);
    ctx.stroke();
  }

  [22, 54, 102, 168].forEach((offset, idx) => {
    ctx.strokeStyle = `rgba(244, 247, 250, ${(0.08 - idx * 0.016).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(0, gY + offset);
    ctx.lineTo(width, gY + offset);
    ctx.stroke();
  });

  if (engine.status !== "crashed") {
    const px = worldToScreenX(engine.playerX + PLAYER_SIZE * 0.5);
    const heightAboveFloor = Math.max(0, -(engine.playerY + PLAYER_SIZE));
    const reflAlpha = Math.max(0.04, 0.3 - heightAboveFloor / 380);
    const reflW = Math.max(14, PLAYER_SIZE * 0.9 - heightAboveFloor * 0.05);
    ctx.fillStyle = hexToRgba(accent, reflAlpha);
    ctx.beginPath();
    ctx.ellipse(px, gY + 12, reflW * 0.65, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Floor glowing horizon rail
  ctx.fillStyle = accent;
  ctx.fillRect(0, gY - 1.5, width, 3);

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
    ctx.fillRect(0, cY - beamH, width, beamH);

    // Subtle moving diagonal truss ticks along the girder
    const trussStep = 36;
    const trussOff = ((engine.cameraX % trussStep) + trussStep) % trussStep;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    ctx.lineWidth = 1;
    for (let tx = -trussOff; tx < width + trussStep; tx += trussStep) {
      ctx.beginPath();
      ctx.moveTo(tx, cY - beamH + 2);
      ctx.lineTo(tx + 14, cY - 2);
      ctx.stroke();
    }

    // Crisp underside contact rail
    ctx.fillStyle = railColor;
    ctx.fillRect(0, cY - 2, width, 2.5);
    ctx.restore();
  }

  // Best Progress Flag
  if (engine.stage.lengthCols > 0 && engine.bestPct > 3 && engine.bestPct < 100) {
    const bestX = worldToScreenX(
      (engine.bestPct / 100) * engine.stage.lengthCols * TILE_SIZE
    );
    if (bestX > -40 && bestX < width + 40) {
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
    if (finishX > -120 && finishX < width + 180) {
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
    if (sx + ow < -80 || sx > width + 80) continue;

    const sBottom = worldToScreenY(-obj.row * TILE_SIZE);
    const sTop = sBottom - oh;

    if (obj.type === "block") {
      ctx.save();
      ctx.fillStyle = isDark ? "#17223B" : "#141D30";
      ctx.beginPath();
      ctx.roundRect(sx + 1, sTop + 1, ow - 2, oh - 2, 5);
      ctx.fill();

      ctx.strokeStyle = "rgba(244, 247, 250, 0.14)";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.clip();
      const tilesX = Math.max(1, Math.floor(obj.w ?? 1));
      ctx.strokeStyle = hexToRgba(accent, 0.24);
      ctx.lineWidth = 1;
      for (let tx = 0; tx < tilesX; tx++) {
        ctx.strokeRect(
          sx + tx * TILE_SIZE + 9,
          sTop + 9,
          TILE_SIZE - 18,
          Math.max(8, Math.min(oh, TILE_SIZE) - 18)
        );
      }

      ctx.fillStyle = accent;
      ctx.fillRect(sx + 3, sTop + 1, ow - 6, 3);
      if (engine.gravityDirection === -1) {
        ctx.fillStyle = "#38BDF8";
        ctx.fillRect(sx + 3, sBottom - 4, ow - 6, 3);
      }
      ctx.restore();
    } else if (obj.type === "sawblade") {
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
    } else if (obj.type === "spike") {
      ctx.save();
      const midX = sx + ow * 0.5;
      const baseLine = obj.flipped ? sTop : sBottom;
      const tipY = obj.flipped ? sBottom - 4 : sTop + 4;
      const tipDotY = obj.flipped ? sBottom - 7 : sTop + 7;

      ctx.beginPath();
      ctx.moveTo(sx + 3, baseLine);
      ctx.lineTo(midX, tipY);
      ctx.lineTo(sx + ow - 3, baseLine);
      ctx.closePath();
      ctx.fillStyle = isDark ? "#0A0F1D" : "#0F1523";
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(sx + 3, baseLine);
      ctx.lineTo(midX, tipY);
      ctx.lineTo(midX, baseLine);
      ctx.closePath();
      ctx.fillStyle = "rgba(255,255,255,0.09)";
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(sx + 3, baseLine);
      ctx.lineTo(midX, tipY);
      ctx.lineTo(sx + ow - 3, baseLine);
      ctx.closePath();
      ctx.strokeStyle = isDark ? "#F4F7FA" : "#E11D48";
      ctx.lineWidth = 1.6;
      ctx.lineJoin = "round";
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(midX, tipDotY, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = "#FB7185";
      ctx.fill();
      ctx.restore();
    } else if (obj.type === "pad" || obj.type === "pad_low") {
      ctx.save();
      const isLow = obj.type === "pad_low";
      const padColor = isLow ? "#F59E0B" : accent;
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
      obj.type === "orb_super" ||
      obj.type === "orb_flip"
    ) {
      ctx.save();
      const cx = sx + ow * 0.5;
      const cy = sBottom - oh * 0.5;
      const oxWorld = obj.col * TILE_SIZE + TILE_SIZE * 0.5;
      const oyWorld = -(obj.row * TILE_SIZE + TILE_SIZE * 0.5);
      const pDist = Math.hypot(
        engine.playerX + PLAYER_SIZE * 0.5 - oxWorld,
        engine.playerY + PLAYER_SIZE * 0.5 - oyWorld
      );
      const inRange = !obj.triggered && pDist <= ORB_TRIGGER_RADIUS * 1.15;
      const orbColor =
        obj.type === "orb_super"
          ? "#F59E0B"
          : obj.type === "orb_flip"
            ? "#38BDF8"
            : accent;
      const pulse = 1 + Math.sin(timeSec * 7) * 0.1 + beat * 0.1;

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

      if (obj.type === "orb_super") {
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
    } else if (obj.type.startsWith("portal_")) {
      ctx.save();
      const cx = sx + ow * 0.5;
      const portalMap: Record<string, { color: string; tag: string }> = {
        portal_fast: { color: "#17ACBA", tag: "1.25×" },
        portal_hyper: { color: "#F59E0B", tag: "1.40×" },
        portal_turbo: { color: "#F43F5E", tag: "1.52×" },
        portal_normal: { color: "#F59E0B", tag: "1.0×" },
        portal_gravity_flip: { color: "#38BDF8", tag: "FLIP ↑" },
        portal_gravity_normal: { color: "#F59E0B", tag: "DOWN ↓" },
        portal_ship: { color: "#2DD4BF", tag: "ROCKET" },
        portal_cube: { color: "#17ACBA", tag: "CUBE" },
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
    for (let i = 1; i < engine.trail.length; i++) {
      const prev = engine.trail[i - 1]!;
      const curr = engine.trail[i]!;
      const frac = i / engine.trail.length;
      ctx.beginPath();
      ctx.moveTo(worldToScreenX(prev.x), worldToScreenY(prev.y));
      ctx.lineTo(worldToScreenX(curr.x), worldToScreenY(curr.y));
      ctx.strokeStyle = hexToRgba(accent, curr.alpha * frac * 0.56);
      ctx.lineWidth = Math.max(2, frac * (engine.vehicleMode === "ship" ? 16 : 14));
      ctx.lineCap = "round";
      ctx.stroke();
    }
    ctx.restore();
  }

  // ── 10. Player Cube (Dark Contrast Container + Aura SVG) OR Custom Rocket ─
  if (engine.status !== "crashed") {
    const cx = worldToScreenX(engine.playerX + PLAYER_SIZE * 0.5);
    const cy = worldToScreenY(engine.playerY + PLAYER_SIZE * 0.5);
    const half = PLAYER_SIZE * 0.5;
    const scaleY = engine.squashY;
    const scaleX = 2 - scaleY;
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
    } else {
      // ── High-Contrast Midnight Navy Aura Cube Container + SVG Icon ──
      if (isDark) {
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
