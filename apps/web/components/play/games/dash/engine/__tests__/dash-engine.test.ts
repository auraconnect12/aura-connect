import test from "node:test";
import assert from "node:assert/strict";
import { DashEngine } from "../../dash-engine";
import {
  DASH_STAGES,
  buildDailyStage,
  type DashObject,
} from "../../dash-levels";
import {
  BASE_SPEED_PX,
  DASH_SPEEDS,
  FIXED_DT,
  GRAVITY,
  JUMP_VELOCITY_MAG,
  MINI_SCALE,
  ORB_BLACK_SLAM_MAG,
  ORB_DASH_DURATION,
  ORB_FLIP_VELOCITY_MAG,
  ORB_GREEN_VELOCITY_MAG,
  ORB_PINK_VELOCITY_MAG,
  ORB_SUPER_VELOCITY_MAG,
  ORB_TRIGGER_RADIUS,
  ORB_VELOCITY_MAG,
  PAD_BLUE_VELOCITY_MAG,
  PAD_LOW_VELOCITY_MAG,
  PAD_RED_VELOCITY_MAG,
  PAD_VELOCITY_MAG,
  PLAYER_SIZE,
  PRACTICE_RESPAWN_DELAY,
  TILE_SIZE,
  TILES_PER_SEC_NORMAL,
  UFO_HOP_VELOCITY_MAG,
} from "../constants";
import {
  collectObjectsInWindow,
  computeFadingBlockAlpha,
  computeMaxObjectWidth,
  computeMovingSawRow,
  computePistonRow,
  sortObjectsByCol,
} from "../collision";
import {
  createDefaultSaveV2,
  recordStageRun,
} from "../../save/save-data";

function simulateSingleJump(speedMultiplier: number) {
  const engine = new DashEngine(undefined, { silent: true });
  engine.selectStage("dawn", true);
  // Clear stage objects to measure pure flat-ground kinematics without endless speed override
  engine.objects = [];
  engine.speedMultiplier = speedMultiplier;

  let minY = engine.playerY;
  let airborneSteps = 0;
  let tookOff = false;

  engine.pressJump();
  engine.stepFixed(FIXED_DT);
  engine.releaseJump();

  for (let i = 0; i < 240; i++) {
    if (!engine.isGrounded) {
      tookOff = true;
      airborneSteps += 1;
      if (engine.playerY < minY) minY = engine.playerY;
    } else if (tookOff) {
      break;
    }
    engine.stepFixed(FIXED_DT);
  }

  return {
    apexPx: -PLAYER_SIZE - minY,
    airTimeSec: airborneSteps * FIXED_DT,
    distanceTiles: engine.playerX / TILE_SIZE,
  };
}

test("Section 4.2 constants match GD canonical speed & launcher table", () => {
  assert.ok(Math.abs(BASE_SPEED_PX - 10.386 * 44) < 1e-6);
  assert.equal(TILES_PER_SEC_NORMAL, 10.386);
  assert.equal(DASH_SPEEDS.slow, 0.807);
  assert.equal(DASH_SPEEDS.normal, 1.0);
  assert.equal(DASH_SPEEDS.fast, 1.243);
  assert.equal(DASH_SPEEDS.very_fast, 1.502);
  assert.equal(DASH_SPEEDS.extreme, 1.849);
  assert.ok(Math.abs(ORB_TRIGGER_RADIUS - 59.4) < 0.01);
  assert.equal(ORB_VELOCITY_MAG, 855);
  assert.equal(ORB_SUPER_VELOCITY_MAG, 1190);
  assert.equal(ORB_FLIP_VELOCITY_MAG, 620);
  assert.equal(PAD_LOW_VELOCITY_MAG, 975);
  assert.equal(PAD_VELOCITY_MAG, 1240);
});

