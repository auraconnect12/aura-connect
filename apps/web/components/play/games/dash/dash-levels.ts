import { createSeededRng } from "../../engine/prng";

export type DashStageId =
  | "dawn"
  | "horizon"
  | "inversion"
  | "velocity"
  | "apex"
  | "endless";

export type DashDifficulty =
  | "Easy"
  | "Normal"
  | "Hard"
  | "Harder"
  | "Insane"
  | "Endless";

export type DashObjectType =
  | "block"
  | "spike"
  | "sawblade"
  | "pad"
  | "pad_low"
  | "orb"
  | "orb_super"
  | "orb_flip"
  | "portal_fast"
  | "portal_hyper"
  | "portal_turbo"
  | "portal_normal"
  | "portal_gravity_flip"
  | "portal_gravity_normal"
  | "portal_ship"
  | "portal_cube";

export interface DashObject {
  id: string;
  type: DashObjectType;
  col: number;
  row: number;
  w?: number;
  h?: number;
  flipped?: boolean;
  triggered?: boolean;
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
  objects: DashObject[];
}

export const CEILING_ROW = 8.5;

export const BIOME_PALETTES: Record<string, DashStageBiome> = {
  dawn: {
    skyTopDark: "#0B1320",
    skyMidDark: "#122136",
    skyTopLight: "#F5F9FB",
    skyMidLight: "#FAFCFD",
    accent: "#17ACBA",
    mountainDark: "#122033",
    mountainLight: "#E2EEF2",
    label: "COASTAL DAWN",
  },
  horizon: {
    skyTopDark: "#0B101C",
    skyMidDark: "#131C30",
    skyTopLight: "#F4F8FB",
    skyMidLight: "#FAFBFD",
    accent: "#0EA5E9",
    mountainDark: "#121B2E",
    mountainLight: "#E4ECF4",
    label: "ARCHITECTURAL RIDGE",
  },
  inversion: {
    skyTopDark: "#0C1020",
    skyMidDark: "#151D38",
    skyTopLight: "#F5F7FC",
    skyMidLight: "#FAFBFD",
    accent: "#38BDF8",
    mountainDark: "#131A33",
    mountainLight: "#E5EAF5",
    label: "MIDNIGHT OBSERVATORY",
  },
  velocity: {
    skyTopDark: "#091418",
    skyMidDark: "#102329",
    skyTopLight: "#F3FAFA",
    skyMidLight: "#F9FCFC",
    accent: "#14B8A6",
    mountainDark: "#0F2127",
    mountainLight: "#DFEFEF",
    label: "HYPER MERIDIAN",
  },
  apex: {
    skyTopDark: "#140D14",
    skyMidDark: "#221521",
    skyTopLight: "#FBF5F7",
    skyMidLight: "#FDF9FA",
    accent: "#F43F5E",
    mountainDark: "#1D111C",
    mountainLight: "#F0E2E7",
    label: "OBSIDIAN APEX",
  },
};

class LevelBuilder {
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

  public pad(col: number, row = 0, flipped = false): this {
    this.items.push({ id: this.uid("p"), type: "pad", col, row, flipped });
    return this;
  }

  public padLow(col: number, row = 0, flipped = false): this {
    this.items.push({ id: this.uid("pl"), type: "pad_low", col, row, flipped });
    return this;
  }

