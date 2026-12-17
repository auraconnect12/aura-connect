import type { PatternDef } from "../types";

export const ROBOT_PATTERNS: PatternDef[] = [
  {
    id: "robot-01-tap-intro",
    tags: ["robot", "spike", "jump"],
    mode: "robot",
    difficulty: 3,
    minSpeed: 0.8,
    maxSpeed: 1.6,
    widthCols: 22,
    introducesMechanic: "robot",
    targetSlackMs: 170,
    build(b, c, ctx) {
      const s = Math.max(0.85, Math.min(1.5, ctx.speedMultiplier));
      b.spike(c + 5, 0, 1);
      b.spike(c + 5 + Math.round(6.5 * s), 0, 1);
      b.spike(c + 5 + Math.round(12.5 * s), 0, Math.min(2, Math.round(s)));
      return c + this.widthCols;
    },
  },
  {
    id: "robot-02-hold-climb",
    tags: ["robot", "block"],
    mode: "robot",
    difficulty: 4,
    minSpeed: 0.8,
    maxSpeed: 1.65,
    widthCols: 22,
    targetSlackMs: 140,
    build(b, c, ctx) {
      const s = Math.max(0.85, Math.min(1.45, ctx.speedMultiplier));
      b.block(c + 1, 0, 3, 1.0);
      b.block(c + 6 + Math.round(1.5 * s), 0, 4.5, 2.2);
      b.spike(c + 15 + Math.round(1.8 * s), 0, 1);
      return c + this.widthCols;
    },
  },
  {
    id: "robot-03-high-ridge",
    tags: ["robot", "block", "spike"],
    mode: "robot",
    difficulty: 5,
    minSpeed: 0.9,
    maxSpeed: 1.65,
    widthCols: 22,
    targetSlackMs: 120,
    build(b, c, ctx) {
      const s = Math.max(0.9, Math.min(1.5, ctx.speedMultiplier));
      b.block(c + 1, 0, 3, 1.0);
      b.block(c + 6.5, 0, 4, 2.05);
      b.spike(c + 10.5, 0, Math.min(3, Math.ceil(2.0 * s)));
      b.block(c + 15.2, 0, 4.8, 1.2);
      return c + this.widthCols;
    },
  },
  {
    id: "robot-04-piston-stairs",
    tags: ["robot", "piston", "block"],
    mode: "robot",
    difficulty: 6,
    minSpeed: 0.95,
    maxSpeed: 1.65,
    widthCols: 22,
    introducesMechanic: "piston",
    targetSlackMs: 110,
    build(b, c) {
      b.block(c + 1, 0, 3, 1.0);
      b.piston(c + 6.5, 1.1, 3.5, 0.85, 0.9, 4, 0);
      b.block(c + 12.5, 0, 4.5, 1.5);
      b.spike(c + 19.5, 0, 1);
      return c + this.widthCols;
    },
  },
  {
    id: "robot-05-red-pad-flight",
    tags: ["robot", "pad_red", "orb_black", "block"],
    mode: "robot",
    difficulty: 7,
    minSpeed: 1.0,
    maxSpeed: 1.75,
    widthCols: 24,
    targetSlackMs: 100,
    build(b, c, ctx) {
      const s = Math.max(1.0, Math.min(1.55, ctx.speedMultiplier));
      b.padRed(c + 2.5, 0);
      b.spike(c + 4, 0, Math.min(5, Math.ceil(3.5 * s)));
      b.block(c + 9, 3.1, 5.5, 1.0);
      b.orbBlack(c + 16.5, 4.0);
      b.block(c + 18.5, 0, 4.5, 1.0);
      return c + this.widthCols;
    },
  },
  {
    id: "robot-06-saw-gauntlet",
    tags: ["robot", "saw", "spike"],
    mode: "robot",
    difficulty: 7,
    minSpeed: 1.0,
    maxSpeed: 1.85,
    widthCols: 24,
    targetSlackMs: 95,
    build(b, c, ctx) {
      const s = Math.max(1.0, Math.min(1.65, ctx.speedMultiplier));
      b.block(c + 0.6, 0, 3.0, 1.0);
      // High overhead saw encourages controlled tap over mid gap
      b.saw(c + 7.2, 4.2, 1.35);
      b.spike(c + 12.2, 0, Math.min(2, Math.round(s)));
      // Clean landing runway -> full hold jump clears the lower saw cleanly
      b.saw(c + 18.6, 1.0, 1.3);
      return c + this.widthCols;
    },
  },
];