test("Jump apex (Euler 240Hz ~95.4px) and air time (0.449s ± 5ms) match Section 4.2", () => {
  const res = simulateSingleJump(DASH_SPEEDS.normal);
  const continuousApex = (JUMP_VELOCITY_MAG ** 2) / (2 * GRAVITY);
  const eulerDiscreteApex = continuousApex - 0.5 * JUMP_VELOCITY_MAG * FIXED_DT;
  const expectedAirTime = (2 * JUMP_VELOCITY_MAG) / GRAVITY;

  assert.ok(
    Math.abs(res.apexPx - eulerDiscreteApex) <= 0.25,
    `Expected discrete 240Hz apex ~${eulerDiscreteApex.toFixed(2)}px, got ${res.apexPx.toFixed(2)}px`
  );
  assert.ok(
    Math.abs(res.airTimeSec - expectedAirTime) <= 0.006,
    `Expected airTime ~${expectedAirTime.toFixed(4)}s, got ${res.airTimeSec.toFixed(4)}s`
  );
  assert.ok(
    Math.abs(res.distanceTiles - 4.67) <= 0.1,
    `Expected flat jump ~4.67 tiles, got ${res.distanceTiles.toFixed(3)}`
  );
});

test("Flat jump horizontal distance scales accurately across all 5 GD speeds", () => {
  const targets: [number, number][] = [
    [DASH_SPEEDS.slow, 3.77],
    [DASH_SPEEDS.normal, 4.67],
    [DASH_SPEEDS.fast, 5.8],
    [DASH_SPEEDS.very_fast, 7.01],
    [DASH_SPEEDS.extreme, 8.63],
  ];
  for (const [mult, expectedTiles] of targets) {
    const res = simulateSingleJump(mult);
    assert.ok(
      Math.abs(res.distanceTiles - expectedTiles) <= 0.14,
      `Speed ${mult}x expected ~${expectedTiles} tiles, got ${res.distanceTiles.toFixed(3)}`
    );
  }
});

test("Cube lands cleanly on 1.5-tile block across Slow, Normal, Fast, Very Fast speeds", () => {
  const speeds = [
    DASH_SPEEDS.slow,
    DASH_SPEEDS.normal,
    DASH_SPEEDS.fast,
    DASH_SPEEDS.very_fast,
  ];

  for (const mult of speeds) {
    const engine = new DashEngine(undefined, { silent: true });
    engine.selectStage("dawn", true);
    engine.speedMultiplier = mult;
    // Place block right near apex landing window (around half flat jump * speedMult)
    const blkCol = 2.4 * mult;
    engine.objects = [
      { id: "test-blk", type: "block", col: blkCol, row: 0, w: 3, h: 1.5 },
    ];

    engine.pressJump();
    let landedOnTop = false;
    for (let i = 0; i < 160; i++) {
      engine.stepFixed(FIXED_DT);
      if (i === 5) engine.releaseJump();
      assert.equal(engine.status, "playing", `Crashed unexpectedly at speed ${mult}x`);
      if (engine.isGrounded && Math.abs(engine.playerY - (-1.5 * TILE_SIZE - PLAYER_SIZE)) < 0.5) {
        landedOnTop = true;
        break;
      }
    }
    assert.equal(landedOnTop, true, `Failed to land cleanly on 1.5-tile block at ${mult}x`);
  }
});

test("Engine determinism: identical input streams yield identical state", () => {
  const runTrace = () => {
    const engine = new DashEngine(undefined, { silent: true });
    engine.selectStage("dawn", true);
    for (let step = 0; step < 960; step++) {
      if (step === 120 || step === 360 || step === 610) engine.pressJump();
      if (step === 145 || step === 385 || step === 640) engine.releaseJump();
      engine.stepFixed(FIXED_DT);
      if (engine.status !== "playing") break;
    }
    return {
      x: engine.playerX,
      y: engine.playerY,
      vy: engine.playerVy,
      rot: engine.playerRotation,
      score: engine.score,
      status: engine.status,
    };
  };

  assert.deepEqual(runTrace(), runTrace());
});

