import { soundEngine } from "../../engine/sound-engine";
import {
  BIOME_PALETTES,
  CEILING_ROW,
  DASH_STAGES,
  type DashObject,
  type DashStageBiome,
  type DashStageConfig,
  type DashStageId,
  EndlessStreamDeck,
  cloneStageObjects,
} from "./dash-levels";

export type DashStatus = "ready" | "playing" | "paused" | "crashed" | "victory";
export type DashVehicleMode = "cube" | "ship";

export interface DashParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: "accent" | "ink" | "white" | "coral";
}

export interface DashTrailPoint {
  x: number;
  y: number;
  alpha: number;
}

export interface DashShockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: "accent" | "white" | "coral";
}

export interface DashHudSnapshot {
  status: DashStatus;
  stageId: DashStageId;
  stageName: string;
  attempt: number;
  progressPct: number;
  bestPct: number;
  score: number;
  speedMultiplier: number;
  elapsedSeconds: number;
  vehicleMode: DashVehicleMode;
  gravityInverted: boolean;
  banner: string | null;
}

// ── Authentic Geometry Dash Tuned Physics Constants (Fixed 240Hz Sub-stepping) ──
export const TILE_SIZE = 44;
export const PLAYER_SIZE = 40;
export const CEILING_Y = -CEILING_ROW * TILE_SIZE; // -374px

export const FIXED_DT = 1 / 240;
export const GRAVITY = 3850; // px/s²
export const MAX_FALL_SPEED = 1150;
export const JUMP_VELOCITY_MAG = 865; // px/s -> 2.21-tile apex, 4.66-tile flat jump
export const PAD_VELOCITY_MAG = 1240; // px/s -> 4.54-tile apex -> lands on skybridge
export const PAD_LOW_VELOCITY_MAG = 975; // px/s -> 2.80-tile crisp low hop
export const ORB_VELOCITY_MAG = 855; // px/s
export const ORB_SUPER_VELOCITY_MAG = 1190; // px/s -> high canyon vault
export const ORB_FLIP_VELOCITY_MAG = 620; // px/s -> launches after flipping gravity
export const ORB_TRIGGER_RADIUS = TILE_SIZE * 1.35;

// Aero Glider (Ship) physics
export const SHIP_GRAVITY = 1520;
export const SHIP_THRUST = 3250;
export const SHIP_MAX_VY = 590;

// Exact 180° rotation per single flat-ground jump
const JUMP_ROTATION_DEG_PER_SEC =
  180 / ((2 * JUMP_VELOCITY_MAG) / GRAVITY);

const BIOME_CYCLE_KEYS = ["dawn", "horizon", "inversion", "velocity", "apex"] as const;

export class DashEngine {
  public stage: DashStageConfig = DASH_STAGES[0]!;
  public activeBiome: DashStageBiome = DASH_STAGES[0]!.biome;
  public status: DashStatus = "ready";
  public objects: DashObject[] = [];

  // Player Physics State
  public playerX = 0;
  public playerY = -PLAYER_SIZE;
  public playerVy = 0;
  public playerRotation = 0;
  public isGrounded = true;
  public squashY = 1;
  public gravityDirection: 1 | -1 = 1;
  public vehicleMode: DashVehicleMode = "cube";

  public speedMultiplier = 1;
  public attempt = 1;
  public score = 0;
  public bestPct = 0;
  public elapsedSeconds = 0;
  public banner: string | null = null;
  private bannerTimer = 0;

  // Camera & Juice
  public cameraX = 0;
  public cameraY = 0;
  public shakeTime = 0;
  public shakeIntensity = 0;
  public beatPulse = 0;

  public particles: DashParticle[] = [];
  public trail: DashTrailPoint[] = [];
  public shockwaves: DashShockwave[] = [];

  // Input & Buffering
  public isHoldingJump = false;
  private orbBufferArmed = false;
  private jumpBufferTimer = 0;
  private accumulator = 0;
  private crashResetTimer = 0;

  // Endless streaming state
  private endlessDeck: EndlessStreamDeck | undefined;
  private endlessNextCol = 15;
  private lastEndlessSector = 0;

  private lastHudEmitAt = 0;
  private groundDustTimer = 0;
  private trailTimer = 0;
  private silentMode = false;

