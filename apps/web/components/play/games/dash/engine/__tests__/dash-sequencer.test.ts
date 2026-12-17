import test from "node:test";
import assert from "node:assert/strict";
import {
  DASH_SONGS,
  computeStepIndexAtOffset,
  getActiveStemsForSection,
  getDashSongSpec,
  inferSectionKindFromCue,
  inferSectionKindFromProgress,
  midiToHz,
  type DashSongId,
} from "../../../../engine/dash-sequencer";
import {
  DASH_SAVE_STORAGE_KEY,
  DEFAULT_DASH_SETTINGS,
  loadDashSave,
  type StorageLike,
} from "../../save/save-data";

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

const REQUIRED_TRACKS: { id: DashSongId; bpm: number; scale: string }[] = [
  { id: "dawn", bpm: 118, scale: "D major pentatonic" },
  { id: "horizon", bpm: 124, scale: "G Mixolydian" },
  { id: "prism", bpm: 128, scale: "C Lydian" },
  { id: "inversion", bpm: 132, scale: "A minor" },
  { id: "neon_grid", bpm: 136, scale: "F minor" },
  { id: "velocity", bpm: 140, scale: "E minor" },
  { id: "deep_current", bpm: 140, scale: "C Dorian" },
  { id: "forge", bpm: 146, scale: "D Phrygian" },
  { id: "apex", bpm: 152, scale: "A harmonic minor" },
  { id: "aura_core", bpm: 152, scale: "Key-modulating remix" },
  { id: "endless", bpm: 138, scale: "D minor arcade" },
];

test("DASH_SONGS defines all 10 stage tracks + endless with matching BPM, scale, and 32-step patterns", () => {
  for (const expected of REQUIRED_TRACKS) {
    const spec = DASH_SONGS[expected.id];
    assert.ok(spec, `Missing song spec for ${expected.id}`);
    assert.equal(spec.bpm, expected.bpm);
    assert.equal(spec.scaleName, expected.scale);
    assert.equal(spec.stepsPerBeat, 4);
    assert.equal(spec.bassPattern.length, 32);
    assert.equal(spec.arpPattern.length, 32);
    assert.equal(spec.leadPattern.length, 32);
    assert.equal(spec.kickPattern.length, 32);
    assert.equal(spec.snarePattern.length, 32);
    assert.equal(spec.hatPattern.length, 32);
    assert.equal(spec.padChords.length, 2);
  }
});

test("getDashSongSpec resolves hyphenated and unknown IDs safely", () => {
  assert.equal(getDashSongSpec("neon-grid").id, "neon_grid");
  assert.equal(getDashSongSpec("deep-current").id, "deep_current");
  assert.equal(getDashSongSpec("aura-core").id, "aura_core");
  assert.equal(getDashSongSpec("unknown-id").id, "dawn");
});

test("midiToHz maps standard A4=440Hz and octaves accurately", () => {
  assert.ok(Math.abs(midiToHz(69) - 440) < 1e-6);
  assert.ok(Math.abs(midiToHz(57) - 220) < 1e-6);
  assert.ok(Math.abs(midiToHz(81) - 880) < 1e-6);
});

test("computeStepIndexAtOffset calculates exact Practice respawn step and lookahead alignment", () => {
  // At 120 BPM, 1 beat = 0.5s, 1 16th-step = 0.125s -> 1.0s = step 8, zero delay
  const exact = computeStepIndexAtOffset(1.0, 120, 4);
  assert.ok(Math.abs(exact.stepDurationSec - 0.125) < 1e-6);
  assert.equal(exact.stepIndex, 8);
  assert.ok(Math.abs(exact.nextStepDelaySec) < 1e-6);

  // Mid-step (1.0625s = step 8.5) -> advances to step 9 with 0.0625s delay
  const mid = computeStepIndexAtOffset(1.0625, 120, 4);
  assert.equal(mid.stepIndex, 9);
  assert.ok(Math.abs(mid.nextStepDelaySec - 0.0625) < 1e-6);
});

test("inferSectionKindFromCue & inferSectionKindFromProgress classify all cue bands", () => {
  assert.equal(inferSectionKindFromCue("intro-pluck"), "intro");
  assert.equal(inferSectionKindFromCue("build-groove"), "build");
  assert.equal(inferSectionKindFromCue("ship-pinch"), "build");
  assert.equal(inferSectionKindFromCue("drop-orbs"), "drop");
  assert.equal(inferSectionKindFromCue("break-slow"), "break");
  assert.equal(inferSectionKindFromCue("ship-breather"), "break");
  assert.equal(inferSectionKindFromCue("climax-apex"), "climax");

  assert.equal(inferSectionKindFromProgress(5), "intro");
  assert.equal(inferSectionKindFromProgress(25), "build");
  assert.equal(inferSectionKindFromProgress(55), "drop");
  assert.equal(inferSectionKindFromProgress(74), "break");
  assert.equal(inferSectionKindFromProgress(92), "climax");
});

test("getActiveStemsForSection shapes intro vs drop vs break arrangements", () => {
  const intro = getActiveStemsForSection("intro");
  const drop = getActiveStemsForSection("drop");
  const brk = getActiveStemsForSection("break");
  const climax = getActiveStemsForSection("climax");

  assert.equal(intro.snare, 0);
  assert.equal(intro.lead, 0);
  assert.equal(brk.snare, 0);
  assert.ok(drop.lead > intro.lead);
  assert.ok(climax.energy >= drop.energy);
});

test("save-data defaults and normalizes masterVolume safely for upgrades", () => {
  assert.equal(DEFAULT_DASH_SETTINGS.masterVolume, 1.0);
  const legacyStore = new MemoryStorage({
    [DASH_SAVE_STORAGE_KEY]: JSON.stringify({
      version: 2,
      stages: {},
      settings: { music: 0.5, sfx: 0.6 },
    }),
  });
  const loaded = loadDashSave(legacyStore);
  assert.equal(loaded.settings.masterVolume, 1.0);
  assert.equal(loaded.settings.music, 0.5);

  const clampedStore = new MemoryStorage({
    [DASH_SAVE_STORAGE_KEY]: JSON.stringify({
      version: 2,
      stages: {},
      settings: { masterVolume: 2.5, music: -1 },
    }),
  });
  const clamped = loadDashSave(clampedStore);
  assert.equal(clamped.settings.masterVolume, 1.0);
  assert.equal(clamped.settings.music, 0);
});