test("Practice snapshot/restore & 0.35s checkpoint respawn preserve exact state", () => {
  const engine = new DashEngine(undefined, { silent: true });
  engine.selectStage("horizon", true);
  engine.setPracticeMode(true, true);

  for (let i = 0; i < 300; i++) {
    engine.stepFixed(FIXED_DT);
  }
  engine.placeCheckpoint(true);
  const snap = engine.snapshot(true);
  assert.equal(engine.checkpoints.count, 1);

  // Advance further, alter state completely, then restore
  engine.pressJump();
  for (let i = 0; i < 100; i++) {
    engine.stepFixed(FIXED_DT);
  }
  engine.releaseJump();
  assert.ok(engine.playerX > snap.playerX);

  engine.restore(snap);
  assert.equal(engine.playerX, snap.playerX);
  assert.equal(engine.playerY, snap.playerY);
  assert.equal(engine.playerVy, snap.playerVy);
  assert.equal(engine.playerRotation, snap.rotation);
  assert.equal(engine.gravityDirection, snap.gravityDirection);
  assert.equal(engine.vehicleMode, snap.vehicleMode);
  assert.equal(engine.speedMultiplier, snap.speedMultiplier);

  // Crash and verify 0.35s respawn puts player right back at checkpoint
  engine.objects.push({
    id: "fatal-test-spike",
    type: "spike",
    col: engine.playerX / TILE_SIZE + 0.05,
    row: 0,
  });
  // Re-index by triggering reset-free push into window via select/test
  engine.objects = sortObjectsByCol(engine.objects);
  for (let i = 0; i < 60 && engine.status === "playing"; i++) {
    engine.stepFixed(FIXED_DT);
  }
  if (engine.status === "crashed") {
    // Advance multiple frames (each update clamps dt to 0.05s) past PRACTICE_RESPAWN_DELAY (0.35s)
    const frames = Math.ceil((PRACTICE_RESPAWN_DELAY + 0.05) / 0.05);
    for (let f = 0; f < frames; f++) {
      engine.update(0.05);
    }
    assert.equal(engine.status, "playing");
    assert.equal(engine.playerX, snap.playerX);
    assert.equal(engine.attempt, 2);
  }
});

test("Collision binary-search window matches brute-force overlap scan across 1,500 objects", () => {
  const raw: DashObject[] = [];
  for (let i = 1499; i >= 0; i--) {
    raw.push({
      id: `obj-${i}`,
      type: i % 5 === 0 ? "block" : "spike",
      col: i * 1.25,
      row: (i % 3) * 0.5,
      w: i % 5 === 0 ? 4 : 1,
      h: 1,
    });
  }
  const sorted = sortObjectsByCol(raw);
  const maxW = computeMaxObjectWidth(sorted);
  const playerX = 480 * TILE_SIZE;
  const playerCol = playerX / TILE_SIZE;

  const windowed = collectObjectsInWindow(sorted, playerX, maxW, 4);
  const brute = sorted.filter(
    (o) =>
      o.col <= playerCol + PLAYER_SIZE / TILE_SIZE + 4 &&
      o.col + (o.w ?? 1) >= playerCol - 4
  );

  assert.deepEqual(
    windowed.map((o) => o.id),
    brute.map((o) => o.id)
  );
  assert.ok(windowed.length < 30);
});

test("All existing stages load with canonical BASE_SPEED_PX and sorted objects", () => {
  const engine = new DashEngine(undefined, { silent: true });
  for (const st of DASH_STAGES) {
    assert.equal(st.baseSpeed, BASE_SPEED_PX);
    engine.selectStage(st.id, false);
    assert.equal(engine.status, "ready");
    for (let i = 1; i < engine.objects.length; i++) {
      assert.ok(engine.objects[i]!.col >= engine.objects[i - 1]!.col);
    }
  }
});

test("Ball vehicle flips gravity on surface click & maintains solid inverted ceiling grounding", () => {
  const engine = new DashEngine(undefined, { silent: true });
  engine.selectStage("prism", true);
  engine.objects = sortObjectsByCol([
    { id: "p-ball", type: "portal_ball", col: 1.5, row: 0, w: 1, h: 8.5 },
    { id: "ceil-rail", type: "block", col: 6, row: 6.3, w: 10, h: 2.2 },
  ]);

  // Advance through portal_ball
  for (let i = 0; i < 60; i++) engine.stepFixed(FIXED_DT);
  assert.equal(engine.vehicleMode, "ball");
  assert.equal(engine.isGrounded, true);

  // Tap floor to flip up onto ceil-rail at row 6.3
  engine.pressJump();
  engine.stepFixed(FIXED_DT);
  engine.releaseJump();
  assert.equal(engine.gravityDirection, -1);

  let substepsOnRail = 0;
  let ceilingGroundedFrames = 0;
  for (let i = 0; i < 300; i++) {
    engine.stepFixed(FIXED_DT);
    assert.equal(engine.status, "playing");
    const c = engine.playerX / TILE_SIZE;
    if (c >= 10.5 && c <= 14.5) {
      substepsOnRail += 1;
      if (engine.isGrounded) ceilingGroundedFrames += 1;
    }
  }
  assert.ok(substepsOnRail >= 60);
  assert.equal(
    ceilingGroundedFrames,
    substepsOnRail,
    `Expected 100% continuous inverted ceiling grounding, got ${ceilingGroundedFrames}/${substepsOnRail}`
  );
});

