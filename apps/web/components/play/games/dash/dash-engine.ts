import { soundEngine } from "../../engine/sound-engine";
import {
  inferSectionKindFromCue,
  inferSectionKindFromProgress,
  type DashSectionKind,
} from "../../engine/dash-sequencer";
import {
  AUTO_CHECKPOINT_BARS,
  BASE_SPEED_PX,
  CEILING_ROW,
  CEILING_Y,
  COIN_TRIGGER_RADIUS,
  COYOTE_TIME_SEC,
  DASH_SPEEDS,
  FIXED_DT,
  GRAVITY,
  JUMP_VELOCITY_MAG,
  MAX_FALL_SPEED,
  MINI_SCALE,
  ORB_BLACK_SLAM_MAG,
  ORB_BUFFER_TIME_SEC,
  ORB_DASH_DURATION,
  ORB_FLIP_VELOCITY_MAG,
  ORB_GREEN_VELOCITY_MAG,
  ORB_PINK_VELOCITY_MAG,
  ORB_SUPER_VELOCITY_MAG,
  ORB_TRIGGER_RADIUS,
  ORB_VELOCITY_MAG,
  PAD_BLUE_VELOCITY_MAG,
  PAD_LOW_VELOCITY_MAG,
  PAD_RED_VELOCITY_MAG,
  PAD_VELOCITY_MAG,
  PLAYER_SIZE,
  PRACTICE_RESPAWN_DELAY,
  resolveSpeedMultiplierForPortal,
  SHIP_GRAVITY,
  SHIP_MAX_VY,
  SHIP_THRUST,
  SPEED_TRANSITION_DURATION,
  TILE_SIZE,
  TILES_PER_SEC_NORMAL,
} from "./engine/constants";
import { CheckpointStack, type DashCheckpointSnapshot } from "./engine/checkpoints";
import {
  collectObjectsInWindow,
  computeFadingBlockAlpha,
  computeMaxObjectWidth,
  computeMovingSawRow,
  computePistonRow,
  sortObjectsByCol,
} from "./engine/collision";
import {
  VEHICLE_STRATEGIES,
  type DashVehicleMode,
  type VehicleStepContext,
} from "./engine/vehicles/index";
import {
  computeTotalStars,
  createDefaultSaveV2,
  DEFAULT_DASH_SETTINGS,
  getStageSaveEntry,
  loadDashSave,
  recordStageRun,
  writeDashSave,
  type DashSaveV2,
  type DashSettingsData,
} from "./save/save-data";
import {
  BIOME_PALETTES,
  DASH_STAGES,
  type DashObject,
  type DashStageBiome,
  type DashStageConfig,
  type DashStageId,
  EndlessStreamDeck,
  cloneStageObjects,
} from "./dash-levels";

export {
  BASE_SPEED_PX,
  CEILING_ROW,
  CEILING_Y,
  DASH_SPEEDS,
  FIXED_DT,
  GRAVITY,
  JUMP_VELOCITY_MAG,
  MAX_FALL_SPEED,
  ORB_FLIP_VELOCITY_MAG,
  ORB_SUPER_VELOCITY_MAG,
  ORB_TRIGGER_RADIUS,
  ORB_VELOCITY_MAG,
  PAD_LOW_VELOCITY_MAG,
  PAD_VELOCITY_MAG,
  PLAYER_SIZE,
  SHIP_GRAVITY,
  SHIP_MAX_VY,
  SHIP_THRUST,
  TILE_SIZE,
};
export type { DashCheckpointSnapshot, DashVehicleMode };

export type DashStatus = "ready" | "playing" | "paused" | "crashed" | "victory";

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
  color: "accent" | "ink" | "white" | "coral" | "gold" | "violet" | "emerald";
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
  stageCode: string;
  stageName: string;
  stageDifficulty: string;
  attempt: number;
  progressPct: number;
  bestPct: number;
  practiceMode: boolean;
  practiceBestPct: number;
  checkpointCount: number;
  score: number;
  speedMultiplier: number;
  elapsedSeconds: number;
  vehicleMode: DashVehicleMode;
  gravityInverted: boolean;
  miniFlag: boolean;
  banner: string | null;
  bestTimeSec?: number;
  stars: 0 | 1 | 2 | 3;
  coins: [boolean, boolean, boolean];
  runCoins: [boolean, boolean, boolean];
  isNewBest: boolean;
  endlessBest: number;
  totalStars: number;
}

const BIOME_CYCLE_KEYS = [
  "dawn",
  "horizon",
  "prism",
  "inversion",
  "neon_grid",
  "velocity",
  "deep_current",
  "forge",
  "apex",
  "aura_core",
] as const;

export type DashRenderQualityTier = "high" | "medium" | "low";

const PORTAL_FLASH_COLORS: Record<string, string> = {
  portal_ship: "#2DD4BF",
  portal_ball: "#F97316",
  portal_ufo: "#A855F7",
  portal_wave: "#22D3EE",
  portal_robot: "#F97316",
  portal_cube: "#17ACBA",
  portal_gravity_flip: "#38BDF8",
  portal_gravity_normal: "#F59E0B",
  portal_size_mini: "#EC4899",
  portal_size_normal: "#22C55E",
  portal_fast: "#17ACBA",
  portal_speed_fast: "#17ACBA",
  portal_hyper: "#F59E0B",
  portal_speed_very_fast: "#F59E0B",
  portal_turbo: "#F43F5E",
  portal_speed_extreme: "#F43F5E",
  portal_speed_slow: "#64748B",
};

export class DashEngine {
  public stage: DashStageConfig = DASH_STAGES[0]!;
  public activeBiome: DashStageBiome = DASH_STAGES[0]!.biome;
  public status: DashStatus = "ready";
  public objects: DashObject[] = [];
  private maxObjectWidth = 1;

  // Player Physics State
  public playerX = 0;
  public playerY = -PLAYER_SIZE;
  public playerVy = 0;
  public playerRotation = 0;
  public isGrounded = true;
  public squashY = 1;
  public gravityDirection: 1 | -1 = 1;
  public vehicleMode: DashVehicleMode = "cube";
  public miniFlag = false;
  public robotHoldTimer = 0;
  public dashOrbTimer = 0;

  public speedMultiplier: number = DASH_SPEEDS.normal;
  public speedTransitionTimer = 0;
  public attempt = 1;
  public score = 0;
  public bestPct = 0;
  public practiceMode = false;
  public practiceBestPct = 0;
  public elapsedSeconds = 0;
  public banner: string | null = null;
  private bannerTimer = 0;

  // Save v2 & progression telemetry
  public saveData: DashSaveV2 = createDefaultSaveV2();
  public settings: DashSettingsData = { ...DEFAULT_DASH_SETTINGS };
  public stars: 0 | 1 | 2 | 3 = 0;
  public savedCoins: [boolean, boolean, boolean] = [false, false, false];
  public runCoins: [boolean, boolean, boolean] = [false, false, false];
  public bestTimeSec?: number;
  public isNewBest = false;
  private jumpsInRun = 0;

