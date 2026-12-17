import { TILES_PER_SEC_NORMAL } from "../engine/constants";
import type { SpeedRegion } from "./types";

/**
 * Number of grid columns traveled in 1 musical beat at (bpm, speedMultiplier).
 */
export function tilesPerBeat(bpm: number, speedMultiplier = 1): number {
  return (TILES_PER_SEC_NORMAL * speedMultiplier * 60) / bpm;
}

/**
 * Number of grid columns traveled in 1 musical bar (4 beats).
 */
export function tilesPerBar(bpm: number, speedMultiplier = 1): number {
  return tilesPerBeat(bpm, speedMultiplier) * 4;
}

/**
 * Snap a column coordinate onto the nearest beat or half-beat grid point.
 */
export function snapToHalfBeat(
  col: number,
  bpm: number,
  speedMultiplier = 1,
  precisionDecimals = 2
): number {
  const halfBeatCols = tilesPerBeat(bpm, speedMultiplier) * 0.5;
  if (halfBeatCols <= 0) return col;
  const snapped = Math.round(col / halfBeatCols) * halfBeatCols;
  const factor = 10 ** precisionDecimals;
  return Math.round(snapped * factor) / factor;
}

/**
 * Piecewise-integrates track column position at song time t (seconds) across
 * SpeedRegions (Section 5.4 & 9.1): `col(t) = Σ 10.386 × m_i × Δt_i`.
 */
export function timeToCol(
  timeSec: number,
  regions: readonly SpeedRegion[]
): number {
  if (timeSec <= 0) return 0;
  if (regions.length === 0) return timeSec * TILES_PER_SEC_NORMAL;

  let remainingTime = timeSec;
  let lastEndCol = 0;
  let lastMult = regions[regions.length - 1]!.multiplier;

  for (const region of regions) {
    const spanCols = Math.max(0, region.endCol - region.startCol);
    const rateColsPerSec = TILES_PER_SEC_NORMAL * region.multiplier;
    const regionDurationSec = rateColsPerSec > 0 ? spanCols / rateColsPerSec : 0;

    if (remainingTime <= regionDurationSec) {
      return region.startCol + remainingTime * rateColsPerSec;
    }
    remainingTime -= regionDurationSec;
    lastEndCol = region.endCol;
    lastMult = region.multiplier;
  }

  return lastEndCol + remainingTime * TILES_PER_SEC_NORMAL * lastMult;
}

/**
 * Converts a continuous musical beat index into track column position using `timeToCol`.
 */
export function beatToCol(
  beatIndex: number,
  bpm: number,
  regions: readonly SpeedRegion[]
): number {
  const sec = (beatIndex * 60) / bpm;
  return timeToCol(sec, regions);
}

/**
 * Total stage duration (seconds) across piecewise speed regions up to `lengthCols`.
 */
export function computeStageDurationSec(
  lengthCols: number,
  regions: readonly SpeedRegion[]
): number {
  if (lengthCols <= 0) return 0;
  if (regions.length === 0) return lengthCols / TILES_PER_SEC_NORMAL;

  let totalSec = 0;
  let coveredCols = 0;

  for (const r of regions) {
    const start = Math.max(coveredCols, r.startCol);
    const end = Math.min(lengthCols, r.endCol);
    if (end > start) {
      totalSec += (end - start) / (TILES_PER_SEC_NORMAL * r.multiplier);
      coveredCols = end;
    }
  }

  if (coveredCols < lengthCols) {
    const tailMult = regions[regions.length - 1]?.multiplier ?? 1;
    totalSec += (lengthCols - coveredCols) / (TILES_PER_SEC_NORMAL * tailMult);
  }
  return totalSec;
}