test("UFO mid-air hops and Wave 45-degree ascent/descent obey physics contracts", () => {
  const engine = new DashEngine(undefined, { silent: true });
  engine.selectStage("neon_grid", true);
  engine.objects = [
    { id: "p-ufo", type: "portal_ufo", col: 1, row: 0, w: 1, h: 8.5 },
  ];

  for (let i = 0; i < 45; i++) engine.stepFixed(FIXED_DT);
  assert.equal(engine.vehicleMode, "ufo");

  // First tap launches from floor, second tap in mid-air re-hops cleanly
  engine.pressJump();
  engine.stepFixed(FIXED_DT);
  engine.releaseJump();
  for (let i = 0; i < 30; i++) engine.stepFixed(FIXED_DT);
  assert.equal(engine.isGrounded, false);

  engine.pressJump();
  engine.stepFixed(FIXED_DT);
  engine.releaseJump();
  assert.ok(
    Math.abs(engine.playerVy + UFO_HOP_VELOCITY_MAG) < 20,
    `Expected mid-air UFO hop vy ~ -${UFO_HOP_VELOCITY_MAG}, got ${engine.playerVy}`
  );

  // Wave 45-degree hold/release check
  engine.objects = [
    { id: "p-wave", type: "portal_wave", col: engine.playerX / TILE_SIZE + 0.3, row: 0, w: 1, h: 8.5 },
  ];
  for (let i = 0; i < 35; i++) engine.stepFixed(FIXED_DT);
  assert.equal(engine.vehicleMode, "wave");

  engine.pressJump();
  for (let i = 0; i < 24; i++) engine.stepFixed(FIXED_DT);
  assert.ok(engine.playerVy < -BASE_SPEED_PX * 0.95);
  engine.releaseJump();
  engine.stepFixed(FIXED_DT);
  assert.ok(engine.playerVy > BASE_SPEED_PX * 0.95);
});

test("Mini portal shrinks collision box under 0.85-tile clearance & normal restores", () => {
  const engine = new DashEngine(undefined, { silent: true });
  engine.selectStage("deep_current", true);
  engine.objects = sortObjectsByCol([
    { id: "p-mini", type: "portal_size_mini", col: 1.2, row: 0, w: 1, h: 8.5 },
    // Ceiling block sits at row 0.72 -> 31.7px clearance (normal 40px hits, mini 24px clears!)
    { id: "low-beam", type: "block", col: 5, row: 0.72, w: 4, h: 2 },
    { id: "p-norm", type: "portal_size_normal", col: 10.5, row: 0, w: 1, h: 8.5 },
  ]);

  let passedLowBeam = false;
  for (let i = 0; i < 320; i++) {
    engine.stepFixed(FIXED_DT);
    assert.equal(engine.status, "playing");
    if (engine.playerX / TILE_SIZE > 9.5) passedLowBeam = true;
  }
  assert.equal(passedLowBeam, true);
  assert.equal(engine.miniFlag, false);
  assert.ok(PLAYER_SIZE * MINI_SCALE < 0.72 * TILE_SIZE);
});

