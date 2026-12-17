import { snapToHalfBeat } from "../beat-grid";
import type { PatternBuildContext, PatternDef, ILevelBuilder } from "../types";

function snapInBounds(
  startCol: number,
  offsetCols: number,
  widthCols: number,
  ctx: PatternBuildContext,
  objW = 1
): number {
  const snapped = snapToHalfBeat(startCol + offsetCols, ctx.bpm, ctx.speedMultiplier);
  return Math.max(startCol, Math.min(startCol + widthCols - objW - 0.25, snapped));
}

export const CUBE_PATTERNS: PatternDef[] = [
  {
    id: "cube-01-single-spike",
    tags: ["jump", "spike"],
    mode: "cube",
    difficulty: 1,
    minSpeed: 0.8,
    maxSpeed: 1.55,
    widthCols: 12,
    introducesMechanic: "jump",
    targetSlackMs: 180,
    build(b: ILevelBuilder, c: number, ctx: PatternBuildContext) {
      b.spike(snapInBounds(c, 5, this.widthCols, ctx), 0, 1);
      return c + this.widthCols;
    },
  },
  {
    id: "cube-02-beat-pair",
    tags: ["jump", "spike"],
    mode: "cube",
    difficulty: 1,
    minSpeed: 0.8,
    maxSpeed: 1.85,
    widthCols: 16,
    targetSlackMs: 160,
    build(b, c, ctx) {
      b.spike(snapInBounds(c, 2.5, this.widthCols, ctx), 0, 1);
      const secondOffset = ctx.speedMultiplier >= 1.5 ? 12.2 : 10.5;
      b.spike(snapInBounds(c, secondOffset, this.widthCols, ctx), 0, 1);
      return c + this.widthCols;
    },
  },
  {
    id: "cube-03-double-spike",
    tags: ["jump", "spike"],
    mode: "cube",
    difficulty: 2,
    minSpeed: 0.95,
    maxSpeed: 1.85,
    widthCols: 14,
    introducesMechanic: "double-spike",
    targetSlackMs: 140,
    build(b, c, ctx) {
      b.spike(snapInBounds(c, 5, this.widthCols, ctx, 2), 0, 2);
      return c + this.widthCols;
    },
  },
  {
    id: "cube-04-cadence-twins",
    tags: ["jump", "spike"],
    mode: "cube",
    difficulty: 2,
    minSpeed: 0.95,
    maxSpeed: 1.55,
    widthCols: 18,
    targetSlackMs: 135,
    build(b, c, ctx) {
      b.spike(snapInBounds(c, 3, this.widthCols, ctx, 2), 0, 2);
      b.spike(snapInBounds(c, 11.5, this.widthCols, ctx, 2), 0, 2);
      return c + this.widthCols;
    },
  },
  {
    id: "cube-05-block-step-intro",
    tags: ["jump", "block"],
    mode: "cube",
    difficulty: 2,
    minSpeed: 0.8,
    maxSpeed: 1.85,
    widthCols: 14,
    introducesMechanic: "block-step",
    targetSlackMs: 170,
    build(b, c, ctx) {
      b.block(snapInBounds(c, 4, this.widthCols, ctx, 4), 0, 4, 1);
      return c + this.widthCols;
    },
  },
  {
    id: "cube-06-step-and-spike",
    tags: ["jump", "block", "spike"],
    mode: "cube",
    difficulty: 3,
    minSpeed: 0.8,
    maxSpeed: 1.85,
    widthCols: 16,
    targetSlackMs: 140,
    build(b, c, ctx) {
      const s = ctx.speedMultiplier;
      const b1 = c + 1.5;
      b.block(b1, 0, 3.8, 1);
      // Avoid placing spike directly at edge-jump landing (~bEnd + 5.2*s); place cleanly past runway or fast vault
      const spikeOffset = s >= 1.35 ? 12.2 : 13.0;
      b.spike(c + spikeOffset, 0, 1);
      return c + this.widthCols;
    },
  },
  {
    id: "cube-07-two-tier-climb",
    tags: ["jump", "block"],
    mode: "cube",
    difficulty: 3,
    minSpeed: 0.95,
    maxSpeed: 1.55,
    widthCols: 18,
    targetSlackMs: 145,
    build(b, c, ctx) {
      const s = Math.min(1.25, ctx.speedMultiplier);
      const b1 = snapInBounds(c, 2, this.widthCols, ctx, 4);
      const b2 = Math.min(c + 12, Math.max(b1 + 5.8 * s, snapInBounds(c, 8.2 * s, this.widthCols, ctx, 4)));
      b.block(b1, 0, 4, 1);
      b.block(b2, 0, 4, 1.5);
      return c + this.widthCols;
    },
  },
  {
    id: "cube-08-elevated-perch-spike",
    tags: ["jump", "block", "spike"],
    mode: "cube",
    difficulty: 4,
    minSpeed: 0.95,
    maxSpeed: 1.55,
    widthCols: 18,
    targetSlackMs: 120,
    build(b, c, ctx) {
      const b1 = snapInBounds(c, 2.5, this.widthCols, ctx, 5);
      b.block(b1, 0, 5, 1.5);
      b.spike(b1 + 2, 1.5, 1);
      return c + this.widthCols;
    },
  },
  {
    id: "cube-09-split-double-steps",
    tags: ["jump", "block", "spike"],
    mode: "cube",
    difficulty: 4,
    minSpeed: 0.95,
    maxSpeed: 1.55,
    widthCols: 20,
    targetSlackMs: 125,
    build(b, c, ctx) {
      const b1 = snapInBounds(c, 2, this.widthCols, ctx, 4);
      b.block(b1, 0, 4, 1);
      b.spike(b1 + 4, 0, 2);
      // Keep 3.6-col gap after first ledge so every BPM snap gives >=100ms landing window
      b.block(Math.min(c + 14.5, b1 + 7.6), 0, 4, 1);
      return c + this.widthCols;
    },
  },
  {
    id: "cube-10-breather-hop",
    tags: ["breather", "jump"],
    mode: "cube",
    difficulty: 1,
    minSpeed: 0.8,
    maxSpeed: 1.85,
    widthCols: 16,
    targetSlackMs: 220,
    build(b, c, ctx) {
      b.block(snapInBounds(c, 6, this.widthCols, ctx, 4), 0, 4, 0.75);
      return c + this.widthCols;
    },
  },
  {
    id: "cube-11-three-step-staircase",
    tags: ["jump", "block", "spike"],
    mode: "cube",
    difficulty: 4,
    minSpeed: 0.95,
    maxSpeed: 1.55,
    widthCols: 24,
    targetSlackMs: 125,
    build(b, c, ctx) {
      const s = Math.min(1.25, ctx.speedMultiplier);
      const b1 = c + 1.5;
      const b2 = b1 + 3.8 + 2.1 * s;
      const b3 = b2 + 3.8 + 2.1 * s;
      b.block(b1, 0, 3.8, 1);
      b.block(b2, 0, 3.8, 1.8);
      b.block(b3, 0, 3.8, 2.5);
      if (ctx.hardMode) {
        b.spike(b3 + 3.8, 0, 2);
      }
      return c + this.widthCols;
    },
  },
  {
    id: "cube-12-step-down-trench",
    tags: ["jump", "block", "spike"],
    mode: "cube",
    difficulty: 4,
    minSpeed: 0.95,
    maxSpeed: 1.55,
    widthCols: 20,
    targetSlackMs: 120,
    build(b, c, ctx) {
      const b1 = snapInBounds(c, 2, this.widthCols, ctx, 4);
      b.block(b1, 0, 4, 1.5);
      b.spike(b1 + 4, 0, 3);
      b.block(b1 + 7, 0, 4, 1);
      return c + this.widthCols;
    },
  },
  {
    id: "cube-13-pad-sky-intro",
    tags: ["pad", "block"],
    mode: "cube",
    difficulty: 2,
    minSpeed: 0.8,
    maxSpeed: 1.55,
    widthCols: 18,
    introducesMechanic: "pad",
    targetSlackMs: 220,
    build(b, c, ctx) {
      const pCol = snapInBounds(c, 2, this.widthCols, ctx, 1);
      b.pad(pCol, 0);
      b.block(pCol + 4.5, 3.25, 6, 0.65);
      return c + this.widthCols;
    },
  },
  {
    id: "cube-14-pad-skybridge-vault",
    tags: ["pad", "block", "spike"],
    mode: "cube",
    difficulty: 3,
    minSpeed: 0.8,
    maxSpeed: 1.85,
    widthCols: 22,
    targetSlackMs: 160,
    build(b, c, ctx) {
      const s = Math.max(0.8, Math.min(1.65, ctx.speedMultiplier));
      const pCol = c + 1.5;
      b.pad(pCol, 0);
      b.spike(pCol + 1.6, 0, Math.min(7, Math.round(4.8 * s)));
      b.block(pCol + 3.6 * s, 3.25, Math.max(6.5, 4.6 * s), 0.65);
      return c + this.widthCols;
    },
  },
  {
    id: "cube-15-pink-pad-intro",
    tags: ["pad_low", "block", "spike"],
    mode: "cube",
    difficulty: 3,
    minSpeed: 0.8,
    maxSpeed: 1.65,
    widthCols: 18,
    introducesMechanic: "pad_low",
    targetSlackMs: 160,
    build(b, c, ctx) {
      const s = Math.max(0.8, Math.min(1.3, ctx.speedMultiplier));
      const pCol = c + 2;
      b.padLow(pCol, 0);
      const bCol = Math.min(c + 10, pCol + 3.2 * s);
      b.spike(pCol + 1.2, 0, 2);
      b.block(bCol, 1.45, 5.2, 0.65);
      return c + this.widthCols;
    },
  },
  {
    id: "cube-16-pink-pad-steps",
    tags: ["pad_low", "block", "spike"],
    mode: "cube",
    difficulty: 5,
    minSpeed: 0.8,
    maxSpeed: 1.65,
    widthCols: 22,
    targetSlackMs: 120,
    build(b, c, ctx) {
      const s = Math.max(0.8, Math.min(1.25, ctx.speedMultiplier));
      const p1 = c + 1.5;
      b.padLow(p1, 0);
      const b1 = p1 + 3.2 * s;
      b.spike(p1 + 1, 0, Math.min(5, Math.ceil(b1 - p1 + 2)));
      b.block(b1, 1.5, 4.8, 0.65);
      b.padLow(b1 + 3.4, 2.15);
      const b2 = Math.min(c + 15.5, b1 + 4.8 + 2.8 * s);
      b.spike(b1 + 4.8, 0, 3);
      b.block(b2, 2.95, 4.8, 0.65);
      return c + this.widthCols;
    },
  },
  {
    id: "cube-17-yellow-orb-intro",
    tags: ["orb", "block", "spike"],
    mode: "cube",
    difficulty: 3,
    minSpeed: 0.95,
    maxSpeed: 1.55,
    widthCols: 18,
    introducesMechanic: "orb",
    targetSlackMs: 170,
    build(b, c, ctx) {
      const s = Math.min(1.25, ctx.speedMultiplier);
      const takeoff = Math.floor(c + 1);
      b.block(takeoff, 0, 4, 1);
      const pit = takeoff + 4;
      b.spike(pit, 0, 4);
      b.orb(pit + 2.5 * s, 2.05);
      b.block(pit + 4, 0, 4, 1.2);
      return c + this.widthCols;
    },
  },
  {
    id: "cube-18-orb-canyon-single",
    tags: ["orb", "block", "spike"],
    mode: "cube",
    difficulty: 4,
    minSpeed: 0.8,
    maxSpeed: 1.65,
    widthCols: 20,
    targetSlackMs: 135,
    build(b, c, ctx) {
      const s = Math.max(0.8, Math.min(1.3, ctx.speedMultiplier));
      const takeoff = Math.floor(c + 1);
      b.block(takeoff, 0, 4, 1);
      const pit = takeoff + 4;
      const len = Math.min(8, Math.round(6.6 * s));
      b.spike(pit, 0, len);
      b.orb(pit + 2.25 * s, 2.1);
      b.block(pit + len, 0, 4.8, 1.0);
      return c + this.widthCols;
    },
  },
  {
    id: "cube-19-orb-double-chain",
    tags: ["orb", "block", "spike"],
    mode: "cube",
    difficulty: 5,
    minSpeed: 0.8,
    maxSpeed: 1.65,
    widthCols: 24,
    targetSlackMs: 110,
    build(b, c, ctx) {
      const s = Math.max(0.8, Math.min(1.35, ctx.speedMultiplier));
      const takeoff = Math.floor(c + 1);
      b.block(takeoff, 0, 4, 1);
      const pit = takeoff + 4;
      const orb1 = pit + 2.35 * s;
      const orb2 = orb1 + 3.8 * s;
      const land = Math.min(c + 18.5, Math.ceil(orb2 + 3.0 * s));
      b.spike(pit, 0, Math.max(2, Math.floor(land - pit)));
      b.orb(orb1, 2.35);
      b.orb(orb2, 2.75);
      b.block(land, 0, 4.8, 1.0);
      return c + this.widthCols;
    },
  },
  {
    id: "cube-20-super-orb-intro",
    tags: ["orb_super", "block", "spike"],
    mode: "cube",
    difficulty: 5,
    minSpeed: 0.95,
    maxSpeed: 1.55,
    widthCols: 22,
    introducesMechanic: "orb_super",
    targetSlackMs: 120,
    build(b, c, ctx) {
      const s = Math.min(1.28, ctx.speedMultiplier);
      const takeoff = Math.floor(c + 1);
      b.block(takeoff, 0, 4, 1);
      const gapStart = takeoff + 4;
      const orbX = gapStart + 2.9 * s;
      const land = Math.min(c + 17, Math.ceil(orbX + 4.5 * s));
      b.spike(gapStart, 0, Math.max(2, Math.floor(land - gapStart)));
      b.orbSuper(orbX, 2.1);
      b.block(land, 0, 4.5, 2.0);
      return c + this.widthCols;
    },
  },
  {
    id: "cube-21-orb-to-pad-relay",
    tags: ["orb", "pad", "block", "spike"],
    mode: "cube",
    difficulty: 6,
    minSpeed: 0.85,
    maxSpeed: 1.85,
    widthCols: 24,
    targetSlackMs: 105,
    build(b, c, ctx) {
      const s = Math.max(0.85, Math.min(1.85, ctx.speedMultiplier));
      const t1 = Math.floor(c + 0.8);
      b.block(t1, 0, 3.2, 1);
      const pit1 = t1 + 3.2;
      // Scale orb + landing block across 1.0x..1.85x so high-speed orb arcs land cleanly before pad without overshooting
      const landMid = Math.min(c + 13.5, Math.ceil(pit1 + 5.1 * Math.min(1.8, s)));
      b.spike(pit1, 0, Math.max(2, Math.floor(landMid - pit1)));
      b.orb(pit1 + 2.15 * Math.min(1.75, s), 2.0);
      b.block(landMid, 0, 5.2, 1.4);
      b.pad(landMid + 3.6, 1.4);
      b.spike(landMid + 5.2, 0, 2);
      return c + this.widthCols;
    },
  },
  {
    id: "cube-22-fast-slalom-steps",
    tags: ["jump", "block", "spike", "speed"],
    mode: "cube",
    difficulty: 6,
    minSpeed: 0.95,
    maxSpeed: 1.85,
    widthCols: 22,
    targetSlackMs: 100,
    build(b, c, ctx) {
      const s = Math.max(0.95, Math.min(1.5, ctx.speedMultiplier));
      b.spike(c + 1.5, 0, 2);
      const b1 = c + 4.8 + 0.35 * (s - 1);
      b.block(b1, 0, 4.5, 1.0);
      // Place second spike right past block end so jumping off the block vaults smoothly over it
      b.spike(b1 + 5.5, 0, s >= 1.3 ? 2 : 1);
      return c + this.widthCols;
    },
  },
  {
    id: "cube-23-saw-slalom-canyon",
    tags: ["jump", "block", "spike", "saw"],
    mode: "cube",
    difficulty: 7,
    minSpeed: 1.0,
    maxSpeed: 1.6,
    widthCols: 24,
    introducesMechanic: "saw",
    targetSlackMs: 95,
    build(b, c, ctx) {
      const b1 = snapInBounds(c, 2, this.widthCols, ctx, 4);
      b.block(b1, 0, 4, 1);
      b.spike(b1 + 4, 0, 2);
      b.saw(b1 + 5, 4.9, 1.35);
      const b2 = b1 + 9.2;
      b.block(b2, 0, 4.5, 1.5);
      b.spike(b2 + 4.5, 0, 2);
      return c + this.widthCols;
    },
  },
  {
    id: "cube-24-climax-rapid-gauntlet",
    tags: ["jump", "orb", "block", "spike"],
    mode: "cube",
    difficulty: 7,
    minSpeed: 1.0,
    maxSpeed: 1.85,
    widthCols: 24,
    targetSlackMs: 90,
    build(b, c, ctx) {
      const s = Math.min(1.75, Math.max(1.0, ctx.speedMultiplier));
      const b1 = c + 0.8;
      b.block(b1, 0, 4.2, 1);
      const pit = b1 + 4.2;
      const gap = Math.min(9, Math.max(6, Math.round(5.3 * Math.min(1.6, s))));
      const land = pit + gap;
      b.spike(pit, 0, gap);
      b.orb(pit + 2.35 * Math.min(1.6, s), 2.15);
      b.block(land, 0, 4.6, 1.0);
      // Avoid trapping right past the landing block drop-off at 1.50x-1.85x speeds
      if (land + 4.6 <= c + 17.5) {
        b.spike(Math.min(c + 22.0, land + 6.8), 0, 1);
      }
      return c + this.widthCols;
    },
  },
];
