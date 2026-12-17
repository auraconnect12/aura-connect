import test from "node:test";
import assert from "node:assert/strict";
import {
  DASH_SAVE_STORAGE_KEY,
  computeStageStars,
  computeTotalStars,
  computeUnlocks,
  createDefaultSaveV2,
  isStageUnlocked,
  loadDashSave,
  recordStageRun,
  type StorageLike,
} from "../save-data";

class MemoryStorage implements StorageLike {
  private map = new Map<string, string>();
  constructor(initial?: Record<string, string>) {
    if (initial) {
      for (const [k, v] of Object.entries(initial)) {
        this.map.set(k, v);
      }
    }
  }
  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }
}

test("Save v2 migrates legacy aura_dash_best_* & aura_dash_practice_best_* keys cleanly", () => {
  const storage = new MemoryStorage({
    aura_dash_best_dawn: "100",
    aura_dash_practice_best_horizon: "64",
    aura_dash_best_endless: "312",
  });

  const save = loadDashSave(storage);
  assert.equal(save.version, 2);
  assert.equal(save.stages.dawn?.bestPct, 100);
  assert.equal(save.stages.dawn?.completed, true);
  assert.equal(save.stages.dawn?.stars, 1);
  assert.equal(save.stages.horizon?.practiceBestPct, 64);
  assert.equal(save.endlessBest, 312);
  assert.ok(storage.getItem(DASH_SAVE_STORAGE_KEY), "migrated v2 JSON written back");
});

test("Save v2 recovers safely from malformed JSON without throwing", () => {
  const storage = new MemoryStorage({
    [DASH_SAVE_STORAGE_KEY]: "{broken-json",
  });
  const save = loadDashSave(storage);
  assert.equal(save.version, 2);
  assert.equal(save.stages.dawn?.bestPct, 0);
  assert.equal(save.settings.viewScale, 1.0);
});

test("computeStageStars & computeUnlocks obey Section 9.3 milestones", () => {
  assert.equal(computeStageStars(false, [true, true, true]), 0);
  assert.equal(computeStageStars(true, [false, false, false]), 1);
  assert.equal(computeStageStars(true, [true, false, false]), 1);
  assert.equal(computeStageStars(true, [true, true, false]), 2);
  assert.equal(computeStageStars(true, [true, true, true]), 3);

  const u0 = computeUnlocks(4, false);
  assert.deepEqual(u0.trails, ["trail_cyan"]);
  assert.deepEqual(u0.skins, ["aura_classic"]);

  const u5 = computeUnlocks(5, false);
  assert.ok(u5.trails.includes("trail_prism"));

  const u15 = computeUnlocks(15, false);
  assert.ok(u15.skins.includes("skin_eclipse"));

  const u30 = computeUnlocks(30, true);
  assert.ok(u30.skins.includes("skin_aura_prime"));
  assert.ok(u30.skins.includes("skin_core_ascendant"));
});

test("recordStageRun updates stars, best times, unlocks, and caps death histogram to 200", () => {
  let save = createDefaultSaveV2();

  // First practice run only touches practiceBestPct
  const prac = recordStageRun(save, {
    stageId: "dawn",
    pct: 72,
    practiceMode: true,
    crashCol: 420.5,
    jumpsDelta: 12,
    playSecDelta: 40,
  });
  save = prac.nextSave;
  assert.equal(save.stages.dawn?.practiceBestPct, 72);
  assert.equal(save.stages.dawn?.bestPct, 0);
  assert.equal(save.totals.attempts, 1);
  assert.equal(save.totals.jumps, 12);

  // Normal clear with all 3 coins yields 3 stars + NEW BEST
  const clear = recordStageRun(save, {
    stageId: "dawn",
    pct: 100,
    practiceMode: false,
    completed: true,
    elapsedSeconds: 99,
    attemptsInSession: 3,
    coinsCollected: [true, true, true],
  });
  save = clear.nextSave;
  assert.equal(clear.isNewBest, true);
  assert.equal(clear.newlyUnlockedStar, true);
  assert.equal(save.stages.dawn?.stars, 3);
  assert.equal(save.stages.dawn?.bestTimeSec, 99);
  assert.equal(save.stages.dawn?.fewestAttempts, 3);
  assert.equal(computeTotalStars(save), 3);

  // Lock checks: World II 3-star gate unlocks now, sandbox override always unlocks
  assert.equal(isStageUnlocked(save, 3), true);
  assert.equal(isStageUnlocked(save, 5), false);
  save.settings.sandboxUnlocked = true;
  assert.equal(isStageUnlocked(save, 5), true);

  // Death histogram cap <= 200
  for (let i = 0; i < 235; i++) {
    save = recordStageRun(save, {
      stageId: "horizon",
      pct: 12,
      practiceMode: false,
      crashCol: 50 + i,
    }).nextSave;
  }
  assert.equal(save.deaths.horizon?.length, 200);
});