  // Practice checkpoints & coins state
  public readonly checkpoints = new CheckpointStack();
  private coinsTaken: string[] = [];
  private lastAutoCheckpointCol = 0;

  // Camera & Juice
  public cameraX = 0;
  public cameraY = 0;
  public shakeTime = 0;
  public shakeIntensity = 0;
  public beatPulse = 0;
  public portalFlashTimer = 0;
  public portalFlashColor = "#17ACBA";
  public activeThemeCue: string | null = null;
  public prevThemeCue: string | null = null;
  public themeCrossfade = 1;
  public cueZoom = 1;
  private targetCueZoom = 1;
  public cameraTiltDeg = 0;
  public cueFlashAlpha = 0;
  public lightningAlpha = 0;
  public activeSectionKind: DashSectionKind = "intro";
  private nextCueIdx = 0;
  private recentFlashTimestamps: number[] = [];

  // Debug telemetry (`H` / `?debug=1`) & 60-frame Adaptive Quality Budget
  public debugOverlay = false;
  public fpsEstimate = 60;
  public lastFrameMs = 16.7;
  public avgFrameMs = 16.7;
  private frameTimesMs: number[] = [];

  public particles: DashParticle[] = [];
  public trail: DashTrailPoint[] = [];
  public shockwaves: DashShockwave[] = [];