  public orb(col: number, row: number): this {
    this.items.push({ id: this.uid("o"), type: "orb", col, row });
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

  public portal(
    col: number,
    type:
      | "portal_fast"
      | "portal_hyper"
      | "portal_turbo"
      | "portal_normal"
      | "portal_gravity_flip"
      | "portal_gravity_normal"
      | "portal_ship"
      | "portal_cube",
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

// ── Mathematically Verified Complex & Longer Segment Set-Pieces ──────

function addGroundWarmup(b: LevelBuilder, c: number, spikeCount = 2): number {
  b.spike(c, 0, 1);
  b.spike(c + 9, 0, spikeCount);
  b.spike(c + 19, 0, spikeCount);
  b.block(c + 27, 0, 4, 1);
  b.spike(c + 37, 0, spikeCount);
  return c + 47;
}

function addStairAscent(
  b: LevelBuilder,
  c: number,
  speedMult = 1,
  tight = false
): number {
  const s = speedMult;
  const w = tight ? 3.5 : 4;
  b.block(c, 0, w, 1);
  const c2 = c + w + 2.1 * s;
  b.block(c2, 0, w, 2);
  const c3 = c2 + w + 2.1 * s;
  b.block(c3, 0, w, 3);
  if (tight) {
    b.spike(c3 + w, 0, 3);
    b.saw(c3 + w + 2.5 * s, 6.0, 1.3);
    return Math.ceil(c3 + w + 11.5 * s);
  }
  b.spike(c3 + w, 0, 2);
  return Math.ceil(c3 + w + 10.5 * s);
}

/**
 * Rapid precision gauntlet with alternating height steps + floor spikes + sawblade threat
 */
function addPrecisionSlalom(
  b: LevelBuilder,
  c: number,
  speedMult = 1,
  intense = false
): number {
  const s = speedMult;
  let cur = c;
  const hops = intense ? 4 : 3;
  for (let i = 0; i < hops; i++) {
    const row = i % 2 === 0 ? 1 : 1.7;
    const w = Math.max(3.5, Math.round(3.6 * s * 10) / 10);
    b.block(cur, 0, w, row);
    const climbing = i % 2 === 0;
    const gap = Math.round((climbing ? 2.8 : 3.6) * s);
    b.spike(cur + w, 0, gap);
    if (intense && i % 2 === 1) {
      b.saw(cur + w + gap * 0.45, row + 3.4, 1.3);
    }
    cur += w + gap;
  }
  b.block(cur, 0, 4.5, 1);
  return Math.ceil(cur + 12 * s);
}

function addPadSkySplit(
  b: LevelBuilder,
  c: number,
  speedMult = 1,
  hardMode = false
): number {
  const s = speedMult;
  b.pad(c, 0);
  const br1 = c + 3.6 * s;
  b.block(br1, 3.25, 7, 0.65);
  if (hardMode) {
    b.spike(br1 + 3.2, 3.9, 1);
    b.saw(br1 + 6.5, 6.85, 1.3);
  }
  const br2 = br1 + 7 + 3.1 * s;
  b.block(br2, 3.6, 6.5, 0.65);
  if (hardMode) b.spike(br2 + 3.0, 4.25, 1);
  const br3 = br2 + 6.5 + 3.1 * s;
  b.block(br3, 3.25, 6, 0.65);
  // Lower Ground Path underneath (triple spikes in hard mode!)
  b.spike(br1 + 2.2, 0, hardMode ? 3 : 2);
  b.spike(br2 + 2.2, 0, hardMode ? 3 : 2);
  b.spike(br3 + 1.8, 0, 2);
  return Math.ceil(br3 + 13 * s);
}

function addLowHopSequence(b: LevelBuilder, c: number, speedMult = 1): number {
  const s = speedMult;
  b.padLow(c, 0);
  const b1 = c + 3.2 * s;
  b.block(b1, 1.5, 5, 0.65);
  b.spike(c + 1, 0, Math.ceil(b1 - c + 3));
  const b2 = b1 + 5 + 3.0 * s;
  b.padLow(b1 + 4, 2.15);
  b.block(b2, 3.0, 5, 0.65);
  b.spike(b1 + 5, 0, Math.ceil(b2 - b1));
  return Math.ceil(b2 + 13 * s);
}

function addOrbCanyon(
  b: LevelBuilder,
  c: number,
  speedMult = 1,
  count: 1 | 2 | 3 = 1
): number {
  const s = speedMult;
  const takeoffW = Math.max(4, Math.round(4.0 * s));
  b.block(c, 0, takeoffW, 1);
  const canyonStart = c + takeoffW;

  if (count === 1) {
    const len = Math.round(7.0 * s);
    b.spike(canyonStart, 0, len);
    b.orb(canyonStart + 3.0 * s, 2.1);
    b.block(canyonStart + len, 0, 4.5, 1.4);
    return Math.ceil(canyonStart + len + 12 * s);
  }

  if (count === 2) {
    const orb1 = canyonStart + 3.0 * s;
    const orb2 = orb1 + 4.2 * s;
    const land = Math.ceil(orb2 + 3.4 * s);
    b.spike(canyonStart, 0, land - canyonStart);
    b.orb(orb1, 2.1);
    b.orb(orb2, 2.8);
    b.block(land, 0, 5, 1.5);
    return Math.ceil(land + 12 * s);
  }

  // Triple Orb Mega Canyon!
  const orb1 = canyonStart + 3.0 * s;
  const orb2 = orb1 + 4.1 * s;
  const orb3 = orb2 + 4.1 * s;
  const land = Math.ceil(orb3 + 3.5 * s);
  b.spike(canyonStart, 0, land - canyonStart);
  b.orb(orb1, 2.1);
  b.orb(orb2, 2.8);
  b.orb(orb3, 3.3);
  b.saw(orb2, 6.5, 1.35);
  b.block(land, 0, 5, 2.0);
  return Math.ceil(land + 13 * s);
}

function addSuperOrbVault(b: LevelBuilder, c: number, speedMult = 1): number {
  const s = speedMult;
  b.block(c, 0, 4, 1);
  const gapStart = c + 4;
  const orbX = gapStart + 3.0 * s;
  const land = Math.ceil(orbX + 5.0 * s);
  b.spike(gapStart, 0, land - gapStart);
  b.orbSuper(orbX, 2.1);
  b.block(land, 0, 5, 2);
  return Math.ceil(land + 13 * s);
}

/**
 * Gravity Orb Sky Switch: player jumps off ledge, clicks Blue Gravity Orb mid-air -> FLIPS onto ceiling!
 */
function addGravityOrbFlipSection(b: LevelBuilder, c: number, speedMult = 1): number {
  const s = speedMult;
  b.block(c, 0, 4.5, 1);
  const pitStart = c + 4.5;
  const orbX = pitStart + 3.0 * s;
  const ceilingLand = Math.ceil(orbX + 4.6 * s);

  // Pit of spikes on ground while flying upward after orb_flip
  b.spike(pitStart, 0, ceilingLand - pitStart + 2);
  b.orbFlip(orbX, 2.3);

  // Land smoothly on ceiling rail past ceilingLand!
  const cSpike = ceilingLand + 6.5 * s;
  b.spike(cSpike, CEILING_ROW - 1, 2, true);
  b.block(cSpike + 8 * s, CEILING_ROW - 1, 4.5, 1);
  b.spike(cSpike + 12.5 * s, CEILING_ROW - 1, 2, true);

  const flipBack = Math.ceil(cSpike + 20 * s);
  b.portal(flipBack, "portal_gravity_normal", 0, CEILING_ROW);
  return flipBack + Math.ceil(11 * s);
}

function addGravityFlipRun(
  b: LevelBuilder,
  c: number,
  speedMult = 1,
  hardMode = false
): number {
  const s = speedMult;
  b.portal(c, "portal_gravity_flip", 0, CEILING_ROW);
  const start = c + 8 * s;

  b.spike(start, CEILING_ROW - 1, hardMode ? 3 : 2, true);

  const blk1 = start + 8.5 * s;
  b.block(blk1, CEILING_ROW - 1, 5, 1);
  b.spike(blk1 + 5, CEILING_ROW - 1, 2, true);

  let cursor = blk1 + 13 * s;
  if (hardMode) {
    // Inverted ceiling orb + lower spike threat + sawblade
    b.block(cursor, CEILING_ROW - 1, 5, 1);
    const pitStart = cursor + 5;
    const pitLen = Math.round(7.5 * s);
    b.spike(pitStart, CEILING_ROW - 1, pitLen, true);
    b.orb(pitStart + 3.0 * s, CEILING_ROW - 2.8);
    b.saw(pitStart + 3.2 * s, 0.85, 1.35);
    b.block(pitStart + pitLen, CEILING_ROW - 1, 5, 1);
    cursor = pitStart + pitLen + 11 * s;
  } else {
    b.spike(cursor, CEILING_ROW - 1, 2, true);
    cursor += 10 * s;
  }

  b.portal(Math.ceil(cursor), "portal_gravity_normal", 0, CEILING_ROW);
  return Math.ceil(cursor + 11 * s);
}

/**
 * Enhanced Rocket / Aero Glider Corridor with opposing pillars + spinning sawblades!
 */
function addGliderCorridor(
  b: LevelBuilder,
  c: number,
  speedMult = 1,
  hardMode = false
): number {
  const s = speedMult;
  b.portal(c, "portal_ship", 0, CEILING_ROW);

  // Gate 1: Lower wall + high flying corridor + floating sawblade guard below
  const g1 = c + 9 * s;
  b.block(g1, 0, 3, hardMode ? 3.5 : 2.6);
  if (hardMode) b.saw(g1 + 5.2 * s, 2.3, 1.4);

  // Gate 2: Hanging ceiling monolith
  const g2 = g1 + 12 * s;
  b.block(g2, hardMode ? 4.9 : 5.6, 3, hardMode ? 3.6 : 2.9);

  // Gate 3: Double pinch (floor + ceiling gap)
  const g3 = g2 + 12 * s;
  b.block(g3, 0, 3, hardMode ? 2.5 : 2.0);
  b.block(g3, hardMode ? 6.0 : 6.4, 3, hardMode ? 2.5 : 2.1);

  // Gate 4: High sawblade threat + hanging ceiling gate
  const g4 = g3 + 12 * s;
  if (hardMode) b.saw(g4 - 5.2 * s, 5.5, 1.45);
  b.block(g4, hardMode ? 4.9 : 5.5, 3, hardMode ? 3.6 : 3.0);

  // Gate 5 (extra length & challenge in hardMode)
  let exitCursor = g4 + 11 * s;
  if (hardMode) {
    const g5 = exitCursor;
    b.block(g5, 0, 3, 3.6);
    b.spike(g5 + 1, 3.6, 1, false);
    exitCursor = g5 + 11 * s;
  }

  const exitCol = Math.ceil(exitCursor);
  b.portal(exitCol, "portal_cube", 0, CEILING_ROW);
  return exitCol + 12;
}

// ── STAGE 01: DAWN (EASY — ~520 cols, ~50s serene intro) ──────────
function buildDawnObjects(): DashObject[] {
  const b = new LevelBuilder();
  let c = 16;

  c = addGroundWarmup(b, c, 1);
  b.block(c, 0, 4, 1);
  b.spike(c + 11, 0, 2);
  b.block(c + 19, 0, 4, 1);
  b.spike(c + 23, 0, 1);
  c += 33;

  c = addPadSkySplit(b, c, 1.0, false);
  c = addLowHopSequence(b, c, 1.0);
  c = addOrbCanyon(b, c, 1.0, 1);

  b.spike(c, 0, 2);
  b.spike(c + 10, 0, 2);
  c = addStairAscent(b, c + 19, 1.0, false);

  // Breezy Aero Rocket cruise
  c = addGliderCorridor(b, c, 1.0, false);

  c = addPadSkySplit(b, c, 1.0, false);
  c = addSuperOrbVault(b, c, 1.0);
  c = addOrbCanyon(b, c, 1.0, 2);

  b.spike(c, 0, 2);
  b.block(c + 10, 0, 4, 1);
  b.spike(c + 20, 0, 2);
  b.pad(c + 28, 0);
  b.block(c + 32, 3.25, 6, 0.65);
  b.spike(c + 34, 0, 2);

  return b.build();
}

// ── STAGE 02: HORIZON (NORMAL — ~590 cols, ~55s rich flow + sawblades) ─
function buildHorizonObjects(): DashObject[] {
  const b = new LevelBuilder();
  let c = 16;

  c = addGroundWarmup(b, c, 2);
  c = addStairAscent(b, c, 1.0, false);
  c = addPadSkySplit(b, c, 1.0, false);
  c = addPrecisionSlalom(b, c, 1.0, false);
  c = addOrbCanyon(b, c, 1.0, 2);

  // Aero Rocket Flight with double-pinch gates
  c = addGliderCorridor(b, c, 1.0, false);

  c = addSuperOrbVault(b, c, 1.0);
  c = addLowHopSequence(b, c, 1.0);

  // Speed 1.25x Finale!
  b.portal(c, "portal_fast", 0, CEILING_ROW);
  c += 10;
  b.spike(c, 0, 2);
  c = addPadSkySplit(b, c + 12, 1.25, true);
  c = addOrbCanyon(b, c, 1.25, 2);
  c = addSuperOrbVault(b, c, 1.25);
  b.spike(c, 0, 2);
  b.spike(c + 12, 0, 3);

  return b.build();
}

// ── STAGE 03: INVERSION (HARD — ~670 cols, ~58s gravity flips & sawblades) ─
function buildInversionObjects(): DashObject[] {
  const b = new LevelBuilder();
  let c = 16;

  b.spike(c, 0, 2);
  c = addStairAscent(b, c + 10, 1.05, true);
  c = addOrbCanyon(b, c, 1.05, 2);

  // Gravity Flip Zone 1 (Portal-based inverted rail + ceiling orbs + sawblade!)
  c = addGravityFlipRun(b, c, 1.05, true);

  // Speed 1.25x + Slalom + Skybridge
  b.portal(c, "portal_fast", 0, CEILING_ROW);
  c += 10;
  c = addPrecisionSlalom(b, c, 1.25, true);
  c = addPadSkySplit(b, c, 1.25, true);

  // Tough Rocket Sawblade Corridor!
  c = addGliderCorridor(b, c, 1.25, true);

  // Mid-air Blue Gravity Orb Flip Zone 2!
  c = addGravityOrbFlipSection(b, c, 1.25);

  b.portal(c, "portal_normal", 0, CEILING_ROW);
  c += 10;
  c = addOrbCanyon(b, c, 1.0, 3);
  c = addSuperOrbVault(b, c, 1.0);
  b.spike(c, 0, 3);
  b.spike(c + 11, 0, 3);

  return b.build();
}

// ── STAGE 04: VELOCITY (HARDER — ~750 cols, ~57s turbo mastery) ────────
function buildVelocityObjects(): DashObject[] {
  const b = new LevelBuilder();
  let c = 16;

  c = addOrbCanyon(b, c, 1.0, 2);
  b.portal(c, "portal_fast", 0, CEILING_ROW);
  c += 10;

  c = addPrecisionSlalom(b, c, 1.25, true);
  c = addPadSkySplit(b, c, 1.25, true);
  c = addOrbCanyon(b, c, 1.25, 3);
  c = addGravityFlipRun(b, c, 1.25, true);
  c = addGliderCorridor(b, c, 1.25, true);

  // HYPER PORTAL (1.40x!)
  b.portal(c, "portal_hyper", 0, CEILING_ROW);
  c += 11;
  c = addLowHopSequence(b, c, 1.4);
  c = addSuperOrbVault(b, c, 1.4);
  c = addGravityOrbFlipSection(b, c, 1.35);
  b.spike(c, 0, 3);
  b.spike(c + 13, 0, 3);
  c = addOrbCanyon(b, c + 24, 1.4, 2);

  return b.build();
}

// ── STAGE 05: APEX (INSANE — ~880+ cols, ~63s pro GD gauntlet!) ───────
function buildApexObjects(): DashObject[] {
  const b = new LevelBuilder();
  let c = 16;

  // Starts fast immediately!
  b.portal(c, "portal_fast", 0, CEILING_ROW);
  c += 10;
  c = addStairAscent(b, c, 1.25, true);
  c = addPrecisionSlalom(b, c, 1.25, true);
  c = addOrbCanyon(b, c, 1.25, 3);
  c = addGravityFlipRun(b, c, 1.25, true);
  c = addGliderCorridor(b, c, 1.25, true);

  // HYPER PORTAL (1.40x!) -> Gravity Orb -> Pad Split -> Sawblade Gauntlet
  b.portal(c, "portal_hyper", 0, CEILING_ROW);
  c += 11;
  c = addGravityOrbFlipSection(b, c, 1.4);
  c = addPadSkySplit(b, c, 1.4, true);
  c = addSuperOrbVault(b, c, 1.4);
  c = addPrecisionSlalom(b, c, 1.4, true);

  // TURBO FINALE (1.52x!) + Rocket Sawblade Slalom + Triple Orb Climax!
  b.portal(c, "portal_turbo", 0, CEILING_ROW);
  c += 12;
  c = addGliderCorridor(b, c, 1.52, true);
  c = addOrbCanyon(b, c, 1.52, 3);
  c = addGravityFlipRun(b, c, 1.52, true);

  b.portal(c, "portal_normal", 0, CEILING_ROW);
  c += 11;
  b.spike(c, 0, 3);
  b.spike(c + 10, 0, 3);
  b.spike(c + 20, 0, 3);

  return b.build();
}

/**
 * Truly Non-Repeating Dynamic Procedural Segment Deck for ENDLESS ODYSSEY.
 */
export class EndlessStreamDeck {
  private rng: () => number;
  private bag: number[] = [];
  private sectorsSpawned = 0;

  constructor(seedInput?: number) {
    this.rng = createSeededRng(
      seedInput ?? (Date.now() ^ Math.floor(Math.random() * 1e9))
    );
  }

  private drawArchetype(allowSpecialModes: boolean): number {
    if (this.bag.length === 0) {
      const pool = allowSpecialModes
        ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
        : [0, 1, 2, 3, 4, 5, 6, 7, 10];
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(this.rng() * (i + 1));
        [pool[i], pool[j]] = [pool[j]!, pool[i]!];
      }
      this.bag = pool;
    }
    return this.bag.pop() ?? 0;
  }

  public appendNext(
    target: DashObject[],
    startCol: number,
    speedScale: number
  ): number {
    const b = new LevelBuilder();
    const s = Math.max(1, Math.min(1.5, speedScale));
    const jitter = (min: number, max: number) =>
      min + this.rng() * (max - min);

    const arch = this.drawArchetype(this.sectorsSpawned >= 2);
    this.sectorsSpawned += 1;

    let endCol = startCol + 20;

    switch (arch) {
      case 0: {
        const spCount = this.rng() > 0.4 ? 2 : 3;
        b.spike(startCol + 2, 0, spCount);
        const p1 = startCol + 2 + jitter(9.5, 11.2) * s;
        b.block(p1, 0, 4, 1);
        b.spike(p1 + 4, 0, 2);
        const p2 = p1 + 4 + 2.6 * s;
        b.block(p2, 0, 4, 2);
        endCol = Math.ceil(p2 + 12 * s);
        break;
      }
      case 1: {
        endCol = addPadSkySplit(b, startCol + 2, s, this.rng() > 0.35);
        break;
      }
      case 2: {
        endCol = addOrbCanyon(b, startCol + 2, s, 2);
        break;
      }
      case 3: {
        endCol = addOrbCanyon(b, startCol + 2, s, 3);
        break;
      }
      case 4: {
        endCol = addStairAscent(b, startCol + 2, s, this.rng() > 0.45);
        break;
      }
      case 5: {
        endCol = addLowHopSequence(b, startCol + 2, s);
        break;
      }
      case 6: {
        endCol = addSuperOrbVault(b, startCol + 2, s);
        break;
      }
      case 7: {
        const count = this.rng() > 0.5 ? 3 : 2;
        let cur = startCol + 2;
        for (let i = 0; i < count; i++) {
          b.block(cur, 0, 4, 1);
          b.spike(cur + 4, 0, 2);
          cur += 6 + jitter(5.6, 7.2) * s;
        }
        endCol = Math.ceil(cur + 11 * s);
        break;
      }
      case 8: {
        endCol = addGravityFlipRun(b, startCol + 2, s, this.rng() > 0.3);
        break;
      }
      case 9: {
        endCol = addGliderCorridor(b, startCol + 2, s, this.rng() > 0.35);
        break;
      }
      case 10: {
        endCol = addPrecisionSlalom(b, startCol + 2, s, this.rng() > 0.4);
        break;
      }
      case 11: {
        endCol = addGravityOrbFlipSection(b, startCol + 2, s);
        break;
      }
      default: {
        b.block(startCol + 2, 0, 4, 1);
        const topBlk = startCol + 6 + 2.6 * s;
        b.block(topBlk, 0, 4, 2);
        const orbCol = topBlk + 4 + 3.0 * s;
        b.spike(topBlk + 4, 0, Math.ceil(7 * s));
        b.orb(orbCol, 2.6);
        endCol = Math.ceil(topBlk + 4 + 7 * s + 10 * s);
        break;
      }
    }

    target.push(...b.build());
    return endCol;
  }
}

const STAGE_DEFS = [
  {
    id: "dawn" as const,
    code: "01",
    name: "DAWN",
    subtitle: "Extended warmup · skybridges, low-hop pads & glider",
    difficulty: "Easy" as const,
    baseSpeed: 438,
    bpm: 124,
    biome: BIOME_PALETTES.dawn!,
    objects: buildDawnObjects(),
  },
  {
    id: "horizon" as const,
    code: "02",
    name: "HORIZON",
    subtitle: "Sawblades, slalom steps, super orbs & 1.25× rush",
    difficulty: "Normal" as const,
    baseSpeed: 462,
    bpm: 132,
    biome: BIOME_PALETTES.horizon!,
    objects: buildHorizonObjects(),
  },
  {
    id: "inversion" as const,
    code: "03",
    name: "INVERSION",
    subtitle: "Gravity flip rails, flip orbs, sawblades & tight rocket",
    difficulty: "Hard" as const,
    baseSpeed: 482,
    bpm: 138,
    biome: BIOME_PALETTES.inversion!,
    objects: buildInversionObjects(),
  },
  {
    id: "velocity" as const,
    code: "04",
    name: "VELOCITY",
    subtitle: "1.40× Hyper speed, triple-orb canyons & saw slaloms",
    difficulty: "Harder" as const,
    baseSpeed: 492,
    bpm: 144,
    biome: BIOME_PALETTES.velocity!,
    objects: buildVelocityObjects(),
  },
  {
    id: "apex" as const,
    code: "05",
    name: "APEX",
    subtitle: "1.52× Turbo finale, inverted flights & master gauntlet",
    difficulty: "Insane" as const,
    baseSpeed: 500,
    bpm: 152,
    biome: BIOME_PALETTES.apex!,
    objects: buildApexObjects(),
  },
];

export const DASH_STAGES: DashStageConfig[] = [
  ...STAGE_DEFS.map((st) => ({
    ...st,
    lengthCols: Math.ceil(
      st.objects.reduce((m, o) => Math.max(m, o.col + (o.w ?? 1)), 0) + 14
    ),
  })),
  {
    id: "endless",
    code: "∞",
    name: "ENDLESS ODYSSEY",
    subtitle: "Non-repeating procedural sectors, sawblades, flips & rockets",
    difficulty: "Endless",
    baseSpeed: 462,
    bpm: 138,
    lengthCols: 0,
    biome: BIOME_PALETTES.horizon!,
    objects: [],
  },
];

export function cloneStageObjects(
  stage: DashStageConfig,
  endlessDeck?: EndlessStreamDeck
): { objects: DashObject[]; nextCol: number } {
  if (stage.id === "endless") {
    const deck = endlessDeck ?? new EndlessStreamDeck();
    const arr: DashObject[] = [];
    let nextCol = 15;
    for (let i = 0; i < 4; i++) {
      nextCol = deck.appendNext(arr, nextCol, 1);
    }
    return { objects: arr, nextCol };
  }
  const cloned = stage.objects.map((o) => ({
    ...o,
    triggered: false,
  }));
  const maxCol = cloned.reduce((m, o) => Math.max(m, o.col + (o.w ?? 1)), 0);
  return { objects: cloned, nextCol: maxCol };
}
