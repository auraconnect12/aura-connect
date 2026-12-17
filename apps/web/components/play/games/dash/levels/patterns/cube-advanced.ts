import { snapToHalfBeat } from "../beat-grid";
import type { ILevelBuilder, PatternBuildContext, PatternDef } from "../types";

export const CUBE_ADVANCED_PATTERNS: PatternDef[] = [
  {
    id: "cube-25-pink-orb-intro",
    tags: ["orb_pink", "block", "spike"],
    mode: "cube",
    difficulty: 3,
    minSpeed: 0.8,
    maxSpeed: 1.55,
    widthCols: 18,
    introducesMechanic: "orb_pink",
    targetSlackMs: 170,
    build(b: ILevelBuilder, c: number, ctx: PatternBuildContext) {
      const s = Math.min(1.25, ctx.speedMultiplier);
      b.block(c + 1, 0, 3.5, 1);
      const pit = c + 4.5;
      const gap = Math.max(3, Math.round(4 * s));
      b.spike(pit, 0, gap);
      b.orbPink(pit + 2.0 * s, 2.05);
      b.block(pit + gap, 0, 4.5, 1.0);
      return c + this.widthCols;
    },
  },
  {
    id: "cube-26-pink-orb-steps",
    tags: ["orb_pink", "block", "spike"],
    mode: "cube",
    difficulty: 5,
    minSpeed: 0.8,
    maxSpeed: 1.55,
    widthCols: 22,
    targetSlackMs: 120,
    build(b, c, ctx) {
      const s = Math.min(1.2, ctx.speedMultiplier);
      b.block(c + 1, 0, 3.5, 1);
      const p1 = c + 4.5;
      const g1 = Math.max(3, Math.round(4 * s));
      b.spike(p1, 0, g1);
      b.orbPink(p1 + 1.95 * s, 2.0);
      const m1 = p1 + g1;
      b.block(m1, 0, 4, 1.15);
      const p2 = m1 + 4;
      const g2 = Math.max(3, Math.round(4 * s));
      b.spike(p2, 0, g2);
      b.orbPink(p2 + 1.95 * s, 2.15);
      b.block(p2 + g2, 0, 4, 1.15);
      return c + this.widthCols;
    },
  },
  {
    id: "cube-27-blue-pad-flip",
    tags: ["pad_blue", "gravity", "spike"],
    mode: "cube",
    difficulty: 4,
    minSpeed: 0.85,
    maxSpeed: 1.6,
    widthCols: 20,
    introducesMechanic: "pad_blue",
    targetSlackMs: 165,
    build(b, c, ctx) {
      const p1 = snapToHalfBeat(c + 3, ctx.bpm, ctx.speedMultiplier);
      b.padBlue(p1, 0, false);
      b.spike(p1 + 1.5, 0, 7);
      const p2 = snapToHalfBeat(c + 13.5, ctx.bpm, ctx.speedMultiplier);
      b.padBlue(p2, 7.5, true);
      return c + this.widthCols;
    },
  },
  {
    id: "cube-28-gravity-ceiling-run",
    tags: ["gravity", "spike", "block"],
    mode: "cube",
    difficulty: 5,
    minSpeed: 0.9,
    maxSpeed: 1.6,
    widthCols: 24,
    introducesMechanic: "gravity",
    targetSlackMs: 120,
    build(b, c) {
      // Safe >= 8 col zone between flip portal at c+1 and first ceiling spike at c+10
      b.portal(c + 1, "portal_gravity_flip", 0, 8.5);
      b.spike(c + 10, 7.5, 1, true);
      b.block(c + 14.5, 7.4, 3.5, 1.1);
      b.portal(c + 20, "portal_gravity_normal", 0, 8.5);
      return c + this.widthCols;
    },
  },
  {
    id: "cube-29-blue-orb-chain",
    tags: ["orb_flip", "gravity", "block", "spike"],
    mode: "cube",
    difficulty: 6,
    minSpeed: 0.9,
    maxSpeed: 1.65,
    widthCols: 22,
    targetSlackMs: 105,
    build(b, c, ctx) {
      const s = Math.max(0.9, Math.min(1.5, ctx.speedMultiplier));
      b.block(c + 1, 0, 3.5, 1);
      b.spike(c + 4.5, 0, 6);
      b.orbFlip(c + 4.5 + 2.0 * Math.min(1.25, s), 2.2);
      b.block(c + 9.2, 7.3, 5.4, 1.2);
      b.orbFlip(c + 16.0, 5.5);
      b.block(c + 17.8, 0, 3.8, 1.0);
      return c + this.widthCols;
    },
  },
  {
    id: "cube-30-fake-spike-feint",
    tags: ["fake_spike", "spike", "jump"],
    mode: "cube",
    difficulty: 4,
    minSpeed: 0.85,
    maxSpeed: 1.65,
    widthCols: 18,
    introducesMechanic: "fake_spike",
    targetSlackMs: 165,
    build(b, c) {
      b.spike(c + 3, 0, 1);
      b.fakeSpike(c + 8, 0, 3);
      b.spike(c + 13.5, 0, 1);
      return c + this.widthCols;
    },
  },
  {
    id: "cube-31-fading-bridge-dash",
    tags: ["fading", "block", "spike"],
    mode: "cube",
    difficulty: 6,
    minSpeed: 0.95,
    maxSpeed: 1.6,
    widthCols: 22,
    introducesMechanic: "fading",
    targetSlackMs: 120,
    build(b, c, ctx) {
      const s = Math.min(1.2, ctx.speedMultiplier);
      b.block(c + 1, 0, 4, 1);
      // Mirage blocks dissolve within 6 tiles so jumping cleanly reaches solid goal
      b.fadingBlock(c + 5.6, 1.4, 2.6, 0.7);
      b.orb(c + 6.8 * s, 2.0);
      b.spike(c + 5, 0, 4);
      b.block(c + 9, 0, 4.5, 1.0);
      b.spike(c + 15.5, 0, 2);
      return c + this.widthCols;
    },
  },
  {
    id: "cube-32-green-orb-intro",
    tags: ["orb_green", "gravity", "block", "spike"],
    mode: "cube",
    difficulty: 6,
    minSpeed: 0.95,
    maxSpeed: 1.6,
    widthCols: 24,
    introducesMechanic: "orb_green",
    targetSlackMs: 110,
    build(b, c, ctx) {
      const s = Math.min(1.52, Math.max(0.95, ctx.speedMultiplier));
      b.block(c + 1, 0, 4.0, 1);
      const pit = c + 5.0;
      // Wide floor spikes enforce tapping orbGreen cleanly instead of edge-skipping
      const gap = Math.min(9, Math.max(6, Math.ceil(5.8 * s)));
      b.spike(pit, 0, gap);
      b.orbGreen(pit + 2.25 * s, 2.3);
      b.block(pit + Math.round(gap * 0.6), 7.2, 6.2, 1.3);
      b.portal(c + 21.0, "portal_gravity_normal", 0, 8.5);
      return c + this.widthCols;
    },
  },
  {
    id: "cube-33-piston-foundry",
    tags: ["piston", "block"],
    mode: "cube",
    difficulty: 6,
    minSpeed: 0.95,
    maxSpeed: 1.75,
    widthCols: 20,
    introducesMechanic: "piston",
    targetSlackMs: 125,
    build(b, c) {
      b.block(c + 1, 0, 3.2, 1.0);
      b.piston(c + 5.4, 1.05, 4.0, 0.85, 0.55, 4, 0);
      b.block(c + 11.2, 0, 4.8, 1.1);
      return c + this.widthCols;
    },
  },
  {
    id: "cube-34-red-pad-skyline",
    tags: ["pad_red", "block", "spike"],
    mode: "cube",
    difficulty: 6,
    minSpeed: 1.0,
    maxSpeed: 1.85,
    widthCols: 24,
    introducesMechanic: "pad_red",
    targetSlackMs: 115,
    build(b, c, ctx) {
      const s = Math.max(1.0, Math.min(1.85, ctx.speedMultiplier));
      b.padRed(c + 2.0, 0);
      b.spike(c + 3.5, 0, Math.min(6, Math.ceil(3.6 * Math.min(1.6, s))));
      b.block(c + 2.0 + 5.4 * Math.min(1.65, s), 3.0, 6.4, 1.0);
      b.spike(c + 20.5, 0, s >= 1.5 ? 2 : 1);
      return c + this.widthCols;
    },
  },
  {
    id: "cube-35-black-orb-slam",
    tags: ["pad", "orb_black", "block", "spike"],
    mode: "cube",
    difficulty: 7,
    minSpeed: 1.0,
    maxSpeed: 1.85,
    widthCols: 24,
    introducesMechanic: "orb_black",
    targetSlackMs: 105,
    build(b, c, ctx) {
      const s = Math.max(1.0, Math.min(1.85, ctx.speedMultiplier));
      b.block(c + 0.8, 0, 3.6, 1.0);
      b.pad(c + 2.8, 1.0);
      const orbX = c + 2.8 + 3.55 * s;
      b.spike(c + 2.8 + 1.5 * s, 7.5, 3, true);
      b.orbBlack(orbX, 4.8);
      const landStart = Math.min(c + 15.0, c + 2.8 + 3.7 * s);
      b.block(landStart, 0, 5.2, 1.0);
      return c + this.widthCols;
    },
  },
  {
    id: "cube-36-dash-orb-trench",
    tags: ["orb_dash", "block", "spike"],
    mode: "cube",
    difficulty: 7,
    minSpeed: 1.0,
    maxSpeed: 1.85,
    widthCols: 24,
    introducesMechanic: "orb_dash",
    targetSlackMs: 100,
    build(b, c, ctx) {
      const s = Math.max(1.0, Math.min(1.85, ctx.speedMultiplier));
      b.block(c + 0.5, 0, 4.0, 1.0);
      const pitLen = Math.max(4, Math.floor(3.4 * s));
      b.spike(c + 4.8, 0, pitLen);
      b.orbDash(c + 4.5 + 1.35 * s, 2.1);
      const landCol = c + 4.5 + 3.45 * s;
      b.block(landCol, 0, 5.2, 1.3);
      return c + this.widthCols;
    },
  },
];