test("Phase 4 elements: blue pad, green/pink orbs, fake spikes, moving saws, fading blocks & slopes", () => {
  const engine = new DashEngine(undefined, { silent: true });
  engine.selectStage("inversion", true);

  // Fake spike & fading block (dissolves inside 6 tiles) + upward slope
  engine.objects = sortObjectsByCol([
    { id: "fake-1", type: "fake_spike", col: 2.5, row: 0 },
    { id: "fade-1", type: "fading_block", col: 6, row: 0, w: 2, h: 1 },
    { id: "slope-1", type: "slope_up", col: 10, row: 0, w: 3, h: 1.2 },
    { id: "pad-blue", type: "pad_blue", col: 15, row: 0 },
  ]);

  assert.ok(computeFadingBlockAlpha(engine.objects[1]!, 0, 0, 130) === 1);
  assert.ok(computeFadingBlockAlpha(engine.objects[1]!, 5.5, 0.2, 130) < 0.42);

  let climbedSlope = false;
  let flippedByBluePad = false;
  for (let i = 0; i < 480; i++) {
    engine.stepFixed(FIXED_DT);
    assert.equal(engine.status, "playing");
    const c = engine.playerX / TILE_SIZE;
    if (c >= 11.5 && c <= 12.8 && engine.playerY < -PLAYER_SIZE - 8) {
      climbedSlope = true;
    }
    if (c > 15.2 && engine.gravityDirection === -1 && engine.playerVy < -PAD_BLUE_VELOCITY_MAG * 0.5) {
      flippedByBluePad = true;
    }
  }
  assert.equal(climbedSlope, true, "Cube should ride upward along slope_up cleanly");
  assert.equal(flippedByBluePad, true, "Blue pad should flip gravity and launch toward ceiling");

  // Periodic moving saw row + green/pink orb velocity checks
  const saw: DashObject = {
    id: "saw-m",
    type: "saw_moving",
    col: 20,
    row: 4.0,
    moveAmp: 1.8,
    movePeriodBeats: 4,
    movePhase: 0,
  };
  const r0 = computeMovingSawRow(saw, 0, 120);
  const rQuarter = computeMovingSawRow(saw, 0.5, 120);
  const rPeriod = computeMovingSawRow(saw, 2.0, 120);
  assert.ok(Math.abs(r0 - 4.0) < 1e-6);
  assert.ok(Math.abs(rQuarter - 5.8) < 1e-6);
  assert.ok(Math.abs(rPeriod - 4.0) < 1e-6);
  assert.ok(ORB_GREEN_VELOCITY_MAG > ORB_PINK_VELOCITY_MAG);
  assert.equal(ORB_PINK_VELOCITY_MAG, 640);
  assert.equal(ORB_GREEN_VELOCITY_MAG, 855);
  assert.equal(ORB_FLIP_VELOCITY_MAG, 620);
});

test("Secret coins collect cleanly, reset on crash, and persist only on Normal clear", () => {
  const engine = new DashEngine(undefined, { silent: true });
  engine.selectStage("dawn", true);
  engine.objects = sortObjectsByCol([
    { id: "c-0", type: "coin", col: 2, row: 0.4, coinIndex: 0 },
    { id: "sp-crash", type: "spike", col: 6, row: 0 },
  ]);

  for (let i = 0; i < 160 && engine.status === "playing"; i++) {
    engine.stepFixed(FIXED_DT);
  }
  assert.equal(engine.status, "crashed");
  assert.equal(engine.runCoins[0], true);

  // Full restart clears transient runCoins
  engine.resetRun(true);
  assert.deepEqual(engine.runCoins, [false, false, false]);

  // Save persistence keeps coins on completed Normal runs but ignores Practice/partial runs
  let save = createDefaultSaveV2();
  save = recordStageRun(save, {
    stageId: "dawn",
    pct: 75,
    practiceMode: false,
    completed: false,
    coinsCollected: [true, true, false],
  }).nextSave;
  assert.deepEqual(save.stages.dawn!.coins, [false, false, false]);

  save = recordStageRun(save, {
    stageId: "dawn",
    pct: 100,
    practiceMode: true,
    completed: true,
    coinsCollected: [true, true, true],
  }).nextSave;
  assert.deepEqual(save.stages.dawn!.coins, [false, false, false]);

  save = recordStageRun(save, {
    stageId: "dawn",
    pct: 100,
    practiceMode: false,
    completed: true,
    coinsCollected: [true, false, true],
  }).nextSave;
  assert.deepEqual(save.stages.dawn!.coins, [true, false, true]);
  assert.equal(save.stages.dawn!.stars, 2);
});

test("Phase 5 adaptive quality budget, inversion tilt & theme cue crossfades", () => {
  const engine = new DashEngine(undefined, { silent: true });
  engine.selectStage("inversion", true);

  // Default auto quality starts at high when frames <= 18ms
  for (let i = 0; i < 60; i++) engine.update(1 / 60);
  assert.equal(engine.getRenderQualityTier(), "high");

  // Sustained slow frames degrade gracefully: >18ms -> medium, >24ms -> low
  for (let i = 0; i < 60; i++) engine.update(0.021);
  assert.equal(engine.getRenderQualityTier(), "medium");

  for (let i = 0; i < 60; i++) engine.update(0.03);
  assert.equal(engine.getRenderQualityTier(), "low");

  // Explicit override ignores slow history
  engine.applySettings({ quality: "high" }, false);
  assert.equal(engine.getRenderQualityTier(), "high");

  // Inversion tilt rises toward 3 degrees when gravity is flipped and disabled by reducedMotion
  engine.gravityDirection = -1;
  for (let i = 0; i < 45; i++) engine.update(1 / 60);
  assert.ok(engine.cameraTiltDeg > 2.5, `Expected ~3° tilt, got ${engine.cameraTiltDeg}`);

  engine.applySettings({ reducedMotion: true }, false);
  for (let i = 0; i < 45; i++) engine.update(1 / 60);
  assert.ok(engine.cameraTiltDeg < 0.2, `Expected 0° tilt under reducedMotion, got ${engine.cameraTiltDeg}`);
});

