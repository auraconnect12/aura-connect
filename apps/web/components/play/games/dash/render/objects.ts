import type { DashEngine, DashRenderQualityTier } from "../dash-engine";
import {
  ORB_TRIGGER_RADIUS,
  PLAYER_SIZE,
  TILE_SIZE,
} from "../engine/constants";
import {
  computeFadingBlockAlpha,
  computeMovingSawRow,
  computePistonRow,
} from "../engine/collision";
import { hexToRgba } from "./color-utils";
import { getCachedGlowStamp } from "./sprite-cache";
import type { ResolvedThemePalette } from "./themes";

const PORTAL_META: Record<string, { color: string; tag: string }> = {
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
  portal_robot: { color: "#F97316", tag: "ROBOT" },
  portal_cube: { color: "#17ACBA", tag: "CUBE" },
  portal_size_mini: { color: "#EC4899", tag: "MINI" },
  portal_size_normal: { color: "#22C55E", tag: "1.0×" },
};

export interface VisiblePortalDrawItem {
  type: string;
  sx: number;
  ow: number;
  sTop: number;
  sBottom: number;
  col: number;
}

export function renderWorldObjects(
  ctx: CanvasRenderingContext2D,
  engine: DashEngine,
  palette: ResolvedThemePalette,
  isDark: boolean,
  beat: number,
  quality: DashRenderQualityTier,
  timeSec: number,
  viewLeft: number,
  viewRight: number,
  cY: number,
  pSize: number,
  worldToScreenX: (wx: number) => number,
  worldToScreenY: (wy: number) => number
): VisiblePortalDrawItem[] {
  const accent = palette.accent;
  const blockSkin = palette.theme.blockSkin;
  const hazardOutline = isDark
    ? "#F8FAFC"
    : "#0F1523";
  const hazardGlow = isDark ? palette.hazardColorDark : palette.hazardColorLight;
  const playerColNow = engine.playerX / TILE_SIZE;
  const portals: VisiblePortalDrawItem[] = [];

  for (const obj of engine.objects) {
    const wx = obj.col * TILE_SIZE;
    const ow = (obj.w ?? 1) * TILE_SIZE;
    const oh = (obj.h ?? 1) * TILE_SIZE;
    const sx = worldToScreenX(wx);
    if (sx > viewRight + TILE_SIZE * 2) break;
    if (sx + ow < viewLeft - TILE_SIZE * 2) continue;

    const effRow =
      obj.type === "saw_moving"
        ? computeMovingSawRow(obj, engine.elapsedSeconds, engine.stage.bpm)
        : obj.type === "piston"
          ? computePistonRow(obj, engine.elapsedSeconds, engine.stage.bpm)
          : obj.row;
    const sBottom = worldToScreenY(-effRow * TILE_SIZE);
    const sTop = sBottom - oh;
    const distCols = obj.col - playerColNow;
    const nearFocus = distCols > -1.5 && distCols <= 4;

    if (
      obj.type === "block" ||
      obj.type === "fading_block" ||
      obj.type === "piston"
    ) {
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
      // Piston hydraulic shaft anchored down to ground
      if (obj.type === "piston") {
        const floorY = worldToScreenY(0);
        const shaftW = Math.max(10, ow * 0.34);
        ctx.fillStyle = isDark ? "#2A1812" : "#332927";
        ctx.fillRect(sx + (ow - shaftW) * 0.5, sBottom, shaftW, Math.max(0, floorY - sBottom));
        ctx.strokeStyle = hexToRgba("#F97316", 0.55);
        ctx.lineWidth = 1.2;
        ctx.strokeRect(sx + (ow - shaftW) * 0.5, sBottom, shaftW, Math.max(0, floorY - sBottom));
      }
      ctx.fillStyle =
        obj.type === "piston"
          ? isDark
            ? "#2A140E"
            : "#271714"
          : blockSkin === "crystal"
            ? isDark
              ? "#1A1538"
              : "#191532"
            : blockSkin === "abyss"
              ? isDark
                ? "#0C2438"
                : "#112438"
              : blockSkin === "foundry"
                ? "#221410"
                : blockSkin === "cosmic"
                  ? "#141838"
                  : isDark
                    ? "#17223B"
                    : "#141D30";
      ctx.beginPath();
      ctx.roundRect(sx + 1, sTop + 1, ow - 2, oh - 2, blockSkin === "crystal" ? 2 : 5);
      ctx.fill();

      ctx.strokeStyle =
        obj.type === "fading_block" && fadeAlpha < 0.55
          ? hexToRgba("#A855F7", 0.78)
          : isDark
            ? "rgba(244, 247, 250, 0.18)"
            : "rgba(15, 21, 35, 0.25)";
      if (obj.type === "fading_block" && fadeAlpha < 0.7) {
        ctx.setLineDash([4, 4]);
      }
      ctx.lineWidth = 1.25;
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.clip();
      const tilesX = Math.max(1, Math.floor(obj.w ?? 1));
      ctx.strokeStyle = hexToRgba(
        obj.type === "fading_block" ? "#A855F7" : accent,
        0.25
      );
      ctx.lineWidth = 1;
      for (let tx = 0; tx < tilesX; tx++) {
        const bx = sx + tx * TILE_SIZE;
        if (blockSkin === "crystal") {
          ctx.beginPath();
          ctx.moveTo(bx + 6, sTop + 6);
          ctx.lineTo(bx + TILE_SIZE - 6, sBottom - 6);
          ctx.moveTo(bx + TILE_SIZE - 6, sTop + 6);
          ctx.lineTo(bx + 6, sBottom - 6);
          ctx.stroke();
        } else if (blockSkin === "synth" || blockSkin === "hyper") {
          ctx.strokeRect(
            bx + 10,
            sTop + 10,
            TILE_SIZE - 20,
            Math.max(8, Math.min(oh, TILE_SIZE) - 20)
          );
          ctx.fillStyle = hexToRgba(accent, 0.35);
          ctx.fillRect(bx + TILE_SIZE * 0.5 - 2, sTop + oh * 0.5 - 2, 4, 4);
        } else {
          ctx.strokeRect(
            bx + 9,
            sTop + 9,
            TILE_SIZE - 18,
            Math.max(8, Math.min(oh, TILE_SIZE) - 18)
          );
        }
      }

      // Crisp 2px top landing surface highlight edge (Section 8.3)
      ctx.fillStyle = obj.type === "fading_block" ? "#A855F7" : accent;
      ctx.fillRect(sx + 2, sTop + 1, ow - 4, 2.5);
      if (engine.gravityDirection === -1) {
        ctx.fillStyle = "#38BDF8";
        ctx.fillRect(sx + 2, sBottom - 3.5, ow - 4, 2.5);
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
      } else if (obj.type === "slope_up") {
        ctx.moveTo(sx, sTop);
        ctx.lineTo(sx + ow, sTop);
        ctx.lineTo(sx + ow, sBottom);
      } else {
        ctx.moveTo(sx, sTop);
        ctx.lineTo(sx + ow, sTop);
        ctx.lineTo(sx, sBottom);
      }
      ctx.closePath();
      ctx.fillStyle = isDark ? "#17223B" : "#141D30";
      ctx.fill();
      ctx.strokeStyle = obj.flipped ? "#38BDF8" : accent;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.restore();
    } else if (obj.type === "sawblade" || obj.type === "saw_moving") {
      if (obj.type === "saw_moving" && obj.moveAmp) {
        const railCenterX = sx + ow * 0.5;
        const railMinY =
          worldToScreenY(-(obj.row + obj.moveAmp) * TILE_SIZE) - oh * 0.5;
        const railMaxY =
          worldToScreenY(-(obj.row - obj.moveAmp) * TILE_SIZE) - oh * 0.5;
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = hexToRgba(hazardGlow, 0.38);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(railCenterX, railMinY);
        ctx.lineTo(railCenterX, railMaxY);
        ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      const cx = sx + ow * 0.5;
      const cy = sBottom - oh * 0.5;
      const rOuter = Math.min(ow, oh) * 0.48 * (1 + beat * 0.04);
      const rInner = rOuter * 0.68;
      const teeth = 10;

      ctx.translate(cx, cy);
      // Beat-synced angular velocity
      const angVel = (engine.stage.bpm / 120) * 5.0;
      ctx.rotate(timeSec * angVel);

      ctx.beginPath();
      ctx.arc(0, 0, rOuter + 4, 0, Math.PI * 2);
      ctx.strokeStyle = hexToRgba(hazardGlow, nearFocus ? 0.45 : 0.28);
      ctx.lineWidth = 1.4;
      ctx.stroke();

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
      ctx.strokeStyle = hazardGlow;
      ctx.lineWidth = nearFocus ? 2.1 : 1.8;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, rInner * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = accent;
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
      const spikeScale = !isFake && beat > 0.02 ? 1 + beat * 0.04 : 1;

      if (spikeScale > 1.001) {
        ctx.translate(midX, baseLine);
        ctx.scale(1, spikeScale);
        ctx.translate(-midX, -baseLine);
      }

      if (isFake) {
        ctx.globalAlpha = 0.38;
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

        // Faceted inner split highlight
        ctx.beginPath();
        ctx.moveTo(sx + 3, baseLine);
        ctx.lineTo(midX, tipY);
        ctx.lineTo(midX, baseLine);
        ctx.closePath();
        ctx.fillStyle = isDark ? hexToRgba(hazardGlow, 0.22) : "rgba(255,255,255,0.1)";
        ctx.fill();
      }

      ctx.beginPath();
      ctx.moveTo(sx + 3, baseLine);
      ctx.lineTo(midX, tipY);
      ctx.lineTo(sx + ow - 3, baseLine);
      ctx.closePath();
      ctx.strokeStyle = isFake ? accent : nearFocus ? hazardOutline : hazardGlow;
      ctx.lineWidth = isFake ? 1.4 : 2.0; // Section 6.5: 2px high-contrast hazard outline
      ctx.lineJoin = "round";
      ctx.stroke();

      if (!isFake) {
        ctx.beginPath();
        ctx.arc(midX, tipDotY, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = hazardGlow;
        ctx.fill();
      }
      ctx.restore();
    } else if (
      obj.type === "pad" ||
      obj.type === "pad_low" ||
      obj.type === "pad_blue" ||
      obj.type === "pad_red"
    ) {
      ctx.save();
      const padColor =
        obj.type === "pad_red"
          ? "#F43F5E"
          : obj.type === "pad_low"
            ? "#F59E0B"
            : obj.type === "pad_blue"
              ? "#38BDF8"
              : accent;
      const pulse = 0.5 + 0.5 * Math.sin(timeSec * 8) + beat * 0.35;
      const yAnchor = obj.flipped ? sTop : sBottom;
      const dir = obj.flipped ? 1 : -1;

      const pGrad = ctx.createLinearGradient(sx, yAnchor, sx, yAnchor + dir * 24);
      pGrad.addColorStop(0, hexToRgba(padColor, Math.min(0.85, 0.42 + pulse * 0.24)));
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
      const cy = yAnchor + dir * (16 + pulse * 3.5);
      ctx.strokeStyle = padColor;
      ctx.lineWidth = 1.9;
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
      obj.type === "orb_green" ||
      obj.type === "orb_black" ||
      obj.type === "orb_dash"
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
        obj.type === "orb_dash"
          ? "#22D3EE"
          : obj.type === "orb_black"
            ? "#0F1523"
            : obj.type === "orb_super"
              ? "#F59E0B"
              : obj.type === "orb_flip"
                ? "#38BDF8"
                : obj.type === "orb_pink"
                  ? "#EC4899"
                  : obj.type === "orb_green"
                    ? "#22C55E"
                    : accent;
      // Section 6.2/8.3: orb pulses +8% on beat!
      const pulse = 1 + Math.sin(timeSec * 6) * 0.05 + beat * 0.08;

      if (isDark && quality !== "low" && !obj.triggered) {
        const glow = getCachedGlowStamp(orbColor);
        if (glow) {
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = inRange ? 0.55 : 0.28;
          ctx.drawImage(glow, cx - 28, cy - 28, 56, 56);
          ctx.restore();
        }
      }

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

      // Outer double ring for high contrast
      ctx.beginPath();
      ctx.arc(0, 0, 22 * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = hexToRgba(orbColor, obj.triggered ? 0.14 : 0.36);
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, inRange ? 12.5 : 11, 0, Math.PI * 2);
      ctx.fillStyle = obj.triggered ? hexToRgba(orbColor, 0.2) : hexToRgba(orbColor, 0.92);
      ctx.fill();

      if (obj.type === "orb_black") {
        ctx.strokeStyle = "#F8FAFC";
        ctx.lineWidth = 2;
        ctx.stroke();
        // Downward slam arrow motif
        ctx.beginPath();
        ctx.moveTo(-4, -2);
        ctx.lineTo(0, 4);
        ctx.lineTo(4, -2);
        ctx.stroke();
      } else if (obj.type === "orb_dash") {
        // Horizontal forward arrow motif inside Dash orb
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-5, -3);
        ctx.lineTo(4, 0);
        ctx.lineTo(-5, 3);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = "#FFFFFF";
        ctx.fill();
      }
      ctx.restore();
    } else if (obj.type === "coin") {
      ctx.save();
      const cx = sx + ow * 0.5;
      const cy = sBottom - oh * 0.5;
      const shimmer = 1 + Math.sin(timeSec * 4.5 + obj.col) * 0.08 + beat * 0.05;
      ctx.translate(cx, cy);
      ctx.scale(Math.cos(timeSec * 2.8) * 0.22 + 0.78, shimmer);
      if (obj.triggered) {
        ctx.globalAlpha = 0.24;
      }
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(251, 191, 36, 0.24)";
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
      const topY = Math.max(cY, sTop);
      portals.push({
        type: obj.type,
        sx,
        ow,
        sTop: topY,
        sBottom,
        col: obj.col,
      });

      // Back half of portal ellipse drawn behind player (Section 8.3)
      const meta = PORTAL_META[obj.type] ?? { color: accent, tag: "GATE" };
      const cx = sx + ow * 0.5;
      const midY = (topY + sBottom) * 0.5;
      const rx = 14;
      const ry = Math.max(24, (sBottom - topY) * 0.48);

      ctx.save();
      const pGrad = ctx.createLinearGradient(cx - 16, 0, cx + 16, 0);
      pGrad.addColorStop(0, hexToRgba(meta.color, 0));
      pGrad.addColorStop(0.5, hexToRgba(meta.color, 0.2));
      pGrad.addColorStop(1, hexToRgba(meta.color, 0));
      ctx.fillStyle = pGrad;
      ctx.fillRect(cx - 16, topY, 32, sBottom - topY);

      ctx.beginPath();
      ctx.ellipse(cx, midY, rx, ry, 0, Math.PI * 0.5, Math.PI * 1.5);
      ctx.strokeStyle = hexToRgba(meta.color, 0.85);
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Inner swirling particles inside portal aperture
      if (quality !== "low") {
        for (let sp = 0; sp < 4; sp++) {
          const a = timeSec * 4 + sp * (Math.PI * 0.5);
          const px = cx + Math.cos(a) * 6;
          const py = midY + Math.sin(a) * (ry * 0.55);
          ctx.fillStyle = hexToRgba(meta.color, 0.72);
          ctx.beginPath();
          ctx.arc(px, py, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  }

  return portals;
}

/**
 * Draws the front overlapping half of portals & label pills AFTER the player sprite (depth split).
 */
export function renderPortalFrontPass(
  ctx: CanvasRenderingContext2D,
  portals: readonly VisiblePortalDrawItem[],
  fallbackAccent: string,
  timeSec: number
): void {
  for (const p of portals) {
    const meta = PORTAL_META[p.type] ?? { color: fallbackAccent, tag: "GATE" };
    const cx = p.sx + p.ow * 0.5;
    const midY = (p.sTop + p.sBottom) * 0.5;
    const rx = 14;
    const ry = Math.max(24, (p.sBottom - p.sTop) * 0.48);

    ctx.save();
    ctx.setLineDash([7, 6]);
    ctx.lineDashOffset = -timeSec * 36;
    ctx.beginPath();
    ctx.ellipse(cx, midY, rx, ry, 0, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.strokeStyle = meta.color;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = meta.color;
    ctx.font = '700 9px "Geist Mono", ui-monospace, monospace';
    ctx.textAlign = "center";
    ctx.fillText(meta.tag, cx, p.sTop + 20);
    ctx.restore();
  }
}

export function renderCheckpoints(
  ctx: CanvasRenderingContext2D,
  engine: DashEngine,
  width: number,
  worldToScreenX: (wx: number) => number,
  worldToScreenY: (wy: number) => number
): void {
  if (!engine.practiceMode || engine.checkpoints.count === 0) return;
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