  private onHudChange?: (snapshot: DashHudSnapshot) => void;

  constructor(
    onHudChange?: (snapshot: DashHudSnapshot) => void,
    options?: { silent?: boolean }
  ) {
    this.onHudChange = onHudChange;
    this.silentMode = Boolean(options?.silent);
    this.selectStage("dawn", false);
  }

  public selectStage(stageId: DashStageId, startImmediately = false): void {
    const found = DASH_STAGES.find((s) => s.id === stageId) ?? DASH_STAGES[0]!;
    this.stage = found;
    this.attempt = 1;
    this.bestPct = this.loadBestPct(found.id);
    this.resetRun(startImmediately);
  }

  private loadBestPct(id: DashStageId): number {
    if (this.silentMode || typeof window === "undefined") return 0;
    try {
      return Number(window.localStorage.getItem(`aura_dash_best_${id}`) || "0") || 0;
    } catch {
      return 0;
    }
  }

  private saveBestPct(id: DashStageId, value: number): void {
    if (value <= this.bestPct) return;
    this.bestPct = value;
    if (this.silentMode || typeof window === "undefined") return;
    try {
      window.localStorage.setItem(`aura_dash_best_${id}`, String(value));
    } catch {
      // ignore
    }
  }

  private showBanner(text: string, duration = 2.4): void {
    this.banner = text;
    this.bannerTimer = duration;
  }

  public resetRun(startImmediately: boolean): void {
    if (!this.silentMode) soundEngine.stopDashBeat();

    if (this.stage.id === "endless") {
      // Fresh unique procedural seed every run!
      this.endlessDeck = new EndlessStreamDeck(
        this.silentMode ? 123456 : undefined
      );
      const res = cloneStageObjects(this.stage, this.endlessDeck);
      this.objects = res.objects;
      this.endlessNextCol = res.nextCol + 4;
      this.lastEndlessSector = 0;
    } else {
      const res = cloneStageObjects(this.stage);
      this.objects = res.objects;
    }

    this.activeBiome = this.stage.biome;
    this.playerX = 0;
    this.playerY = -PLAYER_SIZE;
    this.playerVy = 0;
    this.playerRotation = 0;
    this.isGrounded = true;
    this.squashY = 1;
    this.gravityDirection = 1;
    this.vehicleMode = "cube";

    this.speedMultiplier = 1;
    this.score = 0;
    this.elapsedSeconds = 0;
    this.banner = null;
    this.bannerTimer = 0;

    this.cameraX = 0;
    this.cameraY = 0;
    this.shakeTime = 0;
    this.crashResetTimer = 0;
    this.jumpBufferTimer = 0;
    this.orbBufferArmed = false;
    this.accumulator = 0;
    this.particles = [];
    this.trail = [];
    this.shockwaves = [];

    this.status = startImmediately ? "playing" : "ready";
    if (startImmediately && !this.silentMode) {
      soundEngine.startDashBeat(this.stage.bpm);
    }
    this.emitHud(true);
  }

  public start(): void {
    if (this.status === "ready") {
      this.status = "playing";
      if (!this.silentMode) {
        soundEngine.unlock();
        soundEngine.startDashBeat(this.stage.bpm);
      }
      this.emitHud(true);
    } else if (this.status === "paused") {
      this.status = "playing";
      if (!this.silentMode) soundEngine.startDashBeat(this.stage.bpm);
      this.emitHud(true);
    } else if (this.status === "crashed" || this.status === "victory") {
      this.attempt += 1;
      this.resetRun(true);
    }
  }

  public togglePause(): void {
    if (this.status === "playing") {
      this.status = "paused";
      if (!this.silentMode) {
        soundEngine.stopDashBeat();
        soundEngine.playHoverTick(400);
      }
      this.emitHud(true);
    } else if (this.status === "paused") {
      this.status = "playing";
      if (!this.silentMode) {
        soundEngine.startDashBeat(this.stage.bpm);
        soundEngine.playHoverTick(580);
      }
      this.emitHud(true);
    }
  }

  public pressJump(): void {
    if (!this.silentMode) soundEngine.unlock();
    if (this.status === "ready") {
      this.start();
      return;
    }
    if (this.status === "crashed" && this.crashResetTimer < 0.42) {
      this.attempt += 1;
      this.resetRun(true);
      return;
    }
    if (this.status !== "playing") return;

    this.isHoldingJump = true;
    this.jumpBufferTimer = 0.14;
    this.orbBufferArmed = true;
  }

