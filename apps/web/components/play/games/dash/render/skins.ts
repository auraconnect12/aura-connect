import type { DashEngine, DashRenderQualityTier } from "../dash-engine";
import { MINI_SCALE, PLAYER_SIZE } from "../engine/constants";
import { hexToRgba } from "./color-utils";
import { getCachedGlowStamp } from "./sprite-cache";
import type { ResolvedThemePalette } from "./themes";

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

function resolveActiveTrailColor(
  trailId: string,
  frac: number,
  palette: ResolvedThemePalette
): string {
  if (trailId === "trail_gold") return "#FBBF24";
  if (trailId === "trail_prism") {
    if (frac < 0.34) return "#22D3EE";
    if (frac < 0.68) return "#A78BFA";
    return "#F472B6";
  }
  return palette.accent;
}

export function renderPlayerTrail(
  ctx: CanvasRenderingContext2D,
  engine: DashEngine,
  palette: ResolvedThemePalette,
  worldToScreenX: (wx: number) => number,
  worldToScreenY: (wy: number) => number
): void {
  if (engine.trail.length <= 2 || engine.status === "crashed") return;

  const trailId = engine.saveData.unlocks.trails.includes(engine.settings.selectedTrail)
    ? engine.settings.selectedTrail
    : "trail_cyan";

  ctx.save();
  if (engine.vehicleMode === "wave") {
    // Crisp continuous diagonal line trail behind Wave
    ctx.beginPath();
    const first = engine.trail[0]!;
    ctx.moveTo(worldToScreenX(first.x), worldToScreenY(first.y));
    for (let i = 1; i < engine.trail.length; i++) {
      const pt = engine.trail[i]!;
      ctx.lineTo(worldToScreenX(pt.x), worldToScreenY(pt.y));
    }
    ctx.strokeStyle = hexToRgba(
      resolveActiveTrailColor(trailId, 0.5, palette),
      0.88
    );
    ctx.lineWidth = engine.miniFlag ? 4 : 6;
    ctx.lineJoin = "miter";
    ctx.lineCap = "square";
    ctx.stroke();
  } else {
    for (let i = 1; i < engine.trail.length; i++) {
      const prev = engine.trail[i - 1]!;
      const curr = engine.trail[i]!;
      const frac = i / engine.trail.length;
      const color = resolveActiveTrailColor(trailId, frac, palette);
      ctx.beginPath();
      ctx.moveTo(worldToScreenX(prev.x), worldToScreenY(prev.y));
      ctx.lineTo(worldToScreenX(curr.x), worldToScreenY(curr.y));
      ctx.strokeStyle = hexToRgba(color, curr.alpha * frac * 0.58);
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

export function renderPlayerAvatar(
  ctx: CanvasRenderingContext2D,
  engine: DashEngine,
  palette: ResolvedThemePalette,
  isDark: boolean,
  quality: DashRenderQualityTier,
  timeSec: number,
  worldToScreenX: (wx: number) => number,
  worldToScreenY: (wy: number) => number
): void {
  if (engine.status === "crashed") return;

  const pSize = engine.miniFlag ? PLAYER_SIZE * MINI_SCALE : PLAYER_SIZE;
  const cx = worldToScreenX(engine.playerX + pSize * 0.5);
  const cy = worldToScreenY(engine.playerY + pSize * 0.5);
  const half = PLAYER_SIZE * 0.5;
  const sizeScale = engine.miniFlag ? MINI_SCALE : 1;
  const scaleY = engine.squashY * sizeScale;
  const scaleX = (2 - engine.squashY) * sizeScale;
  const iconImg = getAuraDashIcon();

  const skinId = engine.saveData.unlocks.skins.includes(engine.settings.selectedSkin)
    ? engine.settings.selectedSkin
    : "aura_classic";

  const bodyFill =
    skinId === "skin_eclipse"
      ? "#070910"
      : skinId === "skin_aura_prime"
        ? "#102338"
        : skinId === "skin_core_ascendant"
          ? "#1B112E"
          : "#0F1523";

  const trimAccent =
    skinId === "skin_eclipse"
      ? "#38BDF8"
      : skinId === "skin_aura_prime"
        ? "#FBBF24"
        : skinId === "skin_core_ascendant"
          ? "#F472B6"
          : palette.accent;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scaleX, scaleY);

  // Sprite-cached player halo replaces heavy shadowBlur per frame (Section 8.6)
  if (isDark && quality !== "low") {
    const glow = getCachedGlowStamp(trimAccent);
    if (glow) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.42;
      ctx.drawImage(glow, -36, -36, 72, 72);
      ctx.restore();
    }
  }

  ctx.rotate((engine.playerRotation * Math.PI) / 180);

  if (engine.vehicleMode === "ship") {
    const thrusting = engine.isHoldingJump;
    const flameLen =
      (thrusting ? 24 : 11) + Math.sin(timeSec * 52) * (thrusting ? 6 : 2);

    const fGrad = ctx.createLinearGradient(-20, 0, -20 - flameLen, 0);
    fGrad.addColorStop(0, "#FFFFFF");
    fGrad.addColorStop(0.35, trimAccent);
    fGrad.addColorStop(1, hexToRgba(trimAccent, 0));
    ctx.fillStyle = fGrad;
    ctx.beginPath();
    ctx.moveTo(-18, -5.5);
    ctx.lineTo(-20 - flameLen, 0);
    ctx.lineTo(-18, 5.5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#182238";
    ctx.strokeStyle = trimAccent;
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

    ctx.fillStyle = bodyFill;
    ctx.beginPath();
    ctx.moveTo(half + 12, 0);
    ctx.lineTo(8, -14);
    ctx.lineTo(-18, -11);
    ctx.lineTo(-22, -6);
    ctx.lineTo(-22, 6);
    ctx.lineTo(-18, 11);
    ctx.lineTo(8, 14);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = isDark ? "rgba(255,255,255,0.9)" : trimAccent;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.fillStyle = trimAccent;
    ctx.beginPath();
    ctx.moveTo(half + 12, 0);
    ctx.lineTo(14, -6);
    ctx.lineTo(14, 6);
    ctx.closePath();
    ctx.fill();

    if (iconImg) {
      ctx.drawImage(iconImg, 82, 82, 251, 251, -11, -11, 22, 22);
    }
  } else if (engine.vehicleMode === "ball") {
    ctx.fillStyle = bodyFill;
    ctx.beginPath();
    ctx.arc(0, 0, half, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = isDark ? "rgba(255,255,255,0.9)" : trimAccent;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.fillStyle = trimAccent;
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
    ctx.beginPath();
    ctx.arc(0, -3, 12, Math.PI, 0);
    ctx.fillStyle = hexToRgba(trimAccent, 0.38);
    ctx.fill();
    ctx.strokeStyle = trimAccent;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = bodyFill;
    ctx.beginPath();
    ctx.roundRect(-half, -4, PLAYER_SIZE, 14, 7);
    ctx.fill();
    ctx.strokeStyle = isDark ? "rgba(255,255,255,0.88)" : trimAccent;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.fillStyle = trimAccent;
    [-10, 0, 10].forEach((nx) => {
      ctx.beginPath();
      ctx.arc(nx, 3, 2.2, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (engine.vehicleMode === "wave") {
    ctx.fillStyle = bodyFill;
    ctx.beginPath();
    ctx.moveTo(half + 4, 0);
    ctx.lineTo(-half + 2, -13);
    ctx.lineTo(-half + 7, 0);
    ctx.lineTo(-half + 2, 13);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = isDark ? "#FFFFFF" : trimAccent;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = trimAccent;
    ctx.beginPath();
    ctx.moveTo(half - 1, 0);
    ctx.lineTo(-4, -6);
    ctx.lineTo(-4, 6);
    ctx.closePath();
    ctx.fill();
  } else if (engine.vehicleMode === "robot") {
    // Bipedal mechanical Robot walker with visor eye & jet-boost thruster glow
    const stride = engine.isGrounded ? Math.sin(timeSec * 18 * engine.speedMultiplier) * 5 : 4;
    ctx.strokeStyle = isDark ? "rgba(255,255,255,0.85)" : trimAccent;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    // Legs
    ctx.beginPath();
    ctx.moveTo(-6, 7);
    ctx.lineTo(-6 - stride, half);
    ctx.moveTo(6, 7);
    ctx.lineTo(6 + stride, half);
    ctx.stroke();

    // Armored chassis
    ctx.fillStyle = bodyFill;
    ctx.beginPath();
    ctx.roundRect(-half + 4, -half + 2, PLAYER_SIZE - 8, 22, 6);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.stroke();

    // Glowing Visor slit
    ctx.fillStyle = trimAccent;
    ctx.beginPath();
    ctx.roundRect(-5, -half + 8, 17, 6, 3);
    ctx.fill();

    // Active thruster flare during variable jump boost hold
    if (engine.robotHoldTimer > 0 && !engine.isGrounded) {
      ctx.fillStyle = "#F97316";
      ctx.beginPath();
      ctx.moveTo(-5, 10);
      ctx.lineTo(0, 21);
      ctx.lineTo(5, 10);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    // High-Contrast Midnight Aura Cube + Selected Skin Styling
    ctx.fillStyle = bodyFill;
    ctx.beginPath();
    ctx.roundRect(-half, -half, PLAYER_SIZE, PLAYER_SIZE, 8);
    ctx.fill();

    ctx.strokeStyle =
      skinId === "skin_aura_prime"
        ? "#FBBF24"
        : isDark
          ? "rgba(255, 255, 255, 0.9)"
          : trimAccent;
    ctx.lineWidth = 2;
    ctx.stroke();

    if (skinId === "skin_eclipse") {
      // Crescent eclipse inner core
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.strokeStyle = trimAccent;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(3, -2, 7, 0, Math.PI * 2);
      ctx.fillStyle = "#F8FAFC";
      ctx.fill();
    } else if (iconImg) {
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
      ctx.fillStyle = trimAccent;
      ctx.beginPath();
      ctx.roundRect(-half + 7, -half + 7, PLAYER_SIZE - 14, PLAYER_SIZE - 14, 4);
      ctx.fill();
    }
  }

  ctx.restore();
}
