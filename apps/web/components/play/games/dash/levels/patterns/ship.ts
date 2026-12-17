import { snapToHalfBeat } from "../beat-grid";
import type { ILevelBuilder, PatternBuildContext, PatternDef } from "../types";

export const SHIP_PATTERNS: PatternDef[] = [
  {
    id: "ship-01-open-cruise",
    tags: ["ship", "breather"],
    mode: "ship",
    difficulty: 1,
    minSpeed: 0.8,
    maxSpeed: 1.85,
    widthCols: 16,
    introducesMechanic: "ship",
    targetSlackMs: 240,
    build(b: ILevelBuilder, c: number, ctx: PatternBuildContext) {
      const col = snapToHalfBeat(c + 5, ctx.bpm, ctx.speedMultiplier);
      b.block(col, 0, 3, 1.8);
      return c + this.widthCols;
    },
  },
  {
    id: "ship-02-floor-monolith",
    tags: ["ship", "block"],
    mode: "ship",
    difficulty: 2,
    minSpeed: 0.8,
    maxSpeed: 1.85,
    widthCols: 18,
    targetSlackMs: 180,
    build(b, c, ctx) {
      const col = snapToHalfBeat(c + 6, ctx.bpm, ctx.speedMultiplier);
      b.block(col, 0, 3, ctx.hardMode ? 3.2 : 2.5);
      return c + this.widthCols;
    },
  },
  {
    id: "ship-03-ceiling-monolith",
    tags: ["ship", "block"],
    mode: "ship",
    difficulty: 2,
    minSpeed: 0.8,
    maxSpeed: 1.85,
    widthCols: 18,
    targetSlackMs: 180,
    build(b, c, ctx) {
      const col = snapToHalfBeat(c + 6, ctx.bpm, ctx.speedMultiplier);
      const row = ctx.hardMode ? 5.1 : 5.7;
      b.block(col, row, 3, 8.5 - row);
      return c + this.widthCols;
    },
  },
  {
    id: "ship-04-wave-slalom",
    tags: ["ship", "block"],
    mode: "ship",
    difficulty: 3,
    minSpeed: 0.9,
    maxSpeed: 1.85,
    widthCols: 22,
    targetSlackMs: 150,
    build(b, c, ctx) {
      const c1 = snapToHalfBeat(c + 4, ctx.bpm, ctx.speedMultiplier);
      const c2 = snapToHalfBeat(c + 13, ctx.bpm, ctx.speedMultiplier);
      b.block(c1, 0, 2.8, 2.4);
      b.block(c2, 5.6, 2.8, 2.9);
      return c + this.widthCols;
    },
  },
  {
    id: "ship-05-pinch-wide",
    tags: ["ship", "block"],
    mode: "ship",
    difficulty: 4,
    minSpeed: 0.9,
    maxSpeed: 1.85,
    widthCols: 18,
    targetSlackMs: 145,
    build(b, c, ctx) {
      const col = snapToHalfBeat(c + 7, ctx.bpm, ctx.speedMultiplier);
      b.block(col, 0, 3, 2.0);
      b.block(col, 6.3, 3, 2.2);
      return c + this.widthCols;
    },
  },
  {
    id: "ship-06-pinch-tight",
    tags: ["ship", "block"],
    mode: "ship",
    difficulty: 5,
    minSpeed: 0.95,
    maxSpeed: 1.85,
    widthCols: 20,
    targetSlackMs: 120,
    build(b, c, ctx) {
      const col = snapToHalfBeat(c + 8, ctx.bpm, ctx.speedMultiplier);
      b.block(col, 0, 3, 2.4);
      b.block(col, 5.9, 3, 2.6);
      return c + this.widthCols;
    },
  },
  {
    id: "ship-07-center-saw-split",
    tags: ["ship", "saw"],
    mode: "ship",
    difficulty: 4,
    minSpeed: 0.9,
    maxSpeed: 1.85,
    widthCols: 18,
    targetSlackMs: 140,
    build(b, c, ctx) {
      const col = snapToHalfBeat(c + 7, ctx.bpm, ctx.speedMultiplier);
      b.saw(col, 3.6, 1.4);
      return c + this.widthCols;
    },
  },
  {
    id: "ship-08-offset-twin-saws",
    tags: ["ship", "saw"],
    mode: "ship",
    difficulty: 5,
    minSpeed: 0.95,
    maxSpeed: 1.85,
    widthCols: 22,
    targetSlackMs: 125,
    build(b, c, ctx) {
      const c1 = snapToHalfBeat(c + 5, ctx.bpm, ctx.speedMultiplier);
      const c2 = snapToHalfBeat(c + 14, ctx.bpm, ctx.speedMultiplier);
      b.saw(c1, 2.1, 1.4);
      b.saw(c2, 5.1, 1.4);
      return c + this.widthCols;
    },
  },
  {
    id: "ship-09-pinch-and-saw",
    tags: ["ship", "block", "saw"],
    mode: "ship",
    difficulty: 6,
    minSpeed: 0.95,
    maxSpeed: 1.85,
    widthCols: 22,
    targetSlackMs: 110,
    build(b, c, ctx) {
      const c1 = snapToHalfBeat(c + 4, ctx.bpm, ctx.speedMultiplier);
      const c2 = snapToHalfBeat(c + 14, ctx.bpm, ctx.speedMultiplier);
      b.block(c1, 0, 3, 2.3);
      b.block(c1, 6.0, 3, 2.5);
      b.saw(c2, 4.4, 1.45);
      return c + this.widthCols;
    },
  },
  {
    id: "ship-10-smooth-exit-glide",
    tags: ["ship", "breather"],
    mode: "ship",
    difficulty: 2,
    minSpeed: 0.8,
    maxSpeed: 1.85,
    widthCols: 14,
    targetSlackMs: 240,
    build(b, c, ctx) {
      const col = snapToHalfBeat(c + 4, ctx.bpm, ctx.speedMultiplier);
      b.block(col, 5.9, 3, 2.6);
      return c + this.widthCols;
    },
  },
];
