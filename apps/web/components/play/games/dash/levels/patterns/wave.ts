import type { ILevelBuilder, PatternBuildContext, PatternDef } from "../types";

export const WAVE_PATTERNS: PatternDef[] = [
  {
    id: "wave-01-wide-corridor-intro",
    tags: ["wave", "slope", "block"],
    mode: "wave",
    difficulty: 2,
    minSpeed: 0.85,
    maxSpeed: 1.6,
    widthCols: 18,
    introducesMechanic: "wave",
    targetSlackMs: 200,
    build(b: ILevelBuilder, c: number) {
      // Wide 6-tile opening teaching 45° ascent & descent safely
      b.block(c + 3, 0, 10, 1.1);
      b.block(c + 3, 7.2, 10, 1.3);
      return c + this.widthCols;
    },
  },
  {
    id: "wave-02-up-channel",
    tags: ["wave", "slope", "block"],
    mode: "wave",
    difficulty: 4,
    minSpeed: 0.9,
    maxSpeed: 1.6,
    widthCols: 20,
    introducesMechanic: "slope",
    targetSlackMs: 145,
    build(b, c) {
      b.slopeUp(c + 3, 0, 3, 3, false);
      b.block(c + 6, 0, 5, 3);
      b.slopeDown(c + 11, 0, 3, 3, false);
      b.block(c + 4, 7.2, 11, 1.3);
      return c + this.widthCols;
    },
  },
  {
    id: "wave-03-down-channel",
    tags: ["wave", "slope", "block"],
    mode: "wave",
    difficulty: 4,
    minSpeed: 0.9,
    maxSpeed: 1.6,
    widthCols: 20,
    targetSlackMs: 145,
    build(b, c) {
      b.slopeUp(c + 4, 5.5, 3, 3, true);
      b.block(c + 7, 5.5, 5, 3);
      b.slopeDown(c + 12, 5.5, 3, 3, true);
      b.block(c + 4, 0, 11, 1.1);
      return c + this.widthCols;
    },
  },
  {
    id: "wave-04-diamond-split",
    tags: ["wave", "block", "saw"],
    mode: "wave",
    difficulty: 5,
    minSpeed: 0.95,
    maxSpeed: 1.65,
    widthCols: 22,
    targetSlackMs: 130,
    build(b, c) {
      // Center island diamond leaving ~3.2 tiles top and bottom routes
      b.block(c + 8, 3.6, 4, 1.2);
      b.block(c + 6, 0, 8, 0.7);
      b.block(c + 6, 7.8, 8, 0.7);
      return c + this.widthCols;
    },
  },
  {
    id: "wave-05-zigzag-slalom",
    tags: ["wave", "slope", "block"],
    mode: "wave",
    difficulty: 6,
    minSpeed: 0.95,
    maxSpeed: 1.65,
    widthCols: 22,
    targetSlackMs: 110,
    build(b, c) {
      b.slopeUp(c + 2, 0, 2.5, 2.5, false);
      b.block(c + 4.5, 0, 3, 2.5);
      b.slopeDown(c + 7.5, 0, 2.5, 2.5, false);

      b.slopeUp(c + 11, 5.5, 2.5, 3.0, true);
      b.block(c + 13.5, 5.5, 3, 3.0);
      b.slopeDown(c + 16.5, 5.5, 2.5, 3.0, true);
      return c + this.widthCols;
    },
  },
  {
    id: "wave-06-narrow-zigzag",
    tags: ["wave", "slope", "block"],
    mode: "wave",
    difficulty: 7,
    minSpeed: 0.95,
    maxSpeed: 1.65,
    widthCols: 22,
    targetSlackMs: 95,
    build(b, c, ctx: PatternBuildContext) {
      // >= 3.5-tile corridor funnel with 45° slope guides
      const tight = ctx.hardMode ? 2.8 : 2.3;
      b.block(c + 2, 0, 4, tight);
      b.block(c + 2, 6.6, 4, 1.9);

      b.block(c + 9, 0, 4, 1.0);
      b.block(c + 9, 5.0, 4, 3.5);

      b.block(c + 16, 0, 4, tight);
      b.block(c + 16, 6.6, 4, 1.9);
      return c + this.widthCols;
    },
  },
  {
    id: "wave-07-mini-jellyfish-saws",
    tags: ["wave", "mini", "saw"],
    mode: "wave",
    difficulty: 6,
    minSpeed: 0.95,
    maxSpeed: 1.65,
    widthCols: 22,
    introducesMechanic: "mini",
    targetSlackMs: 120,
    build(b, c) {
      b.saw(c + 5, 2.3, 1.35);
      b.saw(c + 12.5, 5.4, 1.35);
      b.saw(c + 18, 2.1, 1.25);
      return c + this.widthCols;
    },
  },
  {
    id: "wave-08-deep-current-finale",
    tags: ["wave", "slope", "saw", "block"],
    mode: "wave",
    difficulty: 7,
    minSpeed: 1.0,
    maxSpeed: 1.8,
    widthCols: 24,
    targetSlackMs: 95,
    build(b, c) {
      b.slopeUp(c + 2, 0, 2, 2, false);
      b.block(c + 4, 0, 3, 2);
      b.slopeDown(c + 7, 0, 2, 2, false);
      b.saw(c + 12, 4.3, 1.4);
      b.block(c + 16, 6.1, 4, 2.4);
      b.block(c + 16, 0, 4, 1.4);
      return c + this.widthCols;
    },
  },
];
