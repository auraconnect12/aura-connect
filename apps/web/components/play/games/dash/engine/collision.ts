import type { DashObject } from "../dash-levels";
import { PLAYER_SIZE, TILE_SIZE } from "./constants";

export function sortObjectsByCol(objects: DashObject[]): DashObject[] {
  return [...objects].sort((a, b) => {
    if (a.col !== b.col) return a.col - b.col;
    return a.id.localeCompare(b.id);
  });
}

export function computeMaxObjectWidth(objects: readonly DashObject[]): number {
  let maxW = 1;
  for (let i = 0; i < objects.length; i++) {
    const w = objects[i]!.w ?? 1;
    if (w > maxW) maxW = w;
  }
  return maxW;
}

/**
 * Binary-search lower bound for sorted objects within `±windowTiles` of playerCol.
 * Ensures O(log N + visible) per 240Hz substep even on 1000+ object levels.
 */
export function findWindowStartIndex(
  sortedObjects: readonly DashObject[],
  minStartCol: number
): number {
  let lo = 0;
  let hi = sortedObjects.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (sortedObjects[mid]!.col < minStartCol) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return lo;
}

export function collectObjectsInWindow(
  sortedObjects: readonly DashObject[],
  playerX: number,
  maxWidthCols: number,
  windowTiles = 4
): DashObject[] {
  const playerCol = playerX / TILE_SIZE;
  const minStartCol = playerCol - maxWidthCols - windowTiles;
  const maxCol = playerCol + PLAYER_SIZE / TILE_SIZE + windowTiles;
  const startIdx = findWindowStartIndex(sortedObjects, minStartCol);
  const out: DashObject[] = [];

  for (let i = startIdx; i < sortedObjects.length; i++) {
    const obj = sortedObjects[i]!;
    if (obj.col > maxCol) break;
    if (obj.col + (obj.w ?? 1) < playerCol - windowTiles) continue;
    out.push(obj);
  }
  return out;
}

/**
 * Deterministic sine-oscillation vertical row for moving sawblades (`saw_moving`)
 * and beat-synced oscillating platforms (`piston`).
 */
export function computeMovingSawRow(
  obj: DashObject,
  elapsedSeconds: number,
  bpm: number
): number {
  if ((obj.type !== "saw_moving" && obj.type !== "piston") || !obj.moveAmp) {
    return obj.row;
  }
  const periodSec = ((obj.movePeriodBeats ?? 4) * 60) / Math.max(40, bpm);
  const phase = obj.movePhase ?? 0;
  return (
    obj.row +
    obj.moveAmp * Math.sin(2 * Math.PI * (elapsedSeconds / periodSec + phase))
  );
}

/** Beat-synced row offset helper for industrial pistons (`piston`). */
export function computePistonRow(
  obj: DashObject,
  elapsedSeconds: number,
  bpm: number
): number {
  if (obj.type !== "piston" || !obj.moveAmp) return obj.row;
  const periodSec = ((obj.movePeriodBeats ?? 4) * 60) / Math.max(40, bpm);
  const phase = obj.movePhase ?? 0;
  const wave = 0.5 + 0.5 * Math.sin(2 * Math.PI * (elapsedSeconds / periodSec + phase));
  return obj.row + obj.moveAmp * wave;
}

/**
 * Deterministic fading-block opacity (`solid` when alpha >= 0.42).
 * Starts dissolving cleanly once player enters 6 tiles so hazards remain telegraphable.
 */
export function computeFadingBlockAlpha(
  obj: DashObject,
  playerCol: number,
  elapsedSeconds: number,
  bpm: number
): number {
  if (obj.type !== "fading_block") return 1;
  const dist = obj.col - playerCol;
  if (dist > 6) return 1;
  if (dist > 1.2) {
    return Math.max(0.18, (dist - 1.2) / 4.8);
  }
  const beatPhase = ((elapsedSeconds * bpm) / 60) % 4;
  return beatPhase >= 3.2 ? 0.45 : 0.16;
}