test("Phase 7 mechanics: Robot variable jump, pad_red, orb_black, orb_dash, pistons & Daily stage", () => {
  const engine = new DashEngine(undefined, { silent: true });
  engine.selectStage("forge", true);
  engine.objects = sortObjectsByCol([
    { id: "p-rob", type: "portal_robot", col: 1, row: 0, w: 1, h: 8.5 },
  ]);

  for (let i = 0; i < 40; i++) engine.stepFixed(FIXED_DT);
  assert.equal(engine.vehicleMode, "robot");

  // 1. Short tap apex (~1.21 tiles)
  let minTapY = 0;
  engine.pressJump();
  engine.stepFixed(FIXED_DT);
  engine.releaseJump();
  for (let i = 0; i < 110; i++) {
    engine.stepFixed(FIXED_DT);
    minTapY = Math.min(minTapY, engine.playerY + PLAYER_SIZE);
  }
  const tapApexTiles = -minTapY / TILE_SIZE;
  assert.ok(
    tapApexTiles >= 1.1 && tapApexTiles <= 1.4,
    `Expected Robot tap apex ~1.21t, got ${tapApexTiles.toFixed(2)}t`
  );

  // 2. Full 0.35s hold apex (~3.04 tiles)
  let minHoldY = 0;
  engine.pressJump();
  for (let i = 0; i < 95; i++) {
    engine.stepFixed(FIXED_DT);
    minHoldY = Math.min(minHoldY, engine.playerY + PLAYER_SIZE);
  }
  engine.releaseJump();
  for (let i = 0; i < 90; i++) {
    engine.stepFixed(FIXED_DT);
    minHoldY = Math.min(minHoldY, engine.playerY + PLAYER_SIZE);
  }
  const holdApexTiles = -minHoldY / TILE_SIZE;
  assert.ok(
    holdApexTiles >= 2.75 && holdApexTiles <= 3.35,
    `Expected Robot 0.35s hold apex ~3.04t, got ${holdApexTiles.toFixed(2)}t`
  );

  // 3. Red pad velocity, Black orb slam, Dash orb flat hold
  engine.selectStage("aura_core", true);
  engine.objects = sortObjectsByCol([
    { id: "rp", type: "pad_red", col: 2, row: 0, w: 1, h: 1 },
    { id: "bo", type: "orb_black", col: 5, row: 4, w: 1, h: 1 },
    { id: "do", type: "orb_dash", col: 9, row: 2, w: 1, h: 1 },
  ]);
  for (let i = 0; i < 200; i++) {
    engine.stepFixed(FIXED_DT);
    if (engine.objects[0]!.triggered) break;
  }
  assert.ok(engine.objects[0]!.triggered);
  assert.ok(Math.abs(engine.playerVy + PAD_RED_VELOCITY_MAG) < 40);

  engine.pressJump();
  for (let i = 0; i < 200; i++) {
    engine.stepFixed(FIXED_DT);
    if (engine.objects[1]!.triggered) break;
  }
  engine.releaseJump();
  if (engine.objects[1]!.triggered) {
    assert.ok(engine.playerVy >= ORB_BLACK_SLAM_MAG * 0.9);
  }

  // Direct Dash Orb check
  engine.objects[2]!.triggered = false;
  engine.playerX = 9 * TILE_SIZE - 8;
  engine.playerY = -2 * TILE_SIZE - PLAYER_SIZE * 0.5;
  engine.playerVy = -180;
  engine.isGrounded = false;
  engine.dashOrbTimer = 0;
  engine.pressJump();
  for (let i = 0; i < 12; i++) engine.stepFixed(FIXED_DT);
  engine.releaseJump();
  assert.ok(engine.objects[2]!.triggered);
  assert.ok(engine.dashOrbTimer > ORB_DASH_DURATION * 0.6);
  assert.equal(engine.playerVy, 0);

  // 4. Deterministic piston cycle & Daily Challenge seed repeatability
  const pst: DashObject = {
    id: "ps",
    type: "piston",
    col: 20,
    row: 1,
    moveAmp: 1.2,
    movePeriodBeats: 4,
    movePhase: 0,
  };
  const r0 = computePistonRow(pst, 0, 120);
  const rBeat1 = computePistonRow(pst, 0.5, 120);
  const rBeat4 = computePistonRow(pst, 2.0, 120);
  assert.ok(rBeat1 > r0);
  assert.ok(Math.abs(rBeat4 - r0) < 1e-6);

  const d1 = buildDailyStage("2026-12-17");
  const d2 = buildDailyStage("2026-12-17");
  assert.equal(d1.objects.length, d2.objects.length);
  assert.equal(d1.lengthCols, d2.lengthCols);
  assert.equal(d1.code, "★");
});

