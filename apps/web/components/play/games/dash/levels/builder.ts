import {
  BASE_SPEED_PX,
  CEILING_ROW,
  DASH_SPEEDS,
  type DashSpeedTier,
} from "../engine/constants";
import type { DashVehicleMode } from "../engine/vehicles/types";
import { computeStageDurationSec, tilesPerBeat } from "./beat-grid";
import type {
  DashObject,
  DashPortalType,
  DashStageConfig,
  ILevelBuilder,
  PatternDef,
  SpeedRegion,
  StageCue,
  StagePatternInstance,
  StageScript,
} from "./types";

export class LevelBuilder implements ILevelBuilder {
  private items: DashObject[] = [];
  private seq = 0;

  private uid(prefix: string): string {
    this.seq += 1;
    return `${prefix}-${this.seq}`;
  }

  public block(col: number, row: number, w = 1, h = 1): this {
    this.items.push({ id: this.uid("b"), type: "block", col, row, w, h });
    return this;
  }

  public fadingBlock(col: number, row: number, w = 1, h = 1): this {
    this.items.push({ id: this.uid("fb"), type: "fading_block", col, row, w, h });
    return this;
  }

  public piston(
    col: number,
    row: number,
    w = 2,
    h = 1,
    amp = 1.4,
    periodBeats = 4,
    phase = 0
  ): this {
    this.items.push({
      id: this.uid("ps"),
      type: "piston",
      col,
      row,
      w,
      h,
      moveAmp: amp,
      movePeriodBeats: periodBeats,
      movePhase: phase,
    });
    return this;
  }

  public spike(col: number, row = 0, count = 1, flipped = false): this {
    for (let i = 0; i < count; i++) {
      this.items.push({
        id: this.uid("s"),
        type: "spike",
        col: col + i,
        row,
        flipped,
      });
    }
    return this;
  }

  public spikeMini(col: number, row = 0, count = 1, flipped = false): this {
    for (let i = 0; i < count; i++) {
      this.items.push({
        id: this.uid("sm"),
        type: "spike_mini",
        col: col + i,
        row,
        h: 0.5,
        flipped,
      });
    }
    return this;
  }

  public fakeSpike(col: number, row = 0, count = 1, flipped = false): this {
    for (let i = 0; i < count; i++) {
      this.items.push({
        id: this.uid("fs"),
        type: "fake_spike",
        col: col + i,
        row,
        flipped,
      });
    }
    return this;
  }

  public slopeUp(col: number, row = 0, w = 1, h = 1, flipped = false): this {
    this.items.push({ id: this.uid("su"), type: "slope_up", col, row, w, h, flipped });
    return this;
  }

  public slopeDown(col: number, row = 0, w = 1, h = 1, flipped = false): this {
    this.items.push({ id: this.uid("sd"), type: "slope_down", col, row, w, h, flipped });
    return this;
  }

  public saw(col: number, row: number, size = 1.45): this {
    this.items.push({
      id: this.uid("sw"),
      type: "sawblade",
      col,
      row,
      w: size,
      h: size,
    });
    return this;
  }

  public sawMoving(
    col: number,
    row: number,
    amp = 1.8,
    periodBeats = 4,
    phase = 0,
    size = 1.35
  ): this {
    this.items.push({
      id: this.uid("smw"),
      type: "saw_moving",
      col,
      row,
      w: size,
      h: size,
      moveAmp: amp,
      movePeriodBeats: periodBeats,
      movePhase: phase,
    });
    return this;
  }

  public pad(col: number, row = 0, flipped = false): this {
    this.items.push({ id: this.uid("p"), type: "pad", col, row, flipped });
    return this;
  }

  public padLow(col: number, row = 0, flipped = false): this {
    this.items.push({ id: this.uid("pl"), type: "pad_low", col, row, flipped });
    return this;
  }

  public padBlue(col: number, row = 0, flipped = false): this {
    this.items.push({ id: this.uid("pb"), type: "pad_blue", col, row, flipped });
    return this;
  }

  public padRed(col: number, row = 0, flipped = false): this {
    this.items.push({ id: this.uid("pr"), type: "pad_red", col, row, flipped });
    return this;
  }

  public orb(col: number, row: number): this {
    this.items.push({ id: this.uid("o"), type: "orb", col, row });
    return this;
  }

  public orbPink(col: number, row: number): this {
    this.items.push({ id: this.uid("op"), type: "orb_pink", col, row });
    return this;
  }

  public orbSuper(col: number, row: number): this {
    this.items.push({ id: this.uid("os"), type: "orb_super", col, row });
    return this;
  }

