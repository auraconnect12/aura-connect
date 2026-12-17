import test from "node:test";
import assert from "node:assert/strict";
import {
  MAX_DASH_STAGE_SCORE,
  computeDashEndlessScore,
  computeDashStageScore,
  validatePlayScoreSubmission,
} from "../../../../../../lib/play-score-validation";

test("computeDashStageScore and computeDashEndlessScore match Master Plan Section 9.4 formulas", () => {
  // 3 coins * 500 + 3 stars * 1000 + (3000 - 1*20) = 1500 + 3000 + 2980 = 7480
  assert.equal(computeDashStageScore({ coinsCount: 3, stars: 3, attempts: 1 }), 7480);
  // 0 coins * 500 + 1 star * 1000 + max(0, 3000 - 200*20) = 1000
  assert.equal(computeDashStageScore({ coinsCount: 0, stars: 1, attempts: 200 }), 1000);
  assert.ok(computeDashStageScore({ coinsCount: 3, stars: 3, attempts: 1 }) <= MAX_DASH_STAGE_SCORE);

  // Endless: distance + coins * 50
  assert.equal(computeDashEndlessScore({ distanceTiles: 640, coinsCount: 2 }), 740);
});

test("validatePlayScoreSubmission accepts valid Dash Stage/Daily/Endless runs and sanitizes names", () => {
  const resStage = validatePlayScoreSubmission({
    game: "dash",
    mode: "stage",
    dateKey: "2026-12-17",
    playerName: "Zain <script>!",
    score: 6420,
    metricPrimary: "01 DAWN · 99.6s",
    metricSecondary: "3★ · 3/3 Coins · Att 4",
    durationSec: 100,
  });
  assert.equal(resStage.ok, true);
  if (resStage.ok) {
    assert.equal(resStage.data.game, "dash");
    assert.equal(resStage.data.mode, "stage");
    assert.equal(resStage.data.playerName, "Zain script");
    assert.equal(resStage.data.score, 6420);
  }

  const resEndless = validatePlayScoreSubmission({
    game: "dash",
    mode: "endless",
    dateKey: "2026-12-17",
    playerName: "ApexPlayer",
    score: 1200,
    durationSec: 65,
  });
  assert.equal(resEndless.ok, true);
});

test("validatePlayScoreSubmission rejects glitched/impossibly fast or inflated Dash runs", () => {
  // Too fast (< 12s) for full stage clear
  const tooFast = validatePlayScoreSubmission({
    game: "dash",
    mode: "stage",
    playerName: "SpeedHack",
    score: 7400,
    durationSec: 4,
  });
  assert.equal(tooFast.ok, false);

  // Inflated stage score (> 7500)
  const inflated = validatePlayScoreSubmission({
    game: "dash",
    mode: "daily",
    playerName: "Cheater",
    score: 99999,
    durationSec: 95,
  });
  assert.equal(inflated.ok, false);

  // Implausible endless distance > 19.25 tiles/s physical cap
  const speedGlitchEndless = validatePlayScoreSubmission({
    game: "dash",
    mode: "endless",
    playerName: "Glitcher",
    score: 15000,
    durationSec: 20,
  });
  assert.equal(speedGlitchEndless.ok, false);

  // Short name rejected
  const shortName = validatePlayScoreSubmission({
    game: "dash",
    mode: "stage",
    playerName: "A",
    score: 4000,
    durationSec: 98,
  });
  assert.equal(shortName.ok, false);
});