  public releaseJump(): void {
    this.isHoldingJump = false;
    this.orbBufferArmed = false;
  }

  public getProgressPct(): number {
    if (this.stage.lengthCols > 0) {
      const pct = (this.playerX / (this.stage.lengthCols * TILE_SIZE)) * 100;
      return Math.max(0, Math.min(100, Math.round(pct)));
    }
    return Math.floor(this.playerX / TILE_SIZE);
  }

  public getHudSnapshot(): DashHudSnapshot {
    return {
      status: this.status,
      stageId: this.stage.id,
      stageName: this.stage.name,
      attempt: this.attempt,
      progressPct: this.getProgressPct(),
      bestPct: this.bestPct,
      score: this.score,
      speedMultiplier: Number(this.speedMultiplier.toFixed(2)),
      elapsedSeconds: Math.floor(this.elapsedSeconds),
      vehicleMode: this.vehicleMode,
      gravityInverted: this.gravityDirection === -1,
      banner: this.banner,
    };
  }

  private emitHud(force = false): void {
    if (!this.onHudChange) return;
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (!force && now - this.lastHudEmitAt < 85) return;
    this.lastHudEmitAt = now;
    this.onHudChange(this.getHudSnapshot());
  }

  private spawnParticles(
    x: number,
    y: number,
    count: number,
    color: DashParticle["color"],
    speedMin = 90,
    speedMax = 360,
    sizeMin = 3,
    sizeMax = 8
  ): void {
    if (this.silentMode) return;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = speedMin + Math.random() * (speedMax - speedMin);
      const maxLife = 0.35 + Math.random() * 0.45;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 60 * this.gravityDirection,
        size: sizeMin + Math.random() * (sizeMax - sizeMin),
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 14,
        alpha: 1,
        life: 0,
        maxLife,
        color,
      });
    }
  }

  private triggerCrash(): void {
    if (this.status !== "playing") return;
    this.status = "crashed";
    this.crashResetTimer = 0.58;
    this.shakeTime = 0.22;
    this.shakeIntensity = 9;
    this.isHoldingJump = false;
    this.orbBufferArmed = false;

    const currentProgress = this.getProgressPct();
    this.saveBestPct(this.stage.id, currentProgress);

    const cx = this.playerX + PLAYER_SIZE * 0.5;
    const cy = this.playerY + PLAYER_SIZE * 0.5;
    this.spawnParticles(cx, cy, 24, "accent", 120, 480, 4, 11);
    this.spawnParticles(cx, cy, 12, "white", 80, 320, 3, 7);
    if (!this.silentMode) {
      this.shockwaves.push({
        x: cx,
        y: cy,
        radius: 10,
        maxRadius: 110,
        alpha: 0.9,
        color: "coral",
      });
      soundEngine.stopDashBeat();
      soundEngine.playDashCrash();
    }
    this.emitHud(true);
  }

  private triggerVictory(): void {
    if (this.status !== "playing") return;
    this.status = "victory";
    this.saveBestPct(this.stage.id, 100);
    this.score += 500;

    const cx = this.playerX + PLAYER_SIZE * 0.5;
    const cy = this.playerY + PLAYER_SIZE * 0.5;
    this.spawnParticles(cx, cy, 32, "accent", 120, 520, 4, 10);
    if (!this.silentMode) {
      this.shockwaves.push({
        x: cx,
        y: cy,
        radius: 16,
        maxRadius: 160,
        alpha: 0.95,
        color: "accent",
      });
      soundEngine.stopDashBeat();
      soundEngine.playDashVictory();
    }
    this.emitHud(true);
  }

  public stepFixed(dt = FIXED_DT): void {
    if (this.status !== "playing") return;

    this.elapsedSeconds += dt;
    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }
    if (this.bannerTimer > 0) {
      this.bannerTimer = Math.max(0, this.bannerTimer - dt);
      if (this.bannerTimer <= 0) this.banner = null;
    }

    // Dynamic Procedural Endless Streaming + Evolving Sectors
    if (this.stage.id === "endless" && this.endlessDeck) {
      this.speedMultiplier = Math.min(1.36, 1 + this.elapsedSeconds * 0.0038);
      const currentCol = this.playerX / TILE_SIZE;

      // Every 140m (140 cols), shift visual biome & announce new sector!
      const sectorIdx = Math.floor(currentCol / 140);
      if (sectorIdx > this.lastEndlessSector) {
        this.lastEndlessSector = sectorIdx;
        const bKey = BIOME_CYCLE_KEYS[sectorIdx % BIOME_CYCLE_KEYS.length] ?? "horizon";
        this.activeBiome = BIOME_PALETTES[bKey] ?? this.stage.biome;
        this.showBanner(`SECTOR 0${sectorIdx + 1} · ${this.activeBiome.label}`);
      }

      while (this.endlessNextCol < currentCol + 48) {
        this.endlessNextCol = this.endlessDeck.appendNext(
          this.objects,
          this.endlessNextCol,
          this.speedMultiplier
        );
      }
      if (this.objects.length > 110) {
        this.objects = this.objects.filter((o) => o.col + (o.w ?? 1) > currentCol - 16);
      }
    }

    const vx = this.stage.baseSpeed * this.speedMultiplier;
    const prevTop = this.playerY;
    const prevBottom = this.playerY + PLAYER_SIZE;

    // 1. Horizontal progress
    this.playerX += vx * dt;
    this.score = Math.floor((this.playerX / TILE_SIZE) * 10);

    // 2. Airborne Orb Buffering (Orb, Super Orb, Gravity Flip Orb)
    const pCenterX = this.playerX + PLAYER_SIZE * 0.5;
    const pCenterY = this.playerY + PLAYER_SIZE * 0.5;

    if (this.orbBufferArmed && !this.isGrounded) {
      for (const obj of this.objects) {
        if (
          (obj.type !== "orb" &&
            obj.type !== "orb_super" &&
            obj.type !== "orb_flip") ||
          obj.triggered
        ) {
          continue;
        }
        const ox = obj.col * TILE_SIZE + TILE_SIZE * 0.5;
        const oy = -(obj.row * TILE_SIZE + TILE_SIZE * 0.5);
        if (Math.hypot(pCenterX - ox, pCenterY - oy) <= ORB_TRIGGER_RADIUS) {
          obj.triggered = true;
          this.orbBufferArmed = false;
          this.jumpBufferTimer = 0;
          this.isGrounded = false;
          this.squashY = 1.2;

          if (obj.type === "orb_flip") {
            this.gravityDirection = this.gravityDirection === 1 ? -1 : 1;
            this.playerVy = -ORB_FLIP_VELOCITY_MAG * this.gravityDirection;
          } else if (obj.type === "orb_super") {
            this.playerVy = -ORB_SUPER_VELOCITY_MAG * this.gravityDirection;
          } else {
            this.playerVy = -ORB_VELOCITY_MAG * this.gravityDirection;
          }

          if (!this.silentMode) {
            this.shockwaves.push({
              x: ox,
              y: oy,
              radius: 12,
              maxRadius: obj.type === "orb_super" ? 95 : 72,
              alpha: 0.92,
              color: "accent",
            });
            this.spawnParticles(ox, oy, 12, "accent", 70, 230, 3, 6);
            soundEngine.playDashOrb();
          }
          break;
        }
      }
    }

    // 3. Vertical Gravity / Glider Physics Integration
    const wasGrounded = this.isGrounded;
    if (this.vehicleMode === "ship") {
      // Aero Glider: smooth thrust vs gentle fall
      const accel = this.isHoldingJump
        ? -SHIP_THRUST * this.gravityDirection
        : SHIP_GRAVITY * this.gravityDirection;
      this.playerVy = Math.max(
        -SHIP_MAX_VY,
        Math.min(SHIP_MAX_VY, this.playerVy + accel * dt)
      );
      this.playerY += this.playerVy * dt;
      this.isGrounded = false;

      // Bounded smoothly between floor and ceiling in Glider mode
      if (this.playerY + PLAYER_SIZE >= 0) {
        this.playerY = -PLAYER_SIZE;
        if (this.playerVy > 0) this.playerVy = 0;
      } else if (this.playerY <= CEILING_Y) {
        this.playerY = CEILING_Y;
        if (this.playerVy < 0) this.playerVy = 0;
      }
    } else {
      // Cube mode: snappy GD gravity (down when +1, up toward ceiling when -1)
      this.playerVy += GRAVITY * this.gravityDirection * dt;
      if (this.gravityDirection === 1) {
        this.playerVy = Math.min(MAX_FALL_SPEED, this.playerVy);
      } else {
        this.playerVy = Math.max(-MAX_FALL_SPEED, this.playerVy);
      }
      this.playerY += this.playerVy * dt;
      this.isGrounded = false;

      // Floor (gravity +1) or Ceiling (gravity -1) landing
      if (this.gravityDirection === 1 && this.playerY + PLAYER_SIZE >= 0) {
        this.playerY = -PLAYER_SIZE;
        this.playerVy = 0;
        this.isGrounded = true;
      } else if (this.gravityDirection === -1 && this.playerY <= CEILING_Y) {
        this.playerY = CEILING_Y;
        this.playerVy = 0;
        this.isGrounded = true;
      } else if (this.playerY < CEILING_Y - 120 || this.playerY > 120) {
        // Out-of-bounds safety fail-safe
        this.triggerCrash();
        return;
      }
    }

    // 4. Axis-Aligned Object Collisions (AABB)
    const pLeft = this.playerX + 3;
    const pRight = this.playerX + PLAYER_SIZE - 3;
    const pTop = this.playerY + 3;
    const pBottom = this.playerY + PLAYER_SIZE;

    for (const obj of this.objects) {
      const ox = obj.col * TILE_SIZE;
      const ow = (obj.w ?? 1) * TILE_SIZE;
      const oh = (obj.h ?? 1) * TILE_SIZE;
      const oBottom = -obj.row * TILE_SIZE;
      const oTop = oBottom - oh;

      if (ox + ow < pLeft - TILE_SIZE || ox > pRight + TILE_SIZE) continue;

      if (obj.type === "block") {
        const overlapX = pRight > ox + 2 && pLeft < ox + ow - 2;
        const overlapY = pBottom > oTop && pTop < oBottom;
        if (overlapX && overlapY) {
          if (this.vehicleMode === "ship") {
            // In Glider mode, gracefully slide along top/bottom faces, crash only on wall impact!
            if (prevBottom <= oTop + 16) {
              this.playerY = oTop - PLAYER_SIZE;
              if (this.playerVy > 0) this.playerVy = 0;
            } else if (prevTop >= oBottom - 16) {
              this.playerY = oBottom;
              if (this.playerVy < 0) this.playerVy = 0;
            } else {
              this.triggerCrash();
              return;
            }
          } else if (this.gravityDirection === 1) {
            if (this.playerVy >= 0 && prevBottom <= oTop + 18) {
              this.playerY = oTop - PLAYER_SIZE;
              this.playerVy = 0;
              this.isGrounded = true;
            } else {
              this.triggerCrash();
              return;
            }
          } else {
            // Inverted gravity: land on UNDERSIDE (oBottom) of platforms!
            if (this.playerVy <= 0 && prevTop >= oBottom - 18) {
              this.playerY = oBottom;
              this.playerVy = 0;
              this.isGrounded = true;
            } else {
              this.triggerCrash();
              return;
            }
          }
        }
      } else if (obj.type === "sawblade") {
        // Spinning Sawblade circular hitbox (fair inner gear radius)
        const sxCenter = ox + ow * 0.5;
        const syCenter = oBottom - oh * 0.5;
        const radius = Math.min(ow, oh) * 0.36;
        const nearestX = Math.max(pLeft, Math.min(sxCenter, pRight));
        const nearestY = Math.max(pTop, Math.min(syCenter, pBottom));
        if (Math.hypot(sxCenter - nearestX, syCenter - nearestY) < radius) {
          this.triggerCrash();
          return;
        }
      } else if (obj.type === "spike") {
        const sLeft = ox + 12;
        const sRight = ox + ow - 12;
        const sTop = obj.flipped ? oTop : oTop + 14;
        const sBottom = obj.flipped ? oBottom - 14 : oBottom;
        if (pRight > sLeft && pLeft < sRight && pBottom > sTop && pTop < sBottom) {
          this.triggerCrash();
          return;
        }
      } else if ((obj.type === "pad" || obj.type === "pad_low") && !obj.triggered) {
        const padTop = obj.flipped ? oTop : oBottom - 16;
        const padBottom = obj.flipped ? oTop + 16 : oBottom;
        if (pRight > ox + 4 && pLeft < ox + ow - 4 && pBottom >= padTop && pTop <= padBottom) {
          obj.triggered = true;
          const mag =
            obj.type === "pad_low" ? PAD_LOW_VELOCITY_MAG : PAD_VELOCITY_MAG;
          this.playerVy = -mag * this.gravityDirection;
          this.isGrounded = false;
          this.squashY = 1.24;
          if (!this.silentMode) {
            this.shockwaves.push({
              x: ox + ow * 0.5,
              y: obj.flipped ? oTop + 6 : oBottom - 6,
              radius: 10,
              maxRadius: 76,
              alpha: 0.92,
              color: "accent",
            });
            this.spawnParticles(
              ox + ow * 0.5,
              obj.flipped ? oTop + 8 : oBottom - 8,
              12,
              "accent",
              80,
              260,
              3,
              6
            );
            soundEngine.playDashPad();
          }
        }
      } else if (obj.type.startsWith("portal_") && !obj.triggered) {
        if (pRight > ox && pLeft < ox + ow && pBottom > oTop && pTop < oBottom) {
          obj.triggered = true;
          if (obj.type === "portal_fast") {
            this.speedMultiplier = 1.25;
            this.showBanner("SPEED PORTAL · 1.25×", 1.8);
          } else if (obj.type === "portal_hyper") {
            this.speedMultiplier = 1.4;
            this.showBanner("HYPER PORTAL · 1.40×", 1.8);
          } else if (obj.type === "portal_turbo") {
            this.speedMultiplier = 1.52;
            this.showBanner("TURBO PORTAL · 1.52×", 1.8);
          } else if (obj.type === "portal_normal") {
            this.speedMultiplier = 1.0;
          } else if (obj.type === "portal_gravity_flip") {
            this.gravityDirection = -1;
            this.isGrounded = false;
            this.playerVy = Math.min(this.playerVy, -260);
            this.showBanner("GRAVITY INVERTED", 1.8);
          } else if (obj.type === "portal_gravity_normal") {
            this.gravityDirection = 1;
            this.isGrounded = false;
            this.playerVy = Math.max(this.playerVy, 260);
            this.showBanner("GRAVITY RESTORED", 1.5);
          } else if (obj.type === "portal_ship") {
            this.vehicleMode = "ship";
            this.gravityDirection = 1;
            this.playerVy *= 0.35;
            this.showBanner("AERO ROCKET · HOLD TO ASCEND", 2.4);
          } else if (obj.type === "portal_cube") {
            this.vehicleMode = "cube";
            this.gravityDirection = 1;
            this.playerRotation = Math.round(this.playerRotation / 90) * 90;
            this.showBanner("CUBE MODE", 1.5);
          }

          if (!this.silentMode) {
            this.shockwaves.push({
              x: ox + ow * 0.5,
              y: pCenterY,
              radius: 14,
              maxRadius: 110,
              alpha: 0.9,
              color: "accent",
            });
            soundEngine.playShiftChime();
          }
          this.emitHud(true);
        }
      }
    }

    // 5. Landing Squash & Grounded Jump
    if (this.vehicleMode === "cube") {
      if (!wasGrounded && this.isGrounded) {
        this.squashY = 0.85;
        this.spawnParticles(
          this.playerX + PLAYER_SIZE * 0.5,
          this.gravityDirection === 1
            ? this.playerY + PLAYER_SIZE
            : this.playerY,
          5,
          "accent",
          40,
          130,
          2,
          4
        );
      }
      this.squashY += (1 - this.squashY) * Math.min(1, dt * 18);

      if (this.isGrounded && (this.isHoldingJump || this.jumpBufferTimer > 0)) {
        this.playerVy = -JUMP_VELOCITY_MAG * this.gravityDirection;
        this.isGrounded = false;
        this.jumpBufferTimer = 0;
        this.orbBufferArmed = false;
        this.squashY = 1.15;
        if (!this.silentMode) soundEngine.playDashJump();
      }

      // Authentic GD rotation (+180°/jump clockwise in normal, counter-clockwise when inverted)
      if (!this.isGrounded) {
        this.playerRotation += JUMP_ROTATION_DEG_PER_SEC * this.gravityDirection * dt;
      } else {
        const snapped = Math.round(this.playerRotation / 90) * 90;
        this.playerRotation += (snapped - this.playerRotation) * Math.min(1, dt * 28);
      }
    } else {
      // Aero Glider smooth aerodynamic pitch tilt
      const pitch = Math.max(
        -32,
        Math.min(32, (Math.atan2(this.playerVy, vx) * 180) / Math.PI)
      );
      this.playerRotation += (pitch - this.playerRotation) * Math.min(1, dt * 14);
      this.squashY += (1 - this.squashY) * Math.min(1, dt * 14);
    }

    // 6. Camera Tracking (automatically frames floor..ceiling rail smoothly!)
    this.cameraX = this.playerX;
    let desiredCamY = Math.min(0, this.playerY + 125) * 0.62;
    if (this.gravityDirection === -1 || this.vehicleMode === "ship") {
      desiredCamY = -CEILING_ROW * TILE_SIZE * 0.25;
    }
    this.cameraY += (desiredCamY - this.cameraY) * Math.min(1, dt * 6);

    // 7. Victory Gate
    if (
      this.stage.lengthCols > 0 &&
      this.playerX >= this.stage.lengthCols * TILE_SIZE
    ) {
      this.triggerVictory();
    }
  }

  public update(dtRaw: number): void {
    const dt = Math.min(dtRaw, 0.05);

    const beatPeriod = 60 / (this.stage.bpm * this.speedMultiplier);
    if (this.status === "playing") {
      const phase = (this.elapsedSeconds % beatPeriod) / beatPeriod;
      this.beatPulse = Math.pow(Math.max(0, 1 - phase * 2.4), 2);
    } else {
      this.beatPulse *= 0.9;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i]!;
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += 980 * this.gravityDirection * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rotation += p.vRot * dt;
      p.alpha = 1 - p.life / p.maxLife;
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i]!;
      sw.radius += (sw.maxRadius - sw.radius) * Math.min(1, dt * 8);
      sw.alpha -= dt * 2.2;
      if (sw.alpha <= 0.02) this.shockwaves.splice(i, 1);
    }

    for (let i = this.trail.length - 1; i >= 0; i--) {
      const tp = this.trail[i]!;
      tp.alpha -= dt * 4.4;
      if (tp.alpha <= 0.02) this.trail.splice(i, 1);
    }

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
    }

    if (this.status === "crashed") {
      this.crashResetTimer -= dt;
      if (this.crashResetTimer <= 0) {
        this.attempt += 1;
        this.resetRun(true);
      }
      return;
    }

    if (this.status !== "playing") return;

    this.accumulator += dt;
    while (this.accumulator >= FIXED_DT && this.status === "playing") {
      this.stepFixed(FIXED_DT);
      this.accumulator -= FIXED_DT;
    }

    this.trailTimer -= dt;
    if (this.trailTimer <= 0 && this.status === "playing") {
      this.trailTimer = 0.012;
      this.trail.push({
        x: this.playerX + PLAYER_SIZE * 0.38,
        y: this.playerY + PLAYER_SIZE * 0.5,
        alpha: this.isGrounded && this.vehicleMode === "cube" ? 0.42 : 0.82,
      });
      if (this.trail.length > 30) this.trail.shift();
    }

    if (this.isGrounded && this.vehicleMode === "cube" && this.status === "playing") {
      this.groundDustTimer -= dt;
      if (this.groundDustTimer <= 0) {
        this.groundDustTimer = 0.048;
        this.particles.push({
          x: this.playerX + 4,
          y:
            this.gravityDirection === 1
              ? this.playerY + PLAYER_SIZE - 2
              : this.playerY + 2,
          vx: -95 - Math.random() * 65,
          vy: (-22 - Math.random() * 55) * this.gravityDirection,
          size: 2.2 + Math.random() * 2.2,
          rotation: 0,
          vRot: 4,
          alpha: 0.75,
          life: 0,
          maxLife: 0.24,
          color: "accent",
        });
      }
    }

    this.emitHud(false);
  }
}