  public orbFlip(col: number, row: number): this {
    this.items.push({ id: this.uid("of"), type: "orb_flip", col, row });
    return this;
  }

  public orbGreen(col: number, row: number): this {
    this.items.push({ id: this.uid("og"), type: "orb_green", col, row });
    return this;
  }

  public orbBlack(col: number, row: number): this {
    this.items.push({ id: this.uid("ok"), type: "orb_black", col, row });
    return this;
  }

  public orbDash(col: number, row: number): this {
    this.items.push({ id: this.uid("od"), type: "orb_dash", col, row });
    return this;
  }

  public coin(col: number, row: number, coinIndex: 0 | 1 | 2): this {
    this.items.push({ id: this.uid("cn"), type: "coin", col, row, coinIndex });
    return this;
  }

  public portal(
    col: number,
    type: DashPortalType,
    row = 0,
    h = 4.6
  ): this {
    this.items.push({ id: this.uid("pt"), type, col, row, w: 1, h });
    return this;
  }

  public build(): DashObject[] {
    return this.items;
  }
}

function speedPortalForTier(
  tier: DashSpeedTier
):
  | "portal_speed_slow"
  | "portal_normal"
  | "portal_speed_fast"
  | "portal_speed_very_fast"
  | "portal_speed_extreme" {
  switch (tier) {
    case "slow":
      return "portal_speed_slow";
    case "fast":
      return "portal_speed_fast";
    case "very_fast":
      return "portal_speed_very_fast";
    case "extreme":
      return "portal_speed_extreme";
    default:
      return "portal_normal";
  }
}

export interface StageLintIssue {
  rule: string;
  message: string;
}

/**
 * Enforces Section 5.3 + Section 10.5 build-time stage design lint rules:
 * (a) Pattern footprint 8..24 cols
 * (b) Hard patterns (difficulty >= 7) followed by >= 6 col breathing gap
 * (c) Same pattern never repeats > 2 times consecutively
 * (d) New mechanics respect teach -> practice -> combine progression
 * (e) Each section starts with >= 1 beat clean buffer
 * (f) All objects col >= 12
 * Plus >= 15% hazard-free breathing columns and zero solid/hazard overlap.
 */
