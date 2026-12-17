import { snapToHalfBeat } from "../beat-grid";
import type { ILevelBuilder, PatternBuildContext, PatternDef } from "../types";

function snapBall(
  baseCol: number,
  offset: number,
  widthCols: number,
  ctx: PatternBuildContext,
  reserveCols = 1
): number {
  const raw = baseCol + offset;
  const snapped = snapToHalfBeat(raw, ctx.bpm, ctx.speedMultiplier);
  return Math.max(baseCol + 0.5, Math.min(baseCol + widthCols - reserveCols, snapped));
}

export const BALL_PATTERNS: PatternDef[] = [
  {
    id: "ball-01-intro-single-flip",
    tags: ["ball", "spike"],
    mode: "ball",
    difficulty: 2,
    minSpeed: 0.8,
    maxSpeed: 1.55,
    widthCols: 18,
    introducesMechanic: "ball",
    targetSlackMs: 220,
    build(b: ILevelBuilder, c: number) {
      b.spike(c + 7, 0, 2);
      return c + this.widthCols;
    },
  },
  {
    id: "ball-02-floor-ceiling-pairs",
    tags: ["ball", "spike"],
    mode: "ball",
    difficulty: 3,
    minSpeed: 0.8,
    maxSpeed: 1.55,
    widthCols: 20,
    targetSlackMs: 170,
    build(b, c, ctx) {
      const s = Math.min(1.25, ctx.speedMultiplier);
      const sp1 = snapBall(c, 3, this.widthCols, ctx, 2);
      b.spike(sp1, 0, 2);
      const sp2 = snapBall(c, 9.5 * s, this.widthCols, ctx, 2);
      b.spike(sp2, 7.5, 2, true);
      return c + this.widthCols;
    },
  },
  {
    id: "ball-03-mid-shelf-rail",
    tags: ["ball", "block", "spike"],
    mode: "ball",
    difficulty: 4,
    minSpeed: 0.9,
    maxSpeed: 1.55,
    widthCols: 20,
    targetSlackMs: 155,
    build(b, c) {
      b.block(c + 6, 3.8, 7, 0.9);
      b.spike(c + 7, 0, 4);
      return c + this.widthCols;
    },
  },
  {
    id: "ball-04-alternating-bars",
    tags: ["ball", "spike"],
    mode: "ball",
    difficulty: 5,
    minSpeed: 0.95,
    maxSpeed: 1.55,
    widthCols: 22,
    targetSlackMs: 130,
    build(b, c, ctx) {
      const s = Math.min(1.25, ctx.speedMultiplier);
      b.spike(c + 2.5, 0, 2);
      b.spike(Math.min(c + 12, c + 8.5 * s), 7.5, 2, true);
      b.spike(Math.min(c + 18.5, c + 14.5 * s), 0, 2);
      return c + this.widthCols;
    },
  },
  {
    id: "ball-05-pink-orb-hop",
    tags: ["ball", "orb_pink", "block", "spike"],
    mode: "ball",
    difficulty: 5,
    minSpeed: 0.95,
    maxSpeed: 1.55,
    widthCols: 20,
    targetSlackMs: 130,
    build(b, c, ctx) {
      const s = Math.min(1.2, ctx.speedMultiplier);
      // Enter low -> flip up before c+2.5 -> dodge ceiling spike c+6.5 -> mid-air pink orb over floor spikes!
      b.spike(c + 2.5, 0, 2);
      b.spike(c + 6.5, 7.5, 2, true);
      b.spike(c + 9.5, 0, 5);
      b.orbPink(c + 10.8 * s, 2.8);
      return c + this.widthCols;
    },
  },
  {
    id: "ball-06-saw-lane-weave",
    tags: ["ball", "saw", "spike"],
    mode: "ball",
    difficulty: 6,
    minSpeed: 0.95,
    maxSpeed: 1.65,
    widthCols: 22,
    targetSlackMs: 120,
    build(b, c) {
      b.spike(c + 3, 0, 2);
      b.saw(c + 9.5, 3.6, 1.4);
      b.spike(c + 14.5, 7.5, 2, true);
      return c + this.widthCols;
    },
  },
  {
    id: "ball-07-fast-switchback",
    tags: ["ball", "block", "spike", "speed"],
    mode: "ball",
    difficulty: 6,
    minSpeed: 1.0,
    maxSpeed: 1.85,
    widthCols: 24,
    targetSlackMs: 110,
    build(b, c, ctx) {
      const s = Math.max(1.0, Math.min(1.35, ctx.speedMultiplier));
      b.block(c + 1.5, 0, 4, 1);
      b.spike(c + 6.5, 0, 2);
      b.block(c + 7.8 * s, 6.5, 5.4, 2);
      b.spike(Math.min(c + 19.2, c + 14.5 * s), 7.5, 2, true);
      return c + this.widthCols;
    },
  },
  {
    id: "ball-08-orb-flip-vault",
    tags: ["ball", "orb_flip", "block", "spike"],
    mode: "ball",
    difficulty: 7,
    minSpeed: 0.95,
    maxSpeed: 1.65,
    widthCols: 22,
    targetSlackMs: 105,
    build(b, c) {
      b.block(c + 1, 0, 4, 1);
      b.spike(c + 5, 0, 7);
      b.orbFlip(c + 7.8, 2.2);
      b.block(c + 10.6, 6.8, 6.0, 1.7);
      return c + this.widthCols;
    },
  },
  {
    id: "ball-09-tight-tunnel-flip",
    tags: ["ball", "block", "spike"],
    mode: "ball",
    difficulty: 7,
    minSpeed: 0.95,
    maxSpeed: 1.65,
    widthCols: 22,
    targetSlackMs: 105,
    build(b, c) {
      b.block(c + 2, 6.3, 15, 2.2);
      b.spike(c + 4, 0, 2);
      b.spike(c + 10.5, 5.3, 2, true);
      b.spike(c + 16.5, 0, 2);
      return c + this.widthCols;
    },
  },
  {
    id: "ball-10-precision-weave",
    tags: ["ball", "saw", "orb_green", "spike"],
    mode: "ball",
    difficulty: 8,
    minSpeed: 1.0,
    maxSpeed: 1.85,
    widthCols: 24,
    targetSlackMs: 95,
    build(b, c) {
      b.spike(c + 2.5, 0, 2);
      b.saw(c + 8.5, 3.8, 1.35);
      b.spike(c + 13.5, 7.5, 2, true);
      b.spike(c + 18.5, 0, 2);
      return c + this.widthCols;
    },
  },
];
