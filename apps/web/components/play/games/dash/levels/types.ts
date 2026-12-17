import type { DashVehicleMode } from "../engine/vehicles/types";
import type { DashSpeedTier } from "../engine/constants";

export type DashDifficulty =
  | "Easy"
  | "Normal"
  | "Hard"
  | "Harder"
  | "Insane"
  | "Extreme"
  | "Endless";

export type DashStageId =
  | "dawn"
  | "horizon"
  | "prism"
  | "inversion"
  | "neon_grid"
  | "velocity"
  | "deep_current"
  | "apex"
  | "endless";

export type DashObjectType =
  | "block"
  | "spike"
  | "spike_mini"
  | "fake_spike"
  | "sawblade"
  | "saw_moving"
  | "fading_block"
  | "slope_up"
  | "slope_down"
  | "pad"
  | "pad_low"
  | "pad_blue"
  | "orb"
  | "orb_pink"
  | "orb_super"
  | "orb_flip"
  | "orb_green"
  | "coin"
  | "portal_fast"
  | "portal_hyper"
  | "portal_turbo"
  | "portal_speed_slow"
  | "portal_speed_fast"
  | "portal_speed_very_fast"
  | "portal_speed_extreme"
  | "portal_normal"
  | "portal_gravity_flip"
  | "portal_gravity_normal"
  | "portal_ship"
  | "portal_ball"
  | "portal_ufo"
  | "portal_wave"
  | "portal_cube"
  | "portal_size_mini"
  | "portal_size_normal";

export interface DashObject {
  id: string;
  type: DashObjectType;
  col: number;
  row: number;
  w?: number;
  h?: number;
  flipped?: boolean;
  triggered?: boolean;
  /** Oscillating amplitude (grid rows) for `saw_moving` */
  moveAmp?: number;
  /** Beat period for `saw_moving` cycle */
  movePeriodBeats?: number;
  /** Phase offset in cycles [0..1) for `saw_moving` */
  movePhase?: number;
  /** Secret coin slot 0..2 for `coin` */
  coinIndex?: 0 | 1 | 2;
}

export interface DashStageBiome {
  skyTopDark: string;
  skyMidDark: string;
  skyTopLight: string;
  skyMidLight: string;
  accent: string;
  mountainDark: string;
  mountainLight: string;
  label: string;
}

export interface StageCue {
  col: number;
  kind: "theme" | "pulse" | "shake" | "zoom" | "banner" | "music";
  value: string;
}

export interface SpeedRegion {
  startCol: number;
  endCol: number;
  multiplier: number;
  tier: DashSpeedTier;
}

export interface StagePatternInstance {
  patternId: string;
  startCol: number;
  endCol: number;
  difficulty: number;
  mechanicTags: string[];
}

export type DashWorldId = 1 | 2 | 3 | "arcade";

export interface DashStageConfig {
  id: DashStageId;
  code: string;
  name: string;
  subtitle: string;
  difficulty: DashDifficulty;
  baseSpeed: number;
  bpm: number;
  lengthCols: number;
  biome: DashStageBiome;
  world?: DashWorldId;
  requiredStars?: number;
  durationSec?: number;
  featuredVehicles?: DashVehicleMode[];
  objects: DashObject[];
  cues?: StageCue[];
  speedRegions?: SpeedRegion[];
  patternInstances?: StagePatternInstance[];
}

export type PatternTag =
  | "jump"
  | "spike"
  | "spike_mini"
  | "fake_spike"
  | "block"
  | "fading"
  | "slope"
  | "orb"
  | "orb_pink"
  | "orb_super"
  | "orb_flip"
  | "orb_green"
  | "pad"
  | "pad_low"
  | "pad_blue"
  | "gravity"
  | "ship"
  | "ball"
  | "ufo"
  | "wave"
  | "mini"
  | "saw"
  | "speed"
  | "breather";

export interface PatternBuildContext {
  speedMultiplier: number;
  bpm: number;
  hardMode: boolean;
}

export interface PatternDef {
  id: string;
  tags: PatternTag[];
  mode: DashVehicleMode;
  difficulty: number; // 1..10
  minSpeed: number;
  maxSpeed: number;
  widthCols: number; // declared modular footprint (must be 8..24)
  introducesMechanic?: string;
  /** Timing slack estimate (ms) verified by bot */
  targetSlackMs?: number;
  build: (b: ILevelBuilder, startCol: number, ctx: PatternBuildContext) => number;
}

export type DashPortalType =
  | "portal_fast"
  | "portal_hyper"
  | "portal_turbo"
  | "portal_speed_slow"
  | "portal_speed_fast"
  | "portal_speed_very_fast"
  | "portal_speed_extreme"
  | "portal_normal"
  | "portal_gravity_flip"
  | "portal_gravity_normal"
  | "portal_ship"
  | "portal_ball"
  | "portal_ufo"
  | "portal_wave"
  | "portal_cube"
  | "portal_size_mini"
  | "portal_size_normal";

export interface ILevelBuilder {
  block(col: number, row: number, w?: number, h?: number): this;
  fadingBlock(col: number, row: number, w?: number, h?: number): this;
  spike(col: number, row?: number, count?: number, flipped?: boolean): this;
  spikeMini(col: number, row?: number, count?: number, flipped?: boolean): this;
  fakeSpike(col: number, row?: number, count?: number, flipped?: boolean): this;
  slopeUp(col: number, row?: number, w?: number, h?: number, flipped?: boolean): this;
  slopeDown(col: number, row?: number, w?: number, h?: number, flipped?: boolean): this;
  saw(col: number, row: number, size?: number): this;
  sawMoving(
    col: number,
    row: number,
    amp?: number,
    periodBeats?: number,
    phase?: number,
    size?: number
  ): this;
  pad(col: number, row?: number, flipped?: boolean): this;
  padLow(col: number, row?: number, flipped?: boolean): this;
  padBlue(col: number, row?: number, flipped?: boolean): this;
  orb(col: number, row: number): this;
  orbPink(col: number, row: number): this;
  orbSuper(col: number, row: number): this;
  orbFlip(col: number, row: number): this;
  orbGreen(col: number, row: number): this;
  coin(col: number, row: number, coinIndex: 0 | 1 | 2): this;
  portal(col: number, type: DashPortalType, row?: number, h?: number): this;
}

export type StageSectionKind = "intro" | "build" | "drop" | "break" | "climax";

export interface StageSectionCoinSpec {
  offsetCols: number;
  row: number;
  coinIndex: 0 | 1 | 2;
}

export interface StageSectionSpec {
  id: string;
  kind: StageSectionKind;
  vehicle: DashVehicleMode;
  speedTier: DashSpeedTier;
  miniSize?: boolean;
  /** Emit speed/vehicle portal at start of section when transitioning */
  emitPortal?: boolean;
  bannerText?: string;
  themeCue?: string;
  musicCue?: string;
  coin?: StageSectionCoinSpec;
  patterns: {
    patternId: string;
    extraBreatherCols?: number;
    hardMode?: boolean;
  }[];
}

export interface StageScript {
  id: DashStageId;
  code: string;
  name: string;
  subtitle: string;
  difficulty: DashDifficulty;
  bpm: number;
  biome: DashStageBiome;
  world?: DashWorldId;
  requiredStars?: number;
  featuredVehicles?: DashVehicleMode[];
  /** Optional mechanic order: index order checks teach -> practice -> combine */
  mechanicCurriculum?: string[];
  sections: StageSectionSpec[];
}
