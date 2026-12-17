import type { StudioTheme } from "../../engine/canvas-utils";
import {
  CEILING_Y,
  type DashEngine,
  ORB_TRIGGER_RADIUS,
  PLAYER_SIZE,
  TILE_SIZE,
} from "./dash-engine";
import { computeMovingSawRow, computePistonRow } from "./engine/collision";
import { COIN_TRIGGER_RADIUS, MINI_SCALE } from "./engine/constants";
import { hexToRgba } from "./render/color-utils";
import {
  drawCeilingGirder,
  drawFinishGate,
  drawFloorPlane,
  drawForegroundFx,
} from "./render/floor-fx";
import {
  drawAmbientParticles,
  drawCelestialLayer,
  drawParallaxLayers,
  drawSkyLayer,
} from "./render/layers";
import {
  renderCheckpoints,
  renderPortalFrontPass,
  renderWorldObjects,
} from "./render/objects";
import { renderPlayerAvatar, renderPlayerTrail } from "./render/skins";
import { resolveEffectiveStageTheme } from "./render/themes";

export function renderDashCanvas(
  ctx: CanvasRenderingContext2D,
  engine: DashEngine,
  width: number,
  height: number,
  theme: StudioTheme,
  timeSec: number
): void {
  const isDark = theme === "obsidian";
  const reducedMotion = engine.settings.reducedMotion;
  const beat = reducedMotion ? 0 : engine.beatPulse;
  const quality = engine.getRenderQualityTier();
  const baseViewScale = Math.max(0.85, Math.min(1.0, engine.settings.viewScale));
  const viewScale = Math.max(0.78, Math.min(1.06, baseViewScale * engine.cueZoom));

  const progressFrac =
    engine.stage.lengthCols > 0
      ? Math.min(1, engine.playerX / (engine.stage.lengthCols * TILE_SIZE))
      : (engine.elapsedSeconds * 0.015) % 1;

  const palette = resolveEffectiveStageTheme(
    engine.stage.id,
    engine.activeBiome,
    progressFrac,
    engine.prevThemeCue,
    engine.activeThemeCue,
    engine.themeCrossfade
  );
  const accent = palette.accent;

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

  // 1. Layer 1: Progress-Morphed & Section-Crossfaded Atmospheric Sky
  drawSkyLayer(
    ctx,
    width,
    height,
    groundScreenY,
    palette,
    isDark,
    beat,
    progressFrac
  );

  // 2. Layer 2: Stage Celestial Signature Element
  drawCelestialLayer(
    ctx,
    engine,
    width,
    height,
    groundScreenY,
    palette,
    isDark,
    beat,
    progressFrac,
    timeSec,
    quality
  );

  // 3 & 4 & 5. Cached Far & Mid Parallax Strips + Near Silhouettes
  drawParallaxLayers(
    ctx,
    engine,
    width,
    groundScreenY,
    palette,
    isDark,
    beat,
    timeSec,
    quality
  );

  // 6. Ambient Atmospheric Particles
  drawAmbientParticles(
    ctx,
    engine,
    width,
    groundScreenY,
    palette,
    isDark,
    beat,
    timeSec,
    quality
  );

  const viewLeft = -playerScreenAnchorX * (1 / viewScale - 1) - 80;
  const viewRight =
    playerScreenAnchorX + (width - playerScreenAnchorX) / viewScale + 120;
  const viewWidth = viewRight - viewLeft;

  ctx.save();
  if (Math.abs(viewScale - 1) > 0.001 || Math.abs(engine.cameraTiltDeg) > 0.05) {
    ctx.translate(playerScreenAnchorX, groundScreenY);
    ctx.scale(viewScale, viewScale);
    if (Math.abs(engine.cameraTiltDeg) > 0.05) {
      ctx.rotate((engine.cameraTiltDeg * Math.PI) / 180);
    }
    ctx.translate(-playerScreenAnchorX, -groundScreenY);
  }

  // 7. Theme-Specific Floor Plane & Ceiling Truss Girder
  const gY = worldToScreenY(0);
  const cY = worldToScreenY(CEILING_Y);
  const floorSpanH = (height - gY) / viewScale + 160;
  drawFloorPlane(
    ctx,
    engine,
    palette,
    isDark,
    beat,
    timeSec,
    gY,
    viewLeft,
    viewRight,
    viewWidth,
    floorSpanH,
    worldToScreenX
  );
  drawCeilingGirder(ctx, engine, palette, isDark, cY, viewLeft, viewWidth);

  // Best Progress Marker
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

  // Finish Gate (100%)
  drawFinishGate(
    ctx,
    engine,
    palette,
    isDark,
    timeSec,
    cY,
    gY,
    viewLeft,
    viewRight,
    worldToScreenX
  );

  // 8. World Objects + Back Half of Portals
  const pSize = engine.miniFlag ? PLAYER_SIZE * MINI_SCALE : PLAYER_SIZE;
  const visiblePortals = renderWorldObjects(
    ctx,
    engine,
    palette,
    isDark,
    beat,
    quality,
    timeSec,
    viewLeft,
    viewRight,
    cY,
    pSize,
    worldToScreenX,
    worldToScreenY
  );

  renderCheckpoints(ctx, engine, width, worldToScreenX, worldToScreenY);

  // 9. Shockwaves, Trail & Player Avatar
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

  renderPlayerTrail(ctx, engine, palette, worldToScreenX, worldToScreenY);
  renderPlayerAvatar(
    ctx,
    engine,
    palette,
    isDark,
    quality,
    timeSec,
    worldToScreenX,
    worldToScreenY
  );

  // Front Half of Portals Overlap Pass (Player Appears to Fly Through!)
  renderPortalFrontPass(ctx, visiblePortals, accent, timeSec);

  // 10. Kinetic Shards, Sparkles & Confetti Particles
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
          : p.color === "gold"
            ? "#FBBF24"
            : p.color === "violet"
              ? "#A78BFA"
              : p.color === "emerald"
                ? "#34D399"
                : p.color === "ink"
                  ? "#0F1523"
                  : accent;
    ctx.fillRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size);
    ctx.restore();
  }

  // 11. Debug Hitboxes & Telemetry (`H` / `?debug=1`)
  if (engine.debugOverlay) {
    renderDebugOverlay(
      ctx,
      engine,
      width,
      groundScreenY,
      quality,
      worldToScreenX,
      worldToScreenY
    );
  }
  ctx.restore();

  // 12. Full-Viewport Foreground Atmospheric FX & Portal Color Wash
  drawForegroundFx(
    ctx,
    engine,
    palette,
    isDark,
    beat,
    width,
    height,
    groundScreenY,
    quality
  );
}

