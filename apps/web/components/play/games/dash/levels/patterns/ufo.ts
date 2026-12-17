import { snapToHalfBeat } from "../beat-grid";
import type { ILevelBuilder, PatternBuildContext, PatternDef } from "../types";

export const UFO_PATTERNS: PatternDef[] = [
  {
    id: "ufo-01-open-pillar-intro",
    tags: ["ufo", "block"],
    mode: "ufo",
    difficulty: 2,
    minSpeed: 0.8,
    maxSpeed: 1.6,
    widthCols: 18,
    introducesMechanic: "ufo",
    targetSlackMs: 220,
    build(b: ILevelBuilder, c: number, ctx: PatternBuildContext) {
      const p1 = snapToHalfBeat(c + 6, ctx.bpm, ctx.speedMultiplier);
      b.block(p1, 0, 2.4, 2.0);
      return c + this.widthCols;
    },
  },
  {
    id: "ufo-02-high-low-gates",
    tags: ["ufo", "block"],
    mode: "ufo",
    difficulty: 4,
    minSpeed: 0.85,
    maxSpeed: 1.65,
    widthCols: 20,
    targetSlackMs: 165,
    build(b, c, ctx) {
      const p1 = snapToHalfBeat(c + 4, ctx.bpm, ctx.speedMultiplier);
      b.block(p1, 0, 2.2, 2.2);
      const p2 = snapToHalfBeat(c + 12, ctx.bpm, ctx.speedMultiplier);
      b.block(p2, 5.3, 2.2, 3.2);
      return c + this.widthCols;
    },
  },
  {
    id: "ufo-03-double-arch-pillars",
    tags: ["ufo", "block"],
    mode: "ufo",
    difficulty: 5,
    minSpeed: 0.9,
    maxSpeed: 1.7,
    widthCols: 20,
    targetSlackMs: 140,
    build(b, c) {
      b.block(c + 4, 0, 2, 2.0);
      b.block(c + 4, 6.3, 2, 2.2);
      b.block(c + 12.5, 0, 2, 1.4);
      b.block(c + 12.5, 5.7, 2, 2.8);
      return c + this.widthCols;
    },
  },
  {
    id: "ufo-04-moving-saw-intro",
    tags: ["ufo", "saw", "block"],
    mode: "ufo",
    difficulty: 6,
    minSpeed: 0.95,
    maxSpeed: 1.65,
    widthCols: 22,
    introducesMechanic: "saw",
    targetSlackMs: 120,
    build(b, c, ctx) {
      b.block(c + 4, 0, 2, 2.0);
      b.sawMoving(
        c + 12,
        4.2,
        ctx.hardMode ? 2.0 : 1.5,
        4,
        0,
        1.35
      );
      return c + this.widthCols;
    },
  },
  {
    id: "ufo-05-dual-moving-saws",
    tags: ["ufo", "saw", "block"],
    mode: "ufo",
    difficulty: 7,
    minSpeed: 1.0,
    maxSpeed: 1.7,
    widthCols: 24,
    targetSlackMs: 95,
    build(b, c) {
      b.block(c + 2.5, 0, 1.8, 2.0);
      b.sawMoving(c + 8.5, 4.0, 1.7, 4, 0, 1.3);
      b.sawMoving(c + 16, 4.2, 1.7, 4, 0.5, 1.3);
      return c + this.widthCols;
    },
  },
  {
    id: "ufo-06-orb-boost-arch",
    tags: ["ufo", "orb", "block"],
    mode: "ufo",
    difficulty: 6,
    minSpeed: 0.95,
    maxSpeed: 1.65,
    widthCols: 22,
    targetSlackMs: 120,
    build(b, c) {
      b.block(c + 3, 0, 2.2, 2.4);
      b.orb(c + 9.5, 4.2);
      b.block(c + 15, 0, 2.2, 2.2);
      b.block(c + 15, 5.8, 2.2, 2.7);
      return c + this.widthCols;
    },
  },
  {
    id: "ufo-07-gravity-ceiling-hops",
    tags: ["ufo", "gravity", "block"],
    mode: "ufo",
    difficulty: 7,
    minSpeed: 0.95,
    maxSpeed: 1.65,
    widthCols: 22,
    targetSlackMs: 100,
    build(b, c) {
      b.block(c + 4, 0, 2, 2.2);
      b.block(c + 4, 6.3, 2, 2.2);
      b.block(c + 11.5, 0, 2, 2.6);
      b.block(c + 11.5, 6.7, 2, 1.8);
      b.spike(c + 16.5, 0, 2);
      return c + this.widthCols;
    },
  },
  {
    id: "ufo-08-moving-saw-gauntlet",
    tags: ["ufo", "saw", "block", "speed"],
    mode: "ufo",
    difficulty: 8,
    minSpeed: 1.0,
    maxSpeed: 1.85,
    widthCols: 24,
    targetSlackMs: 90,
    build(b, c) {
      b.block(c + 2.8, 0, 2, 2.0);
      b.block(c + 2.8, 5.8, 2, 2.7);
      b.sawMoving(c + 10.8, 4.1, 1.45, 4, 0.25, 1.28);
      b.block(c + 17.2, 0, 2, 2.3);
      b.block(c + 17.2, 6.2, 2, 2.3);
      return c + this.widthCols;
    },
  },
];
