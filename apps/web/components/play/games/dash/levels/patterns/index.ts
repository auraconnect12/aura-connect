import type { PatternDef } from "../types";
import { BALL_PATTERNS } from "./ball";
import { CUBE_PATTERNS } from "./cube";
import { CUBE_ADVANCED_PATTERNS } from "./cube-advanced";
import { ROBOT_PATTERNS } from "./robot";
import { SHIP_PATTERNS } from "./ship";
import { UFO_PATTERNS } from "./ufo";
import { WAVE_PATTERNS } from "./wave";

export {
  BALL_PATTERNS,
  CUBE_ADVANCED_PATTERNS,
  CUBE_PATTERNS,
  ROBOT_PATTERNS,
  SHIP_PATTERNS,
  UFO_PATTERNS,
  WAVE_PATTERNS,
};

export const ALL_PATTERNS: PatternDef[] = [
  ...CUBE_PATTERNS,
  ...CUBE_ADVANCED_PATTERNS,
  ...SHIP_PATTERNS,
  ...BALL_PATTERNS,
  ...UFO_PATTERNS,
  ...WAVE_PATTERNS,
  ...ROBOT_PATTERNS,
];

export const PATTERN_MAP: ReadonlyMap<string, PatternDef> = new Map(
  ALL_PATTERNS.map((p) => [p.id, p])
);