  // Input & Buffering
  public isHoldingJump = false;
  private orbBufferArmed = false;
  private orbBufferTimer = 0;
  private jumpBufferTimer = 0;
  private coyoteTimer = 0;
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
    if (!this.silentMode) {
      this.saveData = loadDashSave();
      this.applySettings(this.saveData.settings, false);
    }
    this.selectStage("dawn", false);
  }

  public applySettings(
    nextSettings: Partial<DashSettingsData>,
    persist = true
  ): DashSettingsData {
    this.settings = {
      ...this.settings,
      ...nextSettings,
      viewScale: Math.max(
        0.85,
        Math.min(1.0, nextSettings.viewScale ?? this.settings.viewScale)
      ),
    };
    if (!this.silentMode) {
      soundEngine.setMasterVolume(this.settings.masterVolume ?? 1.0);
      soundEngine.setMusicVolume(this.settings.music);
      soundEngine.setSfxVolume(this.settings.sfx);
      if (persist) {
        this.saveData = {
          ...this.saveData,
          settings: { ...this.settings },
        };
        writeDashSave(this.saveData);
      }
    }
    this.emitHud(true);
    return this.settings;
  }

  public selectStage(stageId: DashStageId, startImmediately = false): void {
    const found = DASH_STAGES.find((s) => s.id === stageId) ?? DASH_STAGES[0]!;
    this.stage = found;
    this.attempt = 1;
    this.syncStageSaveState(found.id);
    this.resetRun(startImmediately);
  }

  private syncStageSaveState(id: DashStageId): void {
    if (this.silentMode) {
      this.bestPct = 0;
      this.practiceBestPct = 0;
      this.stars = 0;
      this.savedCoins = [false, false, false];
      this.bestTimeSec = undefined;
      return;
    }
    const entry = getStageSaveEntry(this.saveData, id);
    this.bestPct = id === "endless" ? Math.max(entry.bestPct, this.saveData.endlessBest) : entry.bestPct;
    this.practiceBestPct = entry.practiceBestPct;
    this.stars = entry.stars;
    this.savedCoins = [...entry.coins];
    this.bestTimeSec = entry.bestTimeSec;
  }

  public setPracticeMode(enabled: boolean, restart = true): void {
    if (this.practiceMode === enabled) return;
    this.practiceMode = enabled;
    this.checkpoints.clear();
    if (restart) {
      this.attempt = 1;
      this.resetRun(this.status === "playing" || this.status === "paused");
    } else {
      this.emitHud(true);
    }
  }

  public togglePracticeMode(): void {
    this.setPracticeMode(!this.practiceMode, true);
  }

  public snapshot(isManual = false): DashCheckpointSnapshot {
    return {
      playerX: this.playerX,
      playerY: this.playerY,
      playerVy: this.playerVy,
      rotation: this.playerRotation,
      gravityDirection: this.gravityDirection,
      vehicleMode: this.vehicleMode,
      speedMultiplier: this.speedMultiplier,
      miniFlag: this.miniFlag,
      isGrounded: this.isGrounded,
      elapsedSeconds: this.elapsedSeconds,
      cameraX: this.cameraX,
      cameraY: this.cameraY,
      triggeredIds: this.objects.filter((o) => o.triggered).map((o) => o.id),
      coinsTaken: [...this.coinsTaken],
      lastAutoCheckpointCol: this.lastAutoCheckpointCol,
      speedTransitionTimer: this.speedTransitionTimer,
      robotHoldTimer: this.robotHoldTimer,
      dashOrbTimer: this.dashOrbTimer,
      isManual,
    };
  }

  public restore(snap: DashCheckpointSnapshot): void {
    const triggeredSet = new Set(snap.triggeredIds);
    for (const obj of this.objects) {
      obj.triggered = triggeredSet.has(obj.id);
    }

    this.playerX = snap.playerX;
    this.playerY = snap.playerY;
    this.playerVy = snap.playerVy;
    this.playerRotation = snap.rotation;
    this.gravityDirection = snap.gravityDirection;
    this.vehicleMode = snap.vehicleMode;
    this.speedMultiplier = snap.speedMultiplier;
    this.miniFlag = snap.miniFlag;
    this.isGrounded = snap.isGrounded;
    this.elapsedSeconds = snap.elapsedSeconds;
    this.cameraX = snap.cameraX;
    this.cameraY = snap.cameraY;
    this.syncCueStateToCol(this.playerX / TILE_SIZE);
    this.coinsTaken = [...snap.coinsTaken];
    const takenCoinIds = new Set(snap.coinsTaken);
    const rebuiltCoins: [boolean, boolean, boolean] = [false, false, false];
    for (const obj of this.objects) {
      if (obj.type === "coin" && takenCoinIds.has(obj.id)) {
        const ci = obj.coinIndex ?? 0;
        rebuiltCoins[ci] = true;
      }
    }
    this.runCoins = rebuiltCoins;
    this.lastAutoCheckpointCol = snap.lastAutoCheckpointCol;
    this.speedTransitionTimer = snap.speedTransitionTimer;
    this.robotHoldTimer = snap.robotHoldTimer ?? 0;
    this.dashOrbTimer = snap.dashOrbTimer ?? 0;

    this.score = this.practiceMode ? 0 : Math.floor((this.playerX / TILE_SIZE) * 10);
    this.squashY = 1;
    this.shakeTime = 0;
    this.banner = null;
    this.bannerTimer = 0;
    this.crashResetTimer = 0;
    this.jumpBufferTimer = 0;
    this.coyoteTimer = 0;
    this.orbBufferTimer = 0;
    this.orbBufferArmed = false;
    this.isHoldingJump = false;
    this.accumulator = 0;
    this.particles = [];
    this.trail = [];
    this.shockwaves = [];

    if (this.stage.id === "endless") {
      const sectorIdx = Math.floor(this.playerX / TILE_SIZE / 140);
      this.lastEndlessSector = sectorIdx;
      const bKey =
        BIOME_CYCLE_KEYS[sectorIdx % BIOME_CYCLE_KEYS.length] ?? "horizon";
      this.activeBiome =
        sectorIdx === 0 ? this.stage.biome : (BIOME_PALETTES[bKey] ?? this.stage.biome);
    } else {
      this.activeBiome = this.stage.biome;
    }
  }

  public placeCheckpoint(isManual = true): void {
    if (!this.practiceMode || this.status !== "playing") return;
    const snap = this.snapshot(isManual);
    this.checkpoints.push(snap);
    this.lastAutoCheckpointCol = snap.playerX / TILE_SIZE;
    if (!this.silentMode && isManual) {
      this.shockwaves.push({
        x: this.playerX + PLAYER_SIZE * 0.5,
        y: this.playerY + PLAYER_SIZE * 0.5,
        radius: 8,
        maxRadius: 68,
        alpha: 0.85,
        color: "accent",
      });
      soundEngine.playDashCheckpoint();
    }
    this.emitHud(true);
  }

  public removeLastCheckpoint(): boolean {
    if (!this.practiceMode || this.checkpoints.count === 0) return false;
    this.checkpoints.pop();
    const remaining = this.checkpoints.count;
    this.attempt += 1;
    if (this.checkpoints.latest) {
      this.respawnFromPracticeCheckpoint();
      this.showBanner(`CP REMOVED · REWOUND TO #${remaining}`, 1.6);
    } else {
      this.resetRun(true);
      this.showBanner("LAST CP REMOVED · BACK TO START", 1.6);
    }
    if (!this.silentMode) {
      soundEngine.playHoverTick(360);
    }
    this.emitHud(true);
    return true;
  }

  private recordAttemptOutcome(completed: boolean): void {
    const pct = completed ? 100 : this.getProgressPct();
    if (this.silentMode) {
      if (this.practiceMode) {
        if (pct > this.practiceBestPct) this.practiceBestPct = pct;
      } else if (pct > this.bestPct) {
        this.bestPct = pct;
        this.isNewBest = true;
      }
      return;
    }

    const res = recordStageRun(this.saveData, {
      stageId: this.stage.id,
      pct,
      practiceMode: this.practiceMode,
      completed,
      elapsedSeconds: this.elapsedSeconds,
      attemptsInSession: this.attempt,
      coinsCollected: this.runCoins,
      crashCol: completed ? undefined : this.playerX / TILE_SIZE,
      jumpsDelta: this.jumpsInRun,
      playSecDelta: Math.round(this.elapsedSeconds),
    });
    this.saveData = res.nextSave;
    this.isNewBest = res.isNewBest;
    writeDashSave(this.saveData);
    this.syncStageSaveState(this.stage.id);
    if (res.newlyUnlockedStar) {
      soundEngine.playStarUnlock();
    }
  }

  private showBanner(text: string, duration = 2.4): void {
    this.banner = text;
    this.bannerTimer = duration;
  }

  private indexStageObjects(rawObjects: DashObject[]): void {
    this.objects = sortObjectsByCol(rawObjects);
    this.maxObjectWidth = computeMaxObjectWidth(this.objects);
  }

  public resetRun(startImmediately: boolean): void {
    if (!this.silentMode) soundEngine.stopDashSong();

    if (this.stage.id === "endless") {
      this.endlessDeck = new EndlessStreamDeck(
        this.silentMode ? 123456 : undefined
      );
      const res = cloneStageObjects(this.stage, this.endlessDeck);
      this.indexStageObjects(res.objects);
      this.endlessNextCol = res.nextCol + 4;
      this.lastEndlessSector = 0;
    } else {
      const res = cloneStageObjects(this.stage);
      this.indexStageObjects(res.objects);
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
    this.miniFlag = false;
    this.robotHoldTimer = 0;
    this.dashOrbTimer = 0;

    this.speedMultiplier = DASH_SPEEDS.normal;
    this.speedTransitionTimer = 0;
    this.score = 0;
    this.elapsedSeconds = 0;
    this.banner = null;
    this.bannerTimer = 0;
    this.checkpoints.clear();
    this.coinsTaken = [];
    this.runCoins = [false, false, false];
    this.isNewBest = false;
    this.jumpsInRun = 0;
    this.lastAutoCheckpointCol = 0;

    this.cameraX = 0;
    this.cameraY = 0;
    this.shakeTime = 0;
    this.portalFlashTimer = 0;
    this.cueFlashAlpha = 0;
    this.lightningAlpha = 0;
    this.cueZoom = 1;
    this.targetCueZoom = 1;
    this.cameraTiltDeg = 0;
    this.prevThemeCue = null;
    this.activeThemeCue = null;
    this.themeCrossfade = 1;
    this.nextCueIdx = 0;
    this.recentFlashTimestamps = [];
    this.syncCueStateToCol(0);
    this.crashResetTimer = 0;
    this.jumpBufferTimer = 0;
    this.coyoteTimer = 0;
    this.orbBufferTimer = 0;
    this.orbBufferArmed = false;
    this.accumulator = 0;
    this.particles = [];
    this.trail = [];
    this.shockwaves = [];

    this.status = startImmediately ? "playing" : "ready";
    if (startImmediately && !this.silentMode) {
      soundEngine.startDashSong(
        this.stage.id,
        this.stage.bpm,
        0,
        this.activeSectionKind,
        0.24
      );
    }
    this.emitHud(true);
  }

  private respawnFromPracticeCheckpoint(): void {
    const latest = this.checkpoints.latest;
    if (!latest) {
      this.resetRun(true);
      return;
    }
    this.restore(latest);
    this.status = "playing";
    if (!this.silentMode) {
      soundEngine.seekDashSong(
        this.elapsedSeconds,
        this.activeSectionKind,
        this.stage.id,
        this.stage.bpm
      );
    }
    this.emitHud(true);
  }

  public start(): void {
    if (this.status === "ready") {
      this.status = "playing";
      if (!this.silentMode) {
        soundEngine.unlock();
        soundEngine.startDashSong(
          this.stage.id,
          this.stage.bpm,
          this.elapsedSeconds,
          this.activeSectionKind,
          0.26
        );
      }
      this.emitHud(true);
    } else if (this.status === "paused") {
      this.status = "playing";
      if (!this.silentMode) {
        soundEngine.startDashSong(
          this.stage.id,
          this.stage.bpm,
          this.elapsedSeconds,
          this.activeSectionKind,
          0.26
        );
      }
      this.emitHud(true);
    } else if (this.status === "crashed" || this.status === "victory") {
      this.attempt += 1;
      if (this.status === "crashed" && this.practiceMode && this.checkpoints.latest) {
        this.respawnFromPracticeCheckpoint();
      } else {
        this.resetRun(true);
      }
    }
  }

  public togglePause(): void {
    if (this.status === "playing") {
      this.status = "paused";
      if (!this.silentMode) {
        soundEngine.stopDashSong();
        soundEngine.playHoverTick(400);
      }
      this.emitHud(true);
    } else if (this.status === "paused") {
      this.status = "playing";
      if (!this.silentMode) {
        soundEngine.startDashSong(
          this.stage.id,
          this.stage.bpm,
          this.elapsedSeconds,
          this.activeSectionKind,
          0.28
        );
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
    if (
      this.status === "crashed" &&
      this.crashResetTimer < (this.practiceMode ? 0.25 : 0.42)
    ) {
      this.attempt += 1;
      if (this.practiceMode && this.checkpoints.latest) {
        this.respawnFromPracticeCheckpoint();
      } else {
        this.resetRun(true);
      }
      return;
    }
    if (this.status !== "playing") return;

    const wasHolding = this.isHoldingJump;
    this.isHoldingJump = true;
    this.jumpBufferTimer = 0.145;
    this.orbBufferTimer = ORB_BUFFER_TIME_SEC;
    this.orbBufferArmed = true;
    this.jumpsInRun += 1;
    if (!wasHolding && this.vehicleMode === "wave" && !this.silentMode) {
      soundEngine.playDashWaveShift(true);
    }
  }

  public releaseJump(): void {
    const wasHolding = this.isHoldingJump;
    this.isHoldingJump = false;
    // Let orbBufferTimer finish its short 135ms grace window on fast taps instead of dropping late-frame orbs
    this.orbBufferArmed = false;
    if (wasHolding && this.vehicleMode === "wave" && this.status === "playing" && !this.silentMode) {
      soundEngine.playDashWaveShift(false);
    }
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
      stageCode: this.stage.code,
      stageName: this.stage.name,
      stageDifficulty: this.stage.difficulty,
      attempt: this.attempt,
      progressPct: this.getProgressPct(),
      bestPct: this.bestPct,
      practiceMode: this.practiceMode,
      practiceBestPct: this.practiceBestPct,
      checkpointCount: this.checkpoints.count,
      score: this.score,
      speedMultiplier: Number(this.speedMultiplier.toFixed(2)),
      elapsedSeconds: Math.floor(this.elapsedSeconds),
      vehicleMode: this.vehicleMode,
      gravityInverted: this.gravityDirection === -1,
      miniFlag: this.miniFlag,
      banner: this.banner,
      bestTimeSec: this.bestTimeSec,
      stars: this.stars,
      coins: [...this.savedCoins],
      runCoins: [...this.runCoins],
      isNewBest: this.isNewBest,
      endlessBest: this.saveData.endlessBest,
      totalStars: computeTotalStars(this.saveData),
    };
  }

  private emitHud(force = false): void {
    if (!this.onHudChange) return;
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (!force && now - this.lastHudEmitAt < 85) return;
    this.lastHudEmitAt = now;
    this.onHudChange(this.getHudSnapshot());
  }

  private syncCueStateToCol(col: number): void {
    const cues = this.stage.cues;
    if (!cues || cues.length === 0) {
      this.activeThemeCue = null;
      this.prevThemeCue = null;
      this.themeCrossfade = 1;
      this.targetCueZoom = 1;
      this.cueZoom = 1;
      this.nextCueIdx = 0;
      const pct =
        this.stage.lengthCols > 0 ? (col / this.stage.lengthCols) * 100 : 38;
      this.activeSectionKind =
        this.stage.id === "endless" ? "drop" : inferSectionKindFromProgress(pct);
      if (!this.silentMode) {
        soundEngine.setDashSection(this.activeSectionKind);
      }
      return;
    }

    let lastTheme: string | null = null;
    let lastMusicCue: string | undefined;
    let lastZoom = 1;
    let idx = 0;
    while (idx < cues.length && cues[idx]!.col <= col) {
      const c = cues[idx]!;
      if (c.kind === "theme") lastTheme = c.value;
      else if (c.kind === "music") lastMusicCue = c.value;
      else if (c.kind === "zoom") {
        const parsed = Number(c.value);
        if (Number.isFinite(parsed) && parsed >= 0.8 && parsed <= 1.15) {
          lastZoom = parsed;
        }
      }
      idx += 1;
    }
    this.activeThemeCue = lastTheme;
    this.prevThemeCue = lastTheme;
    this.themeCrossfade = 1;
    this.targetCueZoom = lastZoom;
    this.cueZoom = lastZoom;
    this.nextCueIdx = idx;
    this.activeSectionKind = inferSectionKindFromCue(lastMusicCue);
    if (!this.silentMode) {
      soundEngine.setDashSection(this.activeSectionKind);
    }
  }

  private tryTriggerFlash(alpha: number): void {
    if (this.settings.reducedMotion || this.silentMode) return;
    const now = this.elapsedSeconds;
    this.recentFlashTimestamps = this.recentFlashTimestamps.filter(
      (t) => now - t < 1.0
    );
    // Hard safety cap: never exceed 3 flashes per second (Section 8.6)
    if (this.recentFlashTimestamps.length >= 3) return;
    this.recentFlashTimestamps.push(now);
    this.cueFlashAlpha = Math.max(this.cueFlashAlpha, Math.min(0.45, alpha));
  }

  public getRenderQualityTier(): DashRenderQualityTier {
    if (this.settings.quality === "low") return "low";
    if (this.settings.quality === "high") return "high";
    if (this.avgFrameMs > 24) return "low";
    if (this.avgFrameMs > 18) return "medium";
    return "high";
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
    for (let i = 0; i < count && this.particles.length < 250; i++) {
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
    this.crashResetTimer = this.practiceMode ? PRACTICE_RESPAWN_DELAY : 0.58;
    this.shakeTime = 0.22;
    this.shakeIntensity = 9;
    this.isHoldingJump = false;
    this.orbBufferArmed = false;
    this.orbBufferTimer = 0;
    this.coyoteTimer = 0;

    this.recordAttemptOutcome(false);

    const cx = this.playerX + PLAYER_SIZE * 0.5;
    const cy = this.playerY + PLAYER_SIZE * 0.5;
    // 12 crisp cube/vehicle geometric shards + inner glow burst (Section 8.4)
    this.spawnParticles(cx, cy, 12, "accent", 160, 520, 6, 12);
    this.spawnParticles(cx, cy, 10, "white", 90, 340, 3, 7);
    this.spawnParticles(cx, cy, 6, "coral", 110, 400, 4, 9);
    if (!this.silentMode) {
      this.shockwaves.push({
        x: cx,
        y: cy,
        radius: 10,
        maxRadius: 110,
        alpha: 0.9,
        color: "coral",
      });
      soundEngine.stopDashSong();
      soundEngine.playDashCrash();
    }
    this.emitHud(true);
  }

  private triggerVictory(): void {
    if (this.status !== "playing") return;
    this.status = "victory";
    if (!this.practiceMode) {
      this.score += 500;
    }
    this.recordAttemptOutcome(true);

    const cx = this.playerX + PLAYER_SIZE * 0.5;
    const cy = this.playerY + PLAYER_SIZE * 0.5;
    this.spawnParticles(cx, cy, 14, "accent", 140, 520, 4, 10);
    this.spawnParticles(cx, cy, 10, "gold", 130, 480, 4, 9);
    this.spawnParticles(cx, cy, 8, "violet", 120, 460, 4, 8);
    this.spawnParticles(cx, cy, 8, "emerald", 120, 460, 4, 8);
    if (!this.silentMode) {
      this.shockwaves.push({
        x: cx,
        y: cy,
        radius: 16,
        maxRadius: 160,
        alpha: 0.95,
        color: "accent",
      });
      soundEngine.stopDashSong();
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
    if (this.orbBufferTimer > 0) {
      this.orbBufferTimer = Math.max(0, this.orbBufferTimer - dt);
    }
    if (this.coyoteTimer > 0) {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }
    if (this.bannerTimer > 0) {
      this.bannerTimer = Math.max(0, this.bannerTimer - dt);
      if (this.bannerTimer <= 0) this.banner = null;
    }
    if (this.speedTransitionTimer > 0) {
      this.speedTransitionTimer = Math.max(0, this.speedTransitionTimer - dt);
    }
    if (this.dashOrbTimer > 0) {
      this.dashOrbTimer = Math.max(0, this.dashOrbTimer - dt);
    }

    const curColForCue = this.playerX / TILE_SIZE;
    if (this.stage.cues && this.nextCueIdx < this.stage.cues.length) {
      while (
        this.nextCueIdx < this.stage.cues.length &&
        this.stage.cues[this.nextCueIdx]!.col <= curColForCue
      ) {
        const cue = this.stage.cues[this.nextCueIdx]!;
        if (cue.kind === "theme" && cue.value !== this.activeThemeCue) {
          this.prevThemeCue = this.activeThemeCue;
          this.activeThemeCue = cue.value;
          this.themeCrossfade = 0;
        } else if (cue.kind === "music") {
          this.activeSectionKind = inferSectionKindFromCue(cue.value);
          if (!this.silentMode) {
            soundEngine.setDashSection(this.activeSectionKind);
          }
        } else if (cue.kind === "pulse") {
          this.tryTriggerFlash(0.28);
        } else if (cue.kind === "shake" && !this.settings.reducedMotion) {
          this.shakeTime = Math.max(this.shakeTime, 0.22);
          this.shakeIntensity = Math.max(this.shakeIntensity, 6);
        } else if (cue.kind === "zoom") {
          const z = Number(cue.value);
          if (Number.isFinite(z) && z >= 0.8 && z <= 1.15) {
            this.targetCueZoom = z;
          }
        }
        this.nextCueIdx += 1;
      }
    } else if (!this.stage.cues || this.stage.cues.length === 0) {
      const nextSec =
        this.stage.id === "endless"
          ? ("drop" as const)
          : inferSectionKindFromProgress(this.getProgressPct());
      if (nextSec !== this.activeSectionKind) {
        this.activeSectionKind = nextSec;
        if (!this.silentMode) {
          soundEngine.setDashSection(nextSec);
        }
      }
    }

    // Dynamic Procedural Endless Streaming + Evolving Sectors
    if (this.stage.id === "endless" && this.endlessDeck) {
      this.speedMultiplier = Math.min(
        DASH_SPEEDS.very_fast,
        1 + this.elapsedSeconds * 0.004
      );
      const currentCol = this.playerX / TILE_SIZE;

      const sectorIdx = Math.floor(currentCol / 140);
      if (sectorIdx > this.lastEndlessSector) {
        this.lastEndlessSector = sectorIdx;
        const bKey =
          BIOME_CYCLE_KEYS[sectorIdx % BIOME_CYCLE_KEYS.length] ?? "horizon";
        this.activeBiome = BIOME_PALETTES[bKey] ?? this.stage.biome;
        this.showBanner(`SECTOR 0${sectorIdx + 1} · ${this.activeBiome.label}`);
      }

      let appended = false;
      while (this.endlessNextCol < currentCol + 48) {
        this.endlessNextCol = this.endlessDeck.appendNext(
          this.objects,
          this.endlessNextCol,
          this.speedMultiplier
        );
        appended = true;
      }
      if (this.objects.length > 110) {
        this.objects = this.objects.filter(
          (o) => o.col + (o.w ?? 1) > currentCol - 16
        );
        appended = true;
      }
      if (appended) {
        this.indexStageObjects(this.objects);
      }
    }

    const pSize = this.miniFlag ? PLAYER_SIZE * MINI_SCALE : PLAYER_SIZE;
    const vx = this.stage.baseSpeed * this.speedMultiplier;
    const prevTop = this.playerY;
    const prevBottom = this.playerY + pSize;

    // 1. Horizontal progress
    this.playerX += vx * dt;
    this.score = this.practiceMode ? 0 : Math.floor((this.playerX / TILE_SIZE) * 10);

    // Collect windowed collision candidates (`±4` tiles around playerX)
    const nearbyObjects = collectObjectsInWindow(
      this.objects,
      this.playerX,
      this.maxObjectWidth,
      4
    );

    // Practice auto-checkpoint cadence every 4 bars (skip mid-fall into floor spikes so auto-CP stays safe)
    if (this.practiceMode) {
      const currentCol = this.playerX / TILE_SIZE;
      const colsPerBar = 4 * ((TILES_PER_SEC_NORMAL * this.speedMultiplier * 60) / this.stage.bpm);
      const intervalCols = AUTO_CHECKPOINT_BARS * colsPerBar;
      if (currentCol - this.lastAutoCheckpointCol >= intervalCols) {
        const fallingFast = !this.isGrounded && this.playerVy * this.gravityDirection > 240;
        const imminentHazard = nearbyObjects.some(
          (o) =>
            (o.type === "spike" || o.type === "spike_mini" || o.type === "sawblade") &&
            o.col >= currentCol - 0.2 &&
            o.col <= currentCol + 1.8 * this.speedMultiplier
        );
        if (!fallingFast && !imminentHazard) {
          this.placeCheckpoint(false);
        }
      }
    }

    // 2. Airborne Orb Buffering (Orb, Pink, Super, Flip, Green, Black, Dash)
    const pCenterX = this.playerX + pSize * 0.5;
    const pCenterY = this.playerY + pSize * 0.5;
    const effOrbRadius = ORB_TRIGGER_RADIUS + (this.speedMultiplier > 1.35 ? 6 : 2);

    if ((this.orbBufferArmed || this.orbBufferTimer > 0) && !this.isGrounded) {
      for (const obj of nearbyObjects) {
        if (
          (obj.type !== "orb" &&
            obj.type !== "orb_pink" &&
            obj.type !== "orb_super" &&
            obj.type !== "orb_flip" &&
            obj.type !== "orb_green" &&
            obj.type !== "orb_black" &&
            obj.type !== "orb_dash") ||
          obj.triggered
        ) {
          continue;
        }
        const ox = obj.col * TILE_SIZE + TILE_SIZE * 0.5;
        const oy = -(obj.row * TILE_SIZE + TILE_SIZE * 0.5);
        if (Math.hypot(pCenterX - ox, pCenterY - oy) <= effOrbRadius) {
          obj.triggered = true;
          this.orbBufferArmed = false;
          this.orbBufferTimer = 0;
          this.jumpBufferTimer = 0;
          this.coyoteTimer = 0;
          this.isGrounded = false;
          this.robotHoldTimer = 0;
          this.squashY = 1.2;

          if (obj.type === "orb_flip") {
            this.gravityDirection = this.gravityDirection === 1 ? -1 : 1;
            this.playerVy = ORB_FLIP_VELOCITY_MAG * this.gravityDirection;
          } else if (obj.type === "orb_green") {
            this.gravityDirection = this.gravityDirection === 1 ? -1 : 1;
            this.playerVy = ORB_GREEN_VELOCITY_MAG * this.gravityDirection;
          } else if (obj.type === "orb_black") {
            this.dashOrbTimer = 0;
            this.playerVy = ORB_BLACK_SLAM_MAG * this.gravityDirection;
          } else if (obj.type === "orb_dash") {
            this.dashOrbTimer = ORB_DASH_DURATION;
            this.playerVy = 0;
          } else if (obj.type === "orb_super") {
            this.playerVy = -ORB_SUPER_VELOCITY_MAG * this.gravityDirection;
          } else if (obj.type === "orb_pink") {
            this.playerVy = -ORB_PINK_VELOCITY_MAG * this.gravityDirection;
          } else {
            this.playerVy = -ORB_VELOCITY_MAG * this.gravityDirection;
          }

          if (!this.silentMode) {
            this.shockwaves.push({
              x: ox,
              y: oy,
              radius: 12,
              maxRadius: obj.type === "orb_super" || obj.type === "orb_dash" ? 95 : 72,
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

    // 3. Vertical Integration via Vehicle Strategy Pattern
    const wasGrounded = this.isGrounded;
    const strategy = VEHICLE_STRATEGIES[this.vehicleMode];
    const vCtx: VehicleStepContext = {
      playerX: this.playerX,
      playerY: this.playerY,
      playerVy: this.playerVy,
      playerRotation: this.playerRotation,
      playerSize: pSize,
      isGrounded: this.isGrounded,
      wasGrounded,
      squashY: this.squashY,
      gravityDirection: this.gravityDirection,
      speedMultiplier: this.speedMultiplier,
      miniFlag: this.miniFlag,
      isHoldingJump: this.isHoldingJump,
      jumpBufferTimer: this.jumpBufferTimer,
      coyoteTimer: this.coyoteTimer,
      orbBufferArmed: this.orbBufferArmed,
      robotHoldTimer: this.robotHoldTimer,
      vx,
      silentMode: this.silentMode,
      crashed: false,
      emitGroundJumpSfx: () => {
        if (!this.silentMode) soundEngine.playDashJump();
      },
      emitBallFlipSfx: (dir) => {
        if (!this.silentMode) soundEngine.playBallFlip(dir);
      },
      emitUfoHopSfx: () => {
        if (!this.silentMode) soundEngine.playUfoHop();
      },
      emitLandingDust: (x, y) => {
        this.spawnParticles(x, y, 5, "accent", 40, 130, 2, 4);
      },
    };

    if (this.dashOrbTimer > 0) {
      // Straight horizontal dash lock: zero vertical velocity while dashing
      vCtx.playerVy = 0;
      vCtx.isGrounded = false;
    } else {
      strategy.integrateVertical(vCtx, dt);
    }
    this.playerY = vCtx.playerY;
    this.playerVy = vCtx.playerVy;
    this.isGrounded = vCtx.isGrounded;
    this.robotHoldTimer = vCtx.robotHoldTimer;
    if (vCtx.crashed) {
      this.triggerCrash();
      return;
    }

    // 4. Windowed Object Collisions (Solids, Slopes, Saws, Spikes, Pads, Coins, Portals)
    const inset = this.miniFlag ? 2 : 3;
    const pLeft = this.playerX + inset;
    const pRight = this.playerX + pSize - inset;
    const pTop = this.playerY + inset;
    const pBottom = this.playerY + pSize;
    // Exact vertical top bound for solid floors/ceilings/slopes so inverted grounding never flickers
    const pSolidTop = this.playerY;
    const playerColNow = this.playerX / TILE_SIZE;

    for (const obj of nearbyObjects) {
      if (obj.type === "fake_spike") continue;

      const ox = obj.col * TILE_SIZE;
      const ow = (obj.w ?? 1) * TILE_SIZE;
      const oh = (obj.h ?? 1) * TILE_SIZE;
      const effRow =
        obj.type === "saw_moving"
          ? computeMovingSawRow(obj, this.elapsedSeconds, this.stage.bpm)
          : obj.type === "piston"
            ? computePistonRow(obj, this.elapsedSeconds, this.stage.bpm)
            : obj.row;
      const oBottom = -effRow * TILE_SIZE;
      const oTop = oBottom - oh;

      if (ox + ow < pLeft - TILE_SIZE || ox > pRight + TILE_SIZE) continue;

      if (
        obj.type === "block" ||
        obj.type === "fading_block" ||
        obj.type === "piston"
      ) {
        if (obj.type === "fading_block") {
          const alpha = computeFadingBlockAlpha(
            obj,
            playerColNow,
            this.elapsedSeconds,
            this.stage.bpm
          );
          if (alpha < 0.42) continue;
        }
        const overlapX = pRight > ox + 2 && pLeft < ox + ow - 2;
        const overlapY = pBottom > oTop && pSolidTop < oBottom;
        if (overlapX && overlapY) {
          if (this.vehicleMode === "wave") {
            this.triggerCrash();
            return;
          } else if (this.vehicleMode === "ship" || this.vehicleMode === "ufo") {
            if (prevBottom <= oTop + 16) {
              this.playerY = oTop - pSize;
              if (this.playerVy > 0) this.playerVy = 0;
              if (this.vehicleMode === "ufo") this.isGrounded = true;
            } else if (prevTop >= oBottom - 16) {
              this.playerY = oBottom;
              if (this.playerVy < 0) this.playerVy = 0;
              if (this.vehicleMode === "ufo") this.isGrounded = true;
            } else {
              this.triggerCrash();
              return;
            }
          } else if (this.gravityDirection === 1) {
            if (
              (this.playerVy >= 0 && prevBottom <= oTop + 18) ||
              (this.playerVy >= -165 && prevBottom <= oTop + 9)
            ) {
              this.playerY = oTop - pSize;
              if (this.playerVy > 0) this.playerVy = 0;
              this.isGrounded = true;
            } else {
              this.triggerCrash();
              return;
            }
          } else {
            if (
              (this.playerVy <= 0 && prevTop >= oBottom - 18) ||
              (this.playerVy <= 165 && prevTop >= oBottom - 9)
            ) {
              this.playerY = oBottom;
              if (this.playerVy < 0) this.playerVy = 0;
              this.isGrounded = true;
            } else {
              this.triggerCrash();
              return;
            }
          }
        }
      } else if (obj.type === "slope_up" || obj.type === "slope_down") {
        const overlapX = pRight > ox + 2 && pLeft < ox + ow - 2;
        if (!overlapX) continue;
        const cxMid = this.playerX + pSize * 0.5;
        const u = Math.max(0, Math.min(1, (cxMid - ox) / ow));
        const rising = obj.type === "slope_up";

        if (!obj.flipped) {
          const surfY = rising ? oBottom - u * oh : oTop + u * oh;
          if (pBottom > surfY && pSolidTop < oBottom) {
            if (this.vehicleMode === "wave") {
              this.triggerCrash();
              return;
            }
            if (prevBottom <= surfY + 20 && this.gravityDirection === 1) {
              this.playerY = surfY - pSize;
              if (this.playerVy > 0) this.playerVy = 0;
              this.isGrounded = true;
            } else {
              this.triggerCrash();
              return;
            }
          }
        } else {
          const surfY = rising ? oTop + u * oh : oBottom - u * oh;
          if (pSolidTop < surfY && pBottom > oTop) {
            if (this.vehicleMode === "wave") {
              this.triggerCrash();
              return;
            }
            if (prevTop >= surfY - 20 && this.gravityDirection === -1) {
              this.playerY = surfY;
              if (this.playerVy < 0) this.playerVy = 0;
              this.isGrounded = true;
            } else {
              this.triggerCrash();
              return;
            }
          }
        }
      } else if (obj.type === "sawblade" || obj.type === "saw_moving") {
        const sxCenter = ox + ow * 0.5;
        const syCenter = oBottom - oh * 0.5;
        const radius = Math.min(ow, oh) * 0.36;
        const nearestX = Math.max(pLeft, Math.min(sxCenter, pRight));
        const nearestY = Math.max(pTop, Math.min(syCenter, pBottom));
        if (Math.hypot(sxCenter - nearestX, syCenter - nearestY) < radius) {
          this.triggerCrash();
          return;
        }
      } else if (obj.type === "spike" || obj.type === "spike_mini") {
        const isMini = obj.type === "spike_mini";
        // Tapered triangle-faithful inner core so airborne corners don't clip empty air outside spike tip
        const baseInsetX = isMini ? 12 : 14;
        const tipInsetX = isMini ? 15 : 17.5;
        const topInset = isMini ? 8 : 16;
        const hTop = obj.flipped ? oTop + 2 : oTop + topInset;
        const hBottom = obj.flipped ? oBottom - topInset : oBottom - 2;
        if (pBottom > hTop && pTop < hBottom) {
          const bandSplit = oTop + oh * 0.56;
          const inUpperHalf = obj.flipped ? pTop > bandSplit : pBottom < bandSplit;
          const xInset = inUpperHalf ? tipInsetX : baseInsetX;
          const sLeft = ox + xInset;
          const sRight = ox + ow - xInset;
          if (pRight > sLeft && pLeft < sRight) {
            this.triggerCrash();
            return;
          }
        }
      } else if (
        (obj.type === "pad" ||
          obj.type === "pad_low" ||
          obj.type === "pad_blue" ||
          obj.type === "pad_red") &&
        !obj.triggered
      ) {
        const padTop = obj.flipped ? oTop : oBottom - 16;
        const padBottom = obj.flipped ? oTop + 16 : oBottom;
        if (pRight > ox + 4 && pLeft < ox + ow - 4 && pBottom >= padTop && pSolidTop <= padBottom) {
          obj.triggered = true;
          this.dashOrbTimer = 0;
          this.robotHoldTimer = 0;
          this.coyoteTimer = 0;
          this.jumpBufferTimer = 0;
          this.orbBufferTimer = 0;
          if (obj.type === "pad_blue") {
            this.gravityDirection = this.gravityDirection === 1 ? -1 : 1;
            this.playerVy = PAD_BLUE_VELOCITY_MAG * this.gravityDirection;
          } else {
            const mag =
              obj.type === "pad_red"
                ? PAD_RED_VELOCITY_MAG
                : obj.type === "pad_low"
                  ? PAD_LOW_VELOCITY_MAG
                  : PAD_VELOCITY_MAG;
            this.playerVy = -mag * this.gravityDirection;
          }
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
      } else if (obj.type === "coin" && !obj.triggered) {
        const cxCoin = ox + ow * 0.5;
        const cyCoin = oBottom - oh * 0.5;
        const curCenterX = this.playerX + pSize * 0.5;
        const curCenterY = this.playerY + pSize * 0.5;
        if (Math.hypot(curCenterX - cxCoin, curCenterY - cyCoin) <= COIN_TRIGGER_RADIUS) {
          obj.triggered = true;
          const idx = obj.coinIndex ?? (Math.min(2, this.coinsTaken.length) as 0 | 1 | 2);
          this.coinsTaken.push(obj.id);
          this.runCoins[idx] = true;
          if (!this.silentMode) {
            this.shockwaves.push({
              x: cxCoin,
              y: cyCoin,
              radius: 10,
              maxRadius: 84,
              alpha: 0.95,
              color: "accent",
            });
            this.spawnParticles(cxCoin, cyCoin, 14, "white", 80, 260, 3, 6);
            soundEngine.playDashCoin();
          }
          this.emitHud(true);
        }
      } else if (obj.type.startsWith("portal_") && !obj.triggered) {
        if (pRight > ox && pLeft < ox + ow && pBottom > oTop && pTop < oBottom) {
          obj.triggered = true;
          const speedMeta = resolveSpeedMultiplierForPortal(obj.type);
          if (speedMeta) {
            this.speedMultiplier = speedMeta.multiplier;
            this.speedTransitionTimer = SPEED_TRANSITION_DURATION;
            if (obj.type !== "portal_normal") {
              this.showBanner(speedMeta.label, 1.8);
            }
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
          } else if (obj.type === "portal_ball") {
            this.vehicleMode = "ball";
            this.gravityDirection = 1;
            this.playerVy *= 0.35;
            this.showBanner("BALL MODE · TAP SURFACE TO FLIP", 2.4);
          } else if (obj.type === "portal_ufo") {
            this.vehicleMode = "ufo";
            this.gravityDirection = 1;
            this.playerVy *= 0.35;
            this.showBanner("UFO HOPPER · TAP IN MID-AIR", 2.4);
          } else if (obj.type === "portal_wave") {
            this.vehicleMode = "wave";
            this.gravityDirection = 1;
            this.playerVy = 0;
            this.showBanner("WAVE MODE · HOLD TO CLIMB 45°", 2.4);
          } else if (obj.type === "portal_robot") {
            this.vehicleMode = "robot";
            this.gravityDirection = 1;
            this.robotHoldTimer = 0;
            this.playerVy *= 0.35;
            this.showBanner("ROBOT MODE · HOLD TO BOOST JUMP", 2.4);
          } else if (obj.type === "portal_cube") {
            this.vehicleMode = "cube";
            this.gravityDirection = 1;
            this.playerVy *= 0.35;
            this.playerRotation = Math.round(this.playerRotation / 90) * 90;
            this.showBanner("CUBE MODE", 1.5);
          } else if (obj.type === "portal_size_mini") {
            const oldSz = this.miniFlag ? PLAYER_SIZE * MINI_SCALE : PLAYER_SIZE;
            this.miniFlag = true;
            const newSz = PLAYER_SIZE * MINI_SCALE;
            if (this.gravityDirection === 1) {
              this.playerY += oldSz - newSz;
            }
            this.showBanner("MINI SIZE · 0.6×", 1.8);
          } else if (obj.type === "portal_size_normal") {
            const oldSz = this.miniFlag ? PLAYER_SIZE * MINI_SCALE : PLAYER_SIZE;
            this.miniFlag = false;
            if (this.gravityDirection === 1) {
              this.playerY = Math.min(-PLAYER_SIZE, this.playerY - (PLAYER_SIZE - oldSz));
            }
            this.showBanner("NORMAL SIZE · 1.0×", 1.5);
          }

          if (this.practiceMode) {
            this.placeCheckpoint(false);
          }

          if (!this.silentMode) {
            this.portalFlashTimer = 0.15;
            this.portalFlashColor = PORTAL_FLASH_COLORS[obj.type] ?? this.activeBiome.accent;
            this.shockwaves.push({
              x: ox + ow * 0.5,
              y: pCenterY,
              radius: 14,
              maxRadius: 110,
              alpha: 0.9,
              color: "accent",
            });
            soundEngine.playDashPortal(obj.type);
          }
          this.emitHud(true);
        }
      }
    }

    // 5. Post-Collision Vehicle Polish (Jump, Squash, Pitch / Rotation)
    // Arm 80ms Coyote Time strictly on genuine ledge step-off (grounded last tick -> airborne downward this tick)
    if (!this.isGrounded && wasGrounded && this.playerVy * this.gravityDirection >= 0) {
      this.coyoteTimer = COYOTE_TIME_SEC;
    } else if (this.isGrounded) {
      this.coyoteTimer = 0;
      // Touching ground clears stale airborne orb taps so a ground takeoff doesn't prematurely arm an upcoming orb
      this.orbBufferTimer = 0;
    }
    const hadSurfaceGrace = this.isGrounded || this.coyoteTimer > 0;
    vCtx.playerX = this.playerX;
    vCtx.playerY = this.playerY;
    vCtx.playerVy = this.playerVy;
    vCtx.isGrounded = this.isGrounded;
    vCtx.squashY = this.squashY;
    vCtx.playerRotation = this.playerRotation;
    vCtx.jumpBufferTimer = this.jumpBufferTimer;
    vCtx.coyoteTimer = this.coyoteTimer;
    vCtx.orbBufferArmed = this.orbBufferArmed;
    vCtx.robotHoldTimer = this.robotHoldTimer;
    vCtx.gravityDirection = this.gravityDirection;

    if (this.dashOrbTimer <= 0) {
      VEHICLE_STRATEGIES[this.vehicleMode].postCollision(vCtx, dt);
    }

    this.playerVy = vCtx.playerVy;
    this.isGrounded = vCtx.isGrounded;
    this.squashY = vCtx.squashY;
    this.playerRotation = vCtx.playerRotation;
    this.jumpBufferTimer = vCtx.jumpBufferTimer;
    this.coyoteTimer = vCtx.coyoteTimer;
    if (hadSurfaceGrace && !vCtx.isGrounded && vCtx.jumpBufferTimer === 0) {
      // Consumed ground/coyote jump or ball flip -> do not auto-fire airborne orbs from that takeoff press
      this.orbBufferTimer = 0;
    }
    this.orbBufferArmed = vCtx.orbBufferArmed;
    this.robotHoldTimer = vCtx.robotHoldTimer;
    this.gravityDirection = vCtx.gravityDirection;

    // 6. Camera Tracking
    this.cameraX = this.playerX;
    let desiredCamY = Math.min(0, this.playerY + 125) * 0.62;
    if (
      this.gravityDirection === -1 ||
      this.vehicleMode === "ship" ||
      this.vehicleMode === "ufo" ||
      this.vehicleMode === "wave" ||
      this.vehicleMode === "ball"
    ) {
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
    if (dtRaw > 0.0005) {
      const frameMs = dtRaw * 1000;
      this.lastFrameMs = this.lastFrameMs * 0.9 + frameMs * 0.1;
      this.frameTimesMs.push(Math.min(60, frameMs));
      if (this.frameTimesMs.length > 60) this.frameTimesMs.shift();
      let sum = 0;
      for (let i = 0; i < this.frameTimesMs.length; i++) sum += this.frameTimesMs[i]!;
      this.avgFrameMs = this.frameTimesMs.length > 0 ? sum / this.frameTimesMs.length : 16.7;
      this.fpsEstimate = Math.round(1000 / Math.max(4, this.avgFrameMs));
    }

    // Lock beat pulse strictly to song BPM (never multiplied by speed portal) to avoid fast-stage strobe
    const beatPeriod = 60 / this.stage.bpm;
    if (this.status === "playing") {
      const phase = (this.elapsedSeconds % beatPeriod) / beatPeriod;
      this.beatPulse = Math.pow(Math.max(0, 1 - phase * 2.4), 2);
    } else {
      this.beatPulse *= 0.9;
    }

    if (this.portalFlashTimer > 0) {
      this.portalFlashTimer = Math.max(0, this.portalFlashTimer - dt);
    }
    if (this.cueFlashAlpha > 0) {
      this.cueFlashAlpha = Math.max(0, this.cueFlashAlpha - dt * 1.4);
    }
    if (this.lightningAlpha > 0) {
      this.lightningAlpha = Math.max(0, this.lightningAlpha - dt * 1.6);
    }
    if (this.themeCrossfade < 1) {
      this.themeCrossfade = Math.min(1, this.themeCrossfade + dt * 2.0); // 500ms crossfade
    }
    this.cueZoom += (this.targetCueZoom - this.cueZoom) * Math.min(1, dt * 4.5);
    const desiredTilt =
      !this.settings.reducedMotion &&
      this.stage.id === "inversion" &&
      this.gravityDirection === -1
        ? 3
        : 0;
    this.cameraTiltDeg += (desiredTilt - this.cameraTiltDeg) * Math.min(1, dt * 6);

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
        if (this.practiceMode && this.checkpoints.latest) {
          this.respawnFromPracticeCheckpoint();
        } else {
          this.resetRun(true);
        }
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
    const activeSize = this.miniFlag ? PLAYER_SIZE * MINI_SCALE : PLAYER_SIZE;
    if (this.trailTimer <= 0 && this.status === "playing") {
      this.trailTimer = this.vehicleMode === "wave" ? 0.008 : 0.012;
      this.trail.push({
        x: this.playerX + activeSize * 0.42,
        y: this.playerY + activeSize * 0.5,
        alpha: this.isGrounded && this.vehicleMode === "cube" ? 0.42 : 0.86,
      });
      if (this.trail.length > 34) this.trail.shift();
    }

    if (
      this.isGrounded &&
      (this.vehicleMode === "cube" || this.vehicleMode === "ball") &&
      this.status === "playing"
    ) {
      this.groundDustTimer -= dt;
      if (this.groundDustTimer <= 0) {
        this.groundDustTimer = 0.048;
        this.particles.push({
          x: this.playerX + 4,
          y:
            this.gravityDirection === 1
              ? this.playerY + activeSize - 2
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
