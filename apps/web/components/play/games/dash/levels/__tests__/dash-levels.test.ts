import test from "node:test";
import assert from "node:assert/strict";
import { DASH_SPEEDS, TILES_PER_SEC_NORMAL } from "../../engine/constants";
import {
  beatToCol,
  computeStageDurationSec,
  snapToHalfBeat,
  tilesPerBar,
  tilesPerBeat,
  timeToCol,
} from "../beat-grid";
import {
  compileStageScript,
  getCompiledDurationSec,
  lintCompiledStage,
} from "../builder";
import {
  ALL_PATTERNS,
  BALL_PATTERNS,
  CUBE_ADVANCED_PATTERNS,
  CUBE_PATTERNS,
  PATTERN_MAP,
  SHIP_PATTERNS,
  UFO_PATTERNS,
  WAVE_PATTERNS,
} from "../patterns/index";
import { SCRIPTED_STAGE_ENTRIES } from "../../dash-levels";
import { DAWN_SCRIPT } from "../stages/01-dawn";
import { HORIZON_SCRIPT } from "../stages/02-horizon";
import type { SpeedRegion } from "../types";

test("beat-grid calculations & piecewise speed integration", () => {
  // At 120 BPM & 1x speed, 1 beat = 0.5s * 10.386 = 5.193 tiles
  assert.ok(Math.abs(tilesPerBeat(120, 1) - TILES_PER_SEC_NORMAL * 0.5) < 1e-6);
  assert.ok(Math.abs(tilesPerBar(120, 1) - TILES_PER_SEC_NORMAL * 2) < 1e-6);

  // Snap to nearest half-beat (2.5965 tiles at 120 BPM, 1x)
  const snapped = snapToHalfBeat(5.1, 120, 1, 2);
  assert.ok(Math.abs(snapped - 5.19) < 0.02);

  // Piecewise timeToCol across two regions: [0..103.86] @ 1x (10s), then @ 1.502x
  const regions: SpeedRegion[] = [
    { startCol: 0, endCol: 103.86, tier: "normal", multiplier: 1.0 },
    { startCol: 103.86, endCol: 400, tier: "very_fast", multiplier: DASH_SPEEDS.very_fast },
  ];
  assert.ok(Math.abs(timeToCol(10, regions) - 103.86) < 1e-4);
  const colAt12s = timeToCol(12, regions);
  const expectedAt12s = 103.86 + 2 * TILES_PER_SEC_NORMAL * DASH_SPEEDS.very_fast;
  assert.ok(Math.abs(colAt12s - expectedAt12s) < 1e-4);

  // beatToCol at 120 BPM -> beat 20 is t = 10s -> col = 103.86
  assert.ok(Math.abs(beatToCol(20, 120, regions) - 103.86) < 1e-4);

  // computeStageDurationSec across same regions up to 103.86 + 2 * rate(hyper) = 12s
  assert.ok(Math.abs(computeStageDurationSec(expectedAt12s, regions) - 12) < 1e-4);
});

test("pattern library meets Phase 4 count (68+) & modular width rules", () => {
  assert.ok(CUBE_PATTERNS.length >= 24, `expected >= 24 cube patterns, got ${CUBE_PATTERNS.length}`);
  assert.ok(SHIP_PATTERNS.length >= 10, `expected >= 10 ship patterns, got ${SHIP_PATTERNS.length}`);
  assert.ok(BALL_PATTERNS.length >= 10, `expected >= 10 ball patterns, got ${BALL_PATTERNS.length}`);
  assert.ok(UFO_PATTERNS.length >= 8, `expected >= 8 ufo patterns, got ${UFO_PATTERNS.length}`);
  assert.ok(WAVE_PATTERNS.length >= 8, `expected >= 8 wave patterns, got ${WAVE_PATTERNS.length}`);
  assert.ok(
    CUBE_ADVANCED_PATTERNS.length >= 8,
    `expected >= 8 advanced cube patterns, got ${CUBE_ADVANCED_PATTERNS.length}`
  );
  assert.ok(ALL_PATTERNS.length >= 60, `expected >= 60 total patterns, got ${ALL_PATTERNS.length}`);

  for (const pat of ALL_PATTERNS) {
    assert.ok(
      pat.widthCols >= 8 && pat.widthCols <= 24,
      `Pattern ${pat.id} width ${pat.widthCols} outside 8..24`
    );
  }
});

test("All 10 scripted stages (01-10) compile with 0 lint issues, 3 coins & target durations", () => {
  const durationBounds: Record<string, [number, number]> = {
    dawn: [90, 130],
    horizon: [90, 130],
    prism: [90, 130],
    inversion: [90, 130],
    neon_grid: [90, 130],
    velocity: [90, 130],
    deep_current: [90, 130],
    forge: [90, 130],
    apex: [90, 130],
    aura_core: [90, 130],
  };

  assert.equal(SCRIPTED_STAGE_ENTRIES.length, 10);
  for (const { script, stage } of SCRIPTED_STAGE_ENTRIES) {
    const issues = lintCompiledStage(stage, PATTERN_MAP, script);
    assert.equal(
      issues.length,
      0,
      `${stage.code} ${stage.name} lint issues: ${issues.map((i) => `${i.rule}:${i.message}`).join("; ")}`
    );
    const coins = stage.objects.filter((o) => o.type === "coin");
    assert.equal(coins.length, 3, `${stage.name} should have exactly 3 secret coins`);
    const dur = getCompiledDurationSec(stage);
    const [minSec, maxSec] = durationBounds[stage.id] ?? [90, 130];
    assert.ok(
      dur >= minSec && dur <= maxSec,
      `${stage.name} duration ${dur.toFixed(1)}s outside [${minSec}, ${maxSec}]`
    );
  }
});

test("lintCompiledStage detects forbidden overlaps and unsafe lead-ins", () => {
  const broken = compileStageScript(DAWN_SCRIPT, PATTERN_MAP);
  broken.objects = [
    ...broken.objects,
    { id: "bad-early", type: "spike", col: 5, row: 0 },
    { id: "bad-blk", type: "block", col: 20, row: 0, w: 2, h: 1 },
    { id: "bad-ov", type: "spike", col: 20.5, row: 0 },
  ];
  const issues = lintCompiledStage(broken, PATTERN_MAP);
  assert.ok(issues.some((i) => i.rule === "min-start-col"));
  assert.ok(issues.some((i) => i.rule === "no-overlap"));
});