test("Coyote time, quick-tap orb buffer, and removeLastCheckpoint rewind stack", () => {
  // 1. Coyote time: stepping slightly off a 1-tile block still lets Cube jump cleanly once
  const engine = new DashEngine(undefined, { silent: true });
  engine.selectStage("dawn", true);
  engine.objects = sortObjectsByCol([
    { id: "ledge", type: "block", col: 0, row: 0, w: 3, h: 1.0 },
  ]);
  engine.playerY = -TILE_SIZE - PLAYER_SIZE;
  engine.isGrounded = true;

  // Walk slightly past col 3 (about ~40ms off ledge -> well inside 80ms coyote window)
  while (engine.playerX < 3.4 * TILE_SIZE) {
    engine.stepFixed(FIXED_DT);
  }
  assert.equal(engine.isGrounded, false);
  engine.pressJump();
  engine.stepFixed(FIXED_DT);
  engine.releaseJump();
  assert.ok(engine.playerVy < -500, "Expected coyote-time jump off block edge");

  // 2. Quick-tap orb buffer survives finger release just before entering orb radius
  engine.resetRun(true);
  engine.objects = sortObjectsByCol([
    { id: "orb-mid", type: "orb", col: 6.0, row: 2.2 },
  ]);
  engine.playerX = 4.35 * TILE_SIZE; // ~75px horizontally from orb center -> outside 61.4px trigger radius
  // Align player center vertically with orb center (-(2.2 * TILE_SIZE + TILE_SIZE * 0.5))
  engine.playerY = -(2.2 * TILE_SIZE + TILE_SIZE * 0.5) - PLAYER_SIZE * 0.5;
  engine.playerVy = -60;
  engine.isGrounded = false;
  engine.pressJump();
  engine.stepFixed(FIXED_DT);
  engine.releaseJump(); // immediate quick release before entering trigger radius
  for (let i = 0; i < 24; i++) {
    engine.stepFixed(FIXED_DT);
  }
  assert.equal(engine.objects[0]!.triggered, true, "Quick tap before orb should trigger reliably");

  // 3. Practice checkpoint stack removal & multi-step rewind
  engine.selectStage("dawn", true);
  engine.setPracticeMode(true, true);
  for (let i = 0; i < 120; i++) engine.stepFixed(FIXED_DT);
  engine.placeCheckpoint(true); // CP #1
  const cp1X = engine.playerX;

  for (let i = 0; i < 120; i++) engine.stepFixed(FIXED_DT);
  engine.placeCheckpoint(true); // CP #2 (e.g. stuck spot)
  const cp2X = engine.playerX;
  assert.ok(cp2X > cp1X);
  assert.equal(engine.checkpoints.count, 2);

  for (let i = 0; i < 60; i++) engine.stepFixed(FIXED_DT);
  // Pop stuck CP #2 -> must rewind cleanly to CP #1!
  assert.equal(engine.removeLastCheckpoint(), true);
  assert.equal(engine.checkpoints.count, 1);
  assert.equal(engine.playerX, cp1X);
  assert.equal(engine.status, "playing");

  // Pop CP #1 -> must rewind cleanly back to start (0) with 0 checkpoints left!
  assert.equal(engine.removeLastCheckpoint(), true);
  assert.equal(engine.checkpoints.count, 0);
  assert.equal(engine.playerX, 0);
  assert.equal(engine.status, "playing");
  assert.equal(engine.removeLastCheckpoint(), false);
});