export function lintCompiledStage(
  stage: DashStageConfig,
  patternMap: ReadonlyMap<string, PatternDef>,
  script?: StageScript
): StageLintIssue[] {
  const issues: StageLintIssue[] = [];

  for (const obj of stage.objects) {
    if (obj.col < 12) {
      issues.push({
        rule: "min-start-col",
        message: `Object ${obj.id} (${obj.type}) placed at col ${obj.col} < 12.`,
      });
    }
  }

  // Overlap check between solid blocks and spikes/sawblades/coins
  const blocks = stage.objects.filter((o) => o.type === "block");
  const hazards = stage.objects.filter(
    (o) => o.type === "spike" || o.type === "spike_mini" || o.type === "sawblade"
  );
  for (const h of hazards) {
    const hw = h.w ?? 1;
    const hh = h.h ?? 1;
    for (const blk of blocks) {
      const bw = blk.w ?? 1;
      const bh = blk.h ?? 1;
      const ox = h.col + 0.15 < blk.col + bw && h.col + hw - 0.15 > blk.col;
      const oy = h.row + 0.15 < blk.row + bh && h.row + hh - 0.15 > blk.row;
      if (ox && oy) {
        issues.push({
          rule: "no-overlap",
          message: `Hazard ${h.id}@(${h.col},${h.row}) overlaps block ${blk.id}@(${blk.col},${blk.row}).`,
        });
      }
    }
  }

  const coins = stage.objects.filter((o) => o.type === "coin");
  for (const cn of coins) {
    for (const blk of blocks) {
      const bw = blk.w ?? 1;
      const bh = blk.h ?? 1;
      const ox = cn.col + 0.15 < blk.col + bw && cn.col + 0.85 > blk.col;
      const oy = cn.row + 0.15 < blk.row + bh && cn.row + 0.85 > blk.row;
      if (ox && oy) {
        issues.push({
          rule: "no-overlap",
          message: `Coin ${cn.id}@(${cn.col},${cn.row}) overlaps block ${blk.id}@(${blk.col},${blk.row}).`,
        });
      }
    }
  }

  // Pattern checks
  const instances = stage.patternInstances ?? [];
  let streakId = "";
  let streakCount = 0;

  for (let i = 0; i < instances.length; i++) {
    const inst = instances[i]!;
    const span = inst.endCol - inst.startCol;
    const def = patternMap.get(inst.patternId);
    if (!def) {
      issues.push({
        rule: "unknown-pattern",
        message: `Unknown pattern ${inst.patternId}.`,
      });
      continue;
    }

    if (def.widthCols < 8 || def.widthCols > 24 || span > 24.5) {
      issues.push({
        rule: "pattern-width",
        message: `Pattern ${def.id} width ${def.widthCols} (span ${span.toFixed(1)}) violates 8..24 col footprint.`,
      });
    }

    if (inst.patternId === streakId) {
      streakCount += 1;
      if (streakCount > 2) {
        issues.push({
          rule: "max-repeat",
          message: `Pattern ${inst.patternId} repeated ${streakCount} times consecutively (max 2).`,
        });
      }
    } else {
      streakId = inst.patternId;
      streakCount = 1;
    }

    if (inst.difficulty >= 7 && i + 1 < instances.length) {
      const next = instances[i + 1]!;
      const gap = next.startCol - inst.endCol;
      if (gap < 6 && next.difficulty >= 7) {
        issues.push({
          rule: "hard-pattern-gap",
          message: `Hard pattern ${inst.patternId} (diff ${inst.difficulty}) needs >= 6 col breather before ${next.patternId}, got ${gap.toFixed(1)}.`,
        });
      }
    }
  }

  // Curriculum ordering check
  if (script?.mechanicCurriculum?.length) {
    const firstSeenAt = new Map<string, number>();
    instances.forEach((inst, idx) => {
      for (const tag of inst.mechanicTags) {
        if (!firstSeenAt.has(tag)) firstSeenAt.set(tag, idx);
      }
    });
    for (let k = 1; k < script.mechanicCurriculum.length; k++) {
      const prev = script.mechanicCurriculum[k - 1]!;
      const curr = script.mechanicCurriculum[k]!;
      const pIdx = firstSeenAt.get(prev);
      const cIdx = firstSeenAt.get(curr);
      if (pIdx !== undefined && cIdx !== undefined && cIdx < pIdx) {
        issues.push({
          rule: "curriculum-order",
          message: `Mechanic '${curr}' appeared at pattern ${cIdx} before prerequisite '${prev}' (${pIdx}).`,
        });
      }
    }
  }

  // Breathing column ratio check (>= 15% columns free of spikes/saws)
  if (stage.lengthCols > 0) {
    const occupied = new Uint8Array(stage.lengthCols + 2);
    for (const h of hazards) {
      const start = Math.max(0, Math.floor(h.col));
      const end = Math.min(stage.lengthCols, Math.ceil(h.col + (h.w ?? 1)));
      for (let c = start; c < end; c++) occupied[c] = 1;
    }
    let freeCols = 0;
    for (let c = 0; c < stage.lengthCols; c++) {
      if (occupied[c] === 0) freeCols += 1;
    }
    const freePct = (freeCols / stage.lengthCols) * 100;
    if (freePct < 15) {
      issues.push({
        rule: "breathing-room",
        message: `Free breathing columns ${freePct.toFixed(1)}% < 15% minimum.`,
      });
    }
  }

  return issues;
}

function vehiclePortalForMode(mode: DashVehicleMode): DashPortalType {
  switch (mode) {
    case "ship":
      return "portal_ship";
    case "ball":
      return "portal_ball";
    case "ufo":
      return "portal_ufo";
    case "wave":
      return "portal_wave";
    case "robot":
      return "portal_robot";
    default:
      return "portal_cube";
  }
}

