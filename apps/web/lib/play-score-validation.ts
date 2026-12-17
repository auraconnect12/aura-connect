/**
 * Shared score calculation and anti-glitch plausibility checks for Aura Lounge (`/api/play/scores`).
 * Note: Intentionally client-trusted leaderboard with lightweight server sanity bounds (Master Plan Section 9.4).
 */

export type PlayLeaderboardGame = "dash" | "cadence" | "relay";
export type PlayLeaderboardMode = "daily" | "endless" | "stage";

export const VALID_PLAY_GAMES = new Set<string>(["dash", "cadence", "relay"]);
export const VALID_PLAY_MODES = new Set<string>(["daily", "endless", "stage"]);

/** Maximum horizontal speed in Aura Dash at Extreme (1.849x * 10.386 tiles/s ≈ 19.2 tiles/s). */
export const MAX_DASH_TILES_PER_SEC = 19.25;
export const MAX_DASH_STAGE_SCORE = 7500;

export function computeDashStageScore(params: {
  coinsCount: number;
  stars: number;
  attempts: number;
}): number {
  const coins = Math.max(0, Math.min(3, Math.floor(params.coinsCount)));
  const stars = Math.max(0, Math.min(3, Math.floor(params.stars)));
  const attempts = Math.max(1, Math.floor(params.attempts));
  return coins * 500 + stars * 1000 + Math.max(0, 3000 - attempts * 20);
}

export function computeDashEndlessScore(params: {
  distanceTiles: number;
  coinsCount?: number;
}): number {
  const dist = Math.max(0, Math.round(params.distanceTiles));
  const coins = Math.max(0, Math.floor(params.coinsCount ?? 0));
  return dist + coins * 50;
}

export interface ScoreSubmissionInput {
  game?: unknown;
  mode?: unknown;
  dateKey?: unknown;
  playerName?: unknown;
  score?: unknown;
  metricPrimary?: unknown;
  metricSecondary?: unknown;
  durationSec?: unknown;
}

export type ScoreValidationResult =
  | {
      ok: true;
      data: {
        game: PlayLeaderboardGame;
        mode: PlayLeaderboardMode;
        dateKey: string;
        playerName: string;
        score: number;
        metricPrimary: string;
        metricSecondary: string;
        durationSec: number;
      };
    }
  | { ok: false; status: number; error: string };

export function validatePlayScoreSubmission(
  body: ScoreSubmissionInput
): ScoreValidationResult {
  const game = String(body.game ?? "").trim();
  const mode = String(body.mode ?? "daily").trim();
  const dateKey =
    typeof body.dateKey === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.dateKey)
      ? body.dateKey
      : new Date().toISOString().slice(0, 10);

  const playerName = String(body.playerName ?? "")
    .replace(/[^a-zA-Z0-9 ._-]/g, "")
    .trim()
    .slice(0, 16);

  const score = Math.floor(Number(body.score ?? 0));
  const rawDuration = Number(body.durationSec ?? 0);
  const durationSec = Math.max(1, Math.floor(Number.isFinite(rawDuration) ? rawDuration : 1));

  if (!VALID_PLAY_GAMES.has(game) || !VALID_PLAY_MODES.has(mode)) {
    return { ok: false, status: 400, error: "Invalid game or mode." };
  }
  if (playerName.length < 2) {
    return { ok: false, status: 400, error: "Name must be 2–16 letters or numbers." };
  }
  if (!Number.isFinite(score) || score <= 0 || score > 250000) {
    return { ok: false, status: 400, error: "Invalid score value." };
  }

  let maxPlausible = durationSec * 650 + 2000;
  if (game === "relay") {
    maxPlausible = durationSec * 120 + 600;
  } else if (game === "dash") {
    if (mode === "stage" || mode === "daily") {
      // Handcrafted / daily stages never exceed 7,500 score and take >= 12s even on speedruns
      if (rawDuration < 12) {
        return { ok: false, status: 400, error: "Run duration outside plausible bounds." };
      }
      maxPlausible = MAX_DASH_STAGE_SCORE;
    } else {
      // Endless distance caps physically at MAX_DASH_TILES_PER_SEC * durationSec + coin margin
      const maxDistance = Math.ceil(durationSec * MAX_DASH_TILES_PER_SEC) + 25;
      maxPlausible = maxDistance + 1500;
    }
  }

  if (score > maxPlausible) {
    return { ok: false, status: 400, error: "Score outside plausible bounds." };
  }

  return {
    ok: true,
    data: {
      game: game as PlayLeaderboardGame,
      mode: mode as PlayLeaderboardMode,
      dateKey,
      playerName,
      score,
      metricPrimary: String(body.metricPrimary ?? "").trim().slice(0, 32),
      metricSecondary: String(body.metricSecondary ?? "").trim().slice(0, 32),
      durationSec,
    },
  };
}
