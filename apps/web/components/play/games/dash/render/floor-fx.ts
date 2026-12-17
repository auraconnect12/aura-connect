import type { DashEngine, DashRenderQualityTier } from "../dash-engine";
import { CEILING_Y, MINI_SCALE, PLAYER_SIZE, TILE_SIZE } from "../engine/constants";
import { hexToRgba } from "./color-utils";
import type { ResolvedThemePalette } from "./themes";

export function drawFloorPlane(
  ctx: CanvasRenderingContext2D,
  engine: DashEngine,
  palette: ResolvedThemePalette,
  isDark: boolean,
  beat: number,
  timeSec: number,
  gY: number,
  viewLeft: number,
  viewRight: number,
  viewWidth: number,
  floorSpanH: number,
  worldToScreenX: (wx: number) => number
): void {
  const style = palette.theme.floorStyle;
  const accent = palette.accent;
  const secondary = palette.secondary;

  const floorGrad = ctx.createLinearGradient(0, gY, 0, gY + floorSpanH);
  if (style === "caustics") {
    floorGrad.addColorStop(0, isDark ? "#082236" : "#0D2436");
    floorGrad.addColorStop(1, "#04101B");
  } else if (style === "perspective-grid" || style === "energy-plane") {
    floorGrad.addColorStop(0, isDark ? "#180C26" : "#151226");
    floorGrad.addColorStop(1, "#080511");
  } else if (style === "lava-crust") {
    floorGrad.addColorStop(0, isDark ? "#241008" : "#21120E");
    floorGrad.addColorStop(1, "#0D0604");
  } else {
    floorGrad.addColorStop(0, isDark ? "#10192D" : "#0F1523");
    floorGrad.addColorStop(1, isDark ? "#070B14" : "#182238");
  }
  ctx.fillStyle = floorGrad;
  ctx.fillRect(viewLeft, gY, viewWidth, floorSpanH);

  ctx.save();
  ctx.beginPath();
  ctx.rect(viewLeft, gY, viewWidth, floorSpanH);
  ctx.clip();

  const floorGridStep = TILE_SIZE * 1.5;
  const scrollOffset =
    ((engine.cameraX % floorGridStep) + floorGridStep) % floorGridStep;

  if (style === "caustics") {
    // Undulating sand & underwater caustic highlight ribbons (steady alpha so zero flicker)
    ctx.strokeStyle = hexToRgba(accent, 0.16);
    ctx.lineWidth = 1.2;
    for (let row = 0; row < 3; row++) {
      const baseRowY = gY + 24 + row * 42;
      ctx.beginPath();
      for (let gx = viewLeft - 40; gx <= viewRight + 40; gx += 44) {
        const wave = Math.sin((gx + engine.cameraX) * 0.02 + timeSec * 1.8 + row) * 5;
        if (gx === viewLeft - 40) ctx.moveTo(gx, baseRowY + wave);
        else ctx.lineTo(gx, baseRowY + wave);
      }
      ctx.stroke();
    }
  } else if (style === "strip-lights") {
    // Illuminated velocity floor panels racing beneath player
    const stripStep = TILE_SIZE * 2;
    const off = ((engine.cameraX % stripStep) + stripStep) % stripStep;
    for (let gx = viewLeft - off - stripStep; gx < viewRight + stripStep; gx += stripStep) {
      ctx.fillStyle = hexToRgba(accent, 0.14);
      ctx.fillRect(gx + 10, gY + 12, TILE_SIZE * 1.1, 3.5);
      ctx.fillStyle = hexToRgba(secondary, 0.12);
      ctx.fillRect(gx + 22, gY + 46, TILE_SIZE * 0.75, 2);
    }
  } else {
    // Perspective grid lines (steady opacity without strobe flicker)
    ctx.strokeStyle = hexToRgba(accent, 0.16 + beat * 0.03);
    ctx.lineWidth = 1;
    for (
      let gx = viewLeft - scrollOffset - floorGridStep;
      gx < viewRight + floorGridStep * 2;
      gx += floorGridStep
    ) {
      ctx.beginPath();
      ctx.moveTo(gx, gY);
      ctx.lineTo(gx - (style === "crystal" ? 36 : 56), gY + floorSpanH);
      ctx.stroke();
    }

    if (style === "plaza") {
      // Crisp horizontal concrete plaza dividers
      ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
      ctx.fillRect(viewLeft, gY + 26, viewWidth, 16);
    }
  }

  [22, 54, 102, 168].forEach((offset, idx) => {
    ctx.strokeStyle = `rgba(244, 247, 250, ${(0.08 - idx * 0.016).toFixed(3)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(viewLeft, gY + offset);
    ctx.lineTo(viewRight, gY + offset);
    ctx.stroke();
  });

  // Ground reflection under player
  const pSize = engine.miniFlag ? PLAYER_SIZE * MINI_SCALE : PLAYER_SIZE;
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

  // Crisp floor horizon rail
  ctx.fillStyle = accent;
  ctx.fillRect(viewLeft, gY - 1.5, viewWidth, 3);
}

export function drawCeilingGirder(
  ctx: CanvasRenderingContext2D,
  engine: DashEngine,
  palette: ResolvedThemePalette,
  isDark: boolean,
  cY: number,
  viewLeft: number,
  viewWidth: number
): void {
  let ceilingVisibility =
    engine.gravityDirection === -1 ||
    engine.vehicleMode === "ship" ||
    engine.vehicleMode === "ball" ||
    engine.vehicleMode === "wave" ||
    engine.vehicleMode === "ufo"
      ? 1
      : 0;

  if (ceilingVisibility < 1) {
    let minAheadCols = Infinity;
    const pCol = engine.playerX / TILE_SIZE;
    for (const o of engine.objects) {
      if (
        o.flipped ||
        o.type === "portal_gravity_flip" ||
        o.type === "portal_ship" ||
        o.type === "portal_ball" ||
        o.type === "portal_ufo" ||
        o.type === "portal_wave" ||
        o.row >= 5.2
      ) {
        const dCols = o.col - pCol;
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

  if (ceilingVisibility <= 0.02 || cY <= 24) return;

  ctx.save();
  ctx.globalAlpha = ceilingVisibility;
  const beamH = 16;
  const railColor = engine.gravityDirection === -1 ? "#38BDF8" : palette.accent;
  const viewRight = viewLeft + viewWidth;

  ctx.fillStyle = isDark ? "rgba(15, 23, 42, 0.92)" : "#0F1523";
  ctx.fillRect(viewLeft, cY - beamH, viewWidth, beamH);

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

  ctx.fillStyle = railColor;
  ctx.fillRect(viewLeft, cY - 2, viewWidth, 2.5);
  ctx.restore();
}

export function drawFinishGate(
  ctx: CanvasRenderingContext2D,
  engine: DashEngine,
  palette: ResolvedThemePalette,
  isDark: boolean,
  timeSec: number,
  cY: number,
  gY: number,
  viewLeft: number,
  viewRight: number,
  worldToScreenX: (wx: number) => number
): void {
  if (engine.stage.lengthCols <= 0) return;
  const finishX = worldToScreenX(engine.stage.lengthCols * TILE_SIZE);
  if (finishX <= viewLeft - 140 || finishX >= viewRight + 140) return;

  const topY = Math.max(0, cY);
  const midY = (topY + gY) * 0.5;
  ctx.save();

  const gateGrad = ctx.createLinearGradient(finishX - 48, 0, finishX + 48, 0);
  gateGrad.addColorStop(0, hexToRgba(palette.accent, 0));
  gateGrad.addColorStop(0.5, hexToRgba(palette.accent, 0.36));
  gateGrad.addColorStop(1, hexToRgba(palette.accent, 0));
  ctx.fillStyle = gateGrad;
  ctx.fillRect(finishX - 48, topY, 96, gY - topY);

  // Arch pillars & pulsing energy rings pulling inward
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(finishX, topY);
  ctx.lineTo(finishX, gY);
  ctx.stroke();

  for (let i = 0; i < 6; i++) {
    const phase = ((timeSec * 0.9 + i / 6) % 1);
    const px = finishX - (1 - phase) * 56;
    const py = midY + Math.sin(i * 1.9 + timeSec * 2) * (gY - topY) * 0.35;
    ctx.fillStyle = hexToRgba(palette.secondary, (1 - phase) * 0.85);
    ctx.beginPath();
    ctx.arc(px, py, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = isDark ? "#F4F7FA" : "#0F1523";
  ctx.font = '700 11px "Geist Mono", ui-monospace, monospace';
  ctx.textAlign = "center";
  ctx.fillText("100% FINISH", finishX, gY - 190);
  ctx.restore();
}

export function drawForegroundFx(
  ctx: CanvasRenderingContext2D,
  engine: DashEngine,
  palette: ResolvedThemePalette,
  isDark: boolean,
  beat: number,
  width: number,
  height: number,
  groundScreenY: number,
  quality: DashRenderQualityTier
): void {
  const reducedMotion = engine.settings.reducedMotion;
  const fxList = palette.theme.fx;

  // 1. Speed Portal 120ms Stretch Streaks
  if (engine.speedTransitionTimer > 0 && !reducedMotion) {
    const frac = Math.min(1, engine.speedTransitionTimer / 0.12);
    ctx.save();
    ctx.strokeStyle = hexToRgba(palette.accent, frac * 0.35);
    ctx.lineWidth = 1.6;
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

  // 2. Stage-specific Foreground Atmospheric Passes (quiet clarity, no strobe)
  if (quality !== "low") {
    if (fxList.includes("god-rays") || fxList.includes("sunbeams") || fxList.includes("prism-beams")) {
      ctx.save();
      const rayColor = fxList.includes("sunbeams") ? palette.secondary : palette.accent;
      for (let i = 0; i < 3; i++) {
        const x = width * (0.28 + i * 0.25);
        const rGrad = ctx.createLinearGradient(x, 0, x - 90, groundScreenY);
        rGrad.addColorStop(0, hexToRgba(rayColor, isDark ? 0.028 : 0.02));
        rGrad.addColorStop(1, hexToRgba(rayColor, 0));
        ctx.fillStyle = rGrad;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + 48, 0);
        ctx.lineTo(x - 60, groundScreenY);
        ctx.lineTo(x - 115, groundScreenY);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    if (fxList.includes("scanlines") && quality === "high") {
      ctx.save();
      ctx.fillStyle = isDark ? "rgba(0, 0, 0, 0.04)" : "rgba(15, 21, 35, 0.015)";
      for (let y = 0; y < groundScreenY; y += 6) {
        ctx.fillRect(0, y, width, 1);
      }
      ctx.restore();
    }

    if (fxList.includes("depth-fog") && isDark) {
      const fogGrad = ctx.createLinearGradient(0, 0, 0, groundScreenY);
      fogGrad.addColorStop(0, "rgba(3, 15, 27, 0.1)");
      fogGrad.addColorStop(1, "rgba(3, 15, 27, 0)");
      ctx.fillStyle = fogGrad;
      ctx.fillRect(0, 0, width, groundScreenY);
    }
  }

  // 3. Subtle Perimeter Edge Accent on Portal Transition (never washes playfield/floor in white)
  if (!reducedMotion && engine.portalFlashTimer > 0) {
    const a = (engine.portalFlashTimer / 0.15) * 0.18;
    ctx.save();
    ctx.strokeStyle = hexToRgba(engine.portalFlashColor, a);
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, Math.max(0, width - 8), Math.max(0, height - 8));
    ctx.restore();
  }

  // Reference CEILING_Y cleanly if needed in debug/bounds
  void CEILING_Y;
}