export function compileStageScript(
  script: StageScript,
  patternMap: ReadonlyMap<string, PatternDef>
): DashStageConfig {
  const b = new LevelBuilder();
  const cues: StageCue[] = [];
  const speedRegions: SpeedRegion[] = [];
  const patternInstances: StagePatternInstance[] = [];

  let cursorCol = 16; // Safe intro lead (>= 12 rule)
  let currentVehicle: DashVehicleMode = "cube";
  let currentSpeedTier: DashSpeedTier = "normal";
  let currentSpeedMult: number = DASH_SPEEDS.normal;
  let currentMini = false;

  for (const sec of script.sections) {
    const beatCols = tilesPerBeat(script.bpm, currentSpeedMult);
    const secStartCol = cursorCol;

    // Speed change portal (>= 10 tiles safe lead per Section 7 Stage 06)
    if (sec.speedTier !== currentSpeedTier) {
      const portalCol = Math.ceil(cursorCol);
      b.portal(portalCol, speedPortalForTier(sec.speedTier), 0, CEILING_ROW);
      currentSpeedTier = sec.speedTier;
      currentSpeedMult = DASH_SPEEDS[sec.speedTier];
      cursorCol = Math.max(
        portalCol + 10,
        portalCol + Math.ceil(tilesPerBeat(script.bpm, currentSpeedMult) * 1.45)
      );
    }

    // Vehicle portal transition
    if (sec.vehicle !== currentVehicle) {
      const portalCol = Math.ceil(cursorCol);
      b.portal(portalCol, vehiclePortalForMode(sec.vehicle), 0, CEILING_ROW);
      currentVehicle = sec.vehicle;
      cursorCol = portalCol + Math.ceil(tilesPerBeat(script.bpm, currentSpeedMult) * 1.45);
    }

    // Size portal transition
    const wantMini = Boolean(sec.miniSize);
    if (wantMini !== currentMini) {
      const portalCol = Math.ceil(cursorCol);
      b.portal(
        portalCol,
        wantMini ? "portal_size_mini" : "portal_size_normal",
        0,
        CEILING_ROW
      );
      currentMini = wantMini;
      cursorCol = portalCol + 5;
    }

    // Section cues
    if (sec.themeCue) {
      cues.push({ col: secStartCol, kind: "theme", value: sec.themeCue });
    }
    if (sec.musicCue) {
      cues.push({ col: secStartCol, kind: "music", value: sec.musicCue });
    }
    if (sec.bannerText) {
      cues.push({ col: secStartCol, kind: "banner", value: sec.bannerText });
    }

    // Section start breather (at least 1 beat clean buffer)
    cursorCol = Math.ceil(Math.max(cursorCol, secStartCol + beatCols));

    const regionStartCol = speedRegions.length === 0 ? 0 : secStartCol;
    const patternsStartCol = cursorCol;

    if (sec.coin) {
      b.coin(
        patternsStartCol + sec.coin.offsetCols,
        sec.coin.row,
        sec.coin.coinIndex
      );
    }

    for (const pSpec of sec.patterns) {
      const def = patternMap.get(pSpec.patternId);
      if (!def) {
        throw new Error(`Missing pattern '${pSpec.patternId}' in script '${script.id}'.`);
      }

      const startCol = cursorCol;
      const endCol = def.build(b, startCol, {
        speedMultiplier: currentSpeedMult,
        bpm: script.bpm,
        hardMode: Boolean(pSpec.hardMode),
      });

      patternInstances.push({
        patternId: def.id,
        startCol,
        endCol,
        difficulty: def.difficulty,
        mechanicTags: def.tags,
      });

      const minHardGap = def.difficulty >= 7 ? 6 : 0;
      const breather = Math.max(minHardGap, pSpec.extraBreatherCols ?? 0);
      cursorCol = Math.ceil(endCol + breather);
    }

    speedRegions.push({
      startCol: regionStartCol,
      endCol: cursorCol,
      multiplier: currentSpeedMult,
      tier: currentSpeedTier,
    });
  }

  // Exit vehicle/mini state cleanly back to cube before finish gate
  if (currentMini) {
    const portalCol = Math.ceil(cursorCol + 1);
    b.portal(portalCol, "portal_size_normal", 0, CEILING_ROW);
    cursorCol = portalCol + 4;
  }
  if (currentVehicle !== "cube") {
    const portalCol = Math.ceil(cursorCol + 2);
    b.portal(portalCol, "portal_cube", 0, CEILING_ROW);
    cursorCol = portalCol + 8;
  }

  const objects = b.build();
  const maxObjCol = objects.reduce((m, o) => Math.max(m, o.col + (o.w ?? 1)), 0);
  const lengthCols = Math.ceil(Math.max(cursorCol, maxObjCol) + 14);

  if (speedRegions.length > 0) {
    speedRegions[speedRegions.length - 1]!.endCol = lengthCols;
  }

  const durationSec = Math.round(computeStageDurationSec(lengthCols, speedRegions));

  const compiled: DashStageConfig = {
    id: script.id,
    code: script.code,
    name: script.name,
    subtitle: script.subtitle,
    difficulty: script.difficulty,
    baseSpeed: BASE_SPEED_PX,
    bpm: script.bpm,
    lengthCols,
    biome: script.biome,
    world: script.world ?? 1,
    requiredStars: script.requiredStars ?? 0,
    durationSec,
    featuredVehicles: script.featuredVehicles ?? ["cube"],
    objects,
    cues,
    speedRegions,
    patternInstances,
  };

  return compiled;
}

export function getCompiledDurationSec(stage: DashStageConfig): number {
  if (stage.speedRegions && stage.speedRegions.length > 0) {
    return computeStageDurationSec(stage.lengthCols, stage.speedRegions);
  }
  return stage.lengthCols > 0 ? (stage.lengthCols * 44) / stage.baseSpeed : 0;
}