function renderDebugOverlay(
  ctx: CanvasRenderingContext2D,
  engine: DashEngine,
  width: number,
  groundScreenY: number,
  quality: string,
  worldToScreenX: (wx: number) => number,
  worldToScreenY: (wy: number) => number
): void {
  ctx.save();

  const startCol = Math.max(0, Math.floor((engine.cameraX - width * 0.35) / TILE_SIZE));
  const endCol = Math.ceil((engine.cameraX + width * 0.9) / TILE_SIZE);
  ctx.font = '600 9px "Geist Mono", ui-monospace, monospace';
  ctx.textAlign = "center";

  for (let col = startCol; col <= endCol; col++) {
    const gx = worldToScreenX(col * TILE_SIZE);
    ctx.strokeStyle =
      col % 5 === 0 ? "rgba(56, 189, 248, 0.24)" : "rgba(148, 163, 184, 0.1)";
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
        : obj.type === "piston"
          ? computePistonRow(obj, engine.elapsedSeconds, engine.stage.bpm)
          : obj.row;
    const sBottom = worldToScreenY(-effRow * TILE_SIZE);
    const sTop = sBottom - oh;

    if (
      obj.type === "block" ||
      obj.type === "fading_block" ||
      obj.type === "piston" ||
      obj.type === "slope_up" ||
      obj.type === "slope_down"
    ) {
      ctx.strokeStyle = "#22C55E";
      ctx.lineWidth = 1.4;
      ctx.strokeRect(sx + 2, sTop, ow - 4, oh);
    } else if (obj.type === "spike" || obj.type === "spike_mini") {
      const isMini = obj.type === "spike_mini";
      const baseInsetX = isMini ? 12 : 14;
      const tipInsetX = isMini ? 15 : 17.5;
      const tInset = isMini ? 8 : 16;
      const hTop = obj.flipped ? sTop + 2 : sTop + tInset;
      const hBottom = obj.flipped ? sBottom - tInset : sBottom - 2;
      const bandSplit = sTop + oh * 0.56;
      ctx.strokeStyle = "#F43F5E";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(sx + baseInsetX, obj.flipped ? sTop + 2 : bandSplit, ow - baseInsetX * 2, (obj.flipped ? bandSplit - (sTop + 2) : hBottom - bandSplit));
      ctx.strokeRect(sx + tipInsetX, obj.flipped ? bandSplit : hTop, ow - tipInsetX * 2, (obj.flipped ? hBottom - bandSplit : bandSplit - hTop));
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

  const activeSz = engine.miniFlag ? PLAYER_SIZE * MINI_SCALE : PLAYER_SIZE;
  const inset = engine.miniFlag ? 2 : 3;
  const px = worldToScreenX(engine.playerX + inset);
  const py = worldToScreenY(engine.playerY + inset);
  ctx.strokeStyle = "#F59E0B";
  ctx.lineWidth = 1.8;
  ctx.strokeRect(px, py, activeSz - inset * 2, activeSz - inset);

  const colNow = (engine.playerX / TILE_SIZE).toFixed(1);
  const deaths = engine.saveData.deaths[engine.stage.id] ?? [];
  for (const dc of deaths) {
    const dx = worldToScreenX(dc * TILE_SIZE);
    if (dx < -20 || dx > width + 20) continue;
    ctx.fillStyle = "rgba(244, 63, 94, 0.35)";
    ctx.fillRect(dx - 3, groundScreenY - 10, 6, 10);
  }
  const label = `FPS ${engine.fpsEstimate} (${engine.avgFrameMs.toFixed(1)}ms · ${quality.toUpperCase()}) · col ${colNow} · ${engine.speedMultiplier.toFixed(2)}x · objs ${engine.objects.length}`;
  ctx.fillStyle = "rgba(15, 21, 35, 0.86)";
  ctx.fillRect(14, groundScreenY + 14, Math.min(width - 28, 490), 22);
  ctx.fillStyle = "#38BDF8";
  ctx.textAlign = "left";
  ctx.font = '600 10px "Geist Mono", ui-monospace, monospace';
  ctx.fillText(label, 22, groundScreenY + 29);

  ctx.restore();
}
