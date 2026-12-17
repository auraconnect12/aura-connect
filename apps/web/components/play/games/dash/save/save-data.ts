import type { DashStageId } from "../levels/types";

export const DASH_SAVE_STORAGE_KEY = "aura_dash_save_v2";

const LEGACY_STAGE_IDS: readonly DashStageId[] = [
  "dawn",
  "horizon",
  "inversion",
  "velocity",
  "apex",
  "endless",
];

export type DashQualitySetting = "auto" | "high" | "low";

export interface StageSaveEntry {
  bestPct: number;
  practiceBestPct: number;
  completed: boolean;
  bestTimeSec?: number;
  fewestAttempts?: number;
  coins: [boolean, boolean, boolean];
  stars: 0 | 1 | 2 | 3;
}

export type DashPlayerSkinId =
  | "aura_classic"
  | "skin_eclipse"
  | "skin_aura_prime"
  | "skin_core_ascendant";

export type DashTrailId = "trail_cyan" | "trail_prism" | "trail_gold";

export interface DashCosmeticOption<T extends string> {
  id: T;
  name: string;
  unlockHint: string;
  requiredStars?: number;
}

export const DASH_SKIN_CATALOG: readonly DashCosmeticOption<DashPlayerSkinId>[] = [
  { id: "aura_classic", name: "Aura Emblem", unlockHint: "Default" },
  { id: "skin_eclipse", name: "Eclipse Core", unlockHint: "15★", requiredStars: 15 },
  { id: "skin_aura_prime", name: "Aura Prime", unlockHint: "30★", requiredStars: 30 },
  {
    id: "skin_core_ascendant",
    name: "Core Ascendant",
    unlockHint: "AURA CORE 3 Coins",
  },
];

export const DASH_TRAIL_CATALOG: readonly DashCosmeticOption<DashTrailId>[] = [
  { id: "trail_cyan", name: "Cyan Ribbon", unlockHint: "Default" },
  { id: "trail_prism", name: "Prism Spectrum", unlockHint: "5★", requiredStars: 5 },
  { id: "trail_gold", name: "Solar Gold", unlockHint: "10★", requiredStars: 10 },
];

export interface DashSettingsData {
  masterVolume: number;
  music: number;
  sfx: number;
  quality: DashQualitySetting;
  reducedMotion: boolean;
  viewScale: number;
  sandboxUnlocked: boolean;
  selectedSkin: string;
  selectedTrail: string;
}

export interface DashSaveV2 {
  version: 2;
  stages: Record<string, StageSaveEntry>;
  endlessBest: number;
  dailyBest?: { dateKey: string; score: number };
  totals: {
    attempts: number;
    jumps: number;
    playSec: number;
  };
  settings: DashSettingsData;
  unlocks: {
    skins: string[];
    trails: string[];
  };
  deaths: Record<string, number[]>;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export const DEFAULT_DASH_SETTINGS: DashSettingsData = {
  masterVolume: 1.0,
  music: 0.75,
  sfx: 0.85,
  quality: "auto",
  reducedMotion: false,
  viewScale: 1.0,
  sandboxUnlocked: false,
  selectedSkin: "aura_classic",
  selectedTrail: "trail_cyan",
};

export function createEmptyStageSave(): StageSaveEntry {
  return {
    bestPct: 0,
    practiceBestPct: 0,
    completed: false,
    coins: [false, false, false],
    stars: 0,
  };
}

export function createDefaultSaveV2(): DashSaveV2 {
  const stages: Record<string, StageSaveEntry> = {};
  for (const id of LEGACY_STAGE_IDS) {
    stages[id] = createEmptyStageSave();
  }
  return {
    version: 2,
    stages,
    endlessBest: 0,
    totals: { attempts: 0, jumps: 0, playSec: 0 },
    settings: { ...DEFAULT_DASH_SETTINGS },
    unlocks: { skins: ["aura_classic"], trails: ["trail_cyan"] },
    deaths: {},
  };
}

export function computeStageStars(
  completed: boolean,
  coins: readonly [boolean, boolean, boolean]
): 0 | 1 | 2 | 3 {
  if (!completed) return 0;
  const collectedCount = coins.filter(Boolean).length;
  if (collectedCount >= 3) return 3;
  if (collectedCount >= 2) return 2;
  return 1;
}

export function computeTotalStars(save: DashSaveV2): number {
  let total = 0;
  for (const [id, entry] of Object.entries(save.stages)) {
    if (id === "endless") continue;
    total += entry.stars;
  }
  return total;
}

export function computeUnlocks(
  totalStars: number,
  auraCoreAllCoins = false
): { skins: string[]; trails: string[] } {
  const skins = ["aura_classic"];
  const trails = ["trail_cyan"];

  if (totalStars >= 5) trails.push("trail_prism");
  if (totalStars >= 10) trails.push("trail_gold");
  if (totalStars >= 15) skins.push("skin_eclipse");
  if (totalStars >= 30) skins.push("skin_aura_prime");
  if (auraCoreAllCoins) skins.push("skin_core_ascendant");

  return { skins, trails };
}

function getDefaultStorage(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function getStageSaveEntry(save: DashSaveV2, stageId: string): StageSaveEntry {
  return save.stages[stageId] ?? createEmptyStageSave();
}

export function migrateLegacyDashKeys(
  save: DashSaveV2,
  storage: StorageLike
): boolean {
  let changed = false;
  for (const id of LEGACY_STAGE_IDS) {
    try {
      const rawBest = storage.getItem(`aura_dash_best_${id}`);
      const rawPrac = storage.getItem(`aura_dash_practice_best_${id}`);
      const bestVal = rawBest ? Number(rawBest) : 0;
      const pracVal = rawPrac ? Number(rawPrac) : 0;

      if (bestVal > 0 || pracVal > 0) {
        const cur = getStageSaveEntry(save, id);
        if (id === "endless") {
          if (bestVal > save.endlessBest) {
            save.endlessBest = Math.round(bestVal);
            changed = true;
          }
          if (bestVal > cur.bestPct) {
            save.stages[id] = {
              ...cur,
              bestPct: Math.round(bestVal),
              practiceBestPct: Math.max(cur.practiceBestPct, Math.min(100, Math.round(pracVal))),
            };
            changed = true;
          }
        } else {
          const clampedBest = Math.max(cur.bestPct, Math.min(100, Math.round(bestVal)));
          const clampedPrac = Math.max(
            cur.practiceBestPct,
            Math.min(100, Math.round(pracVal))
          );
          const completed = cur.completed || clampedBest >= 100;
          const stars = computeStageStars(completed, cur.coins);
          if (
            clampedBest !== cur.bestPct ||
            clampedPrac !== cur.practiceBestPct ||
            completed !== cur.completed ||
            stars !== cur.stars
          ) {
            save.stages[id] = {
              ...cur,
              bestPct: clampedBest,
              practiceBestPct: clampedPrac,
              completed,
              stars,
            };
            changed = true;
          }
        }
      }
    } catch {
      // Ignore individual key read failures
    }
  }
  return changed;
}

function normalizeSave(raw: unknown): DashSaveV2 {
  const base = createDefaultSaveV2();
  if (!raw || typeof raw !== "object") return base;
  const obj = raw as Partial<DashSaveV2>;

  if (obj.stages && typeof obj.stages === "object") {
    for (const [id, entry] of Object.entries(obj.stages)) {
      if (!entry || typeof entry !== "object") continue;
      const coins: [boolean, boolean, boolean] = [
        Boolean(entry.coins?.[0]),
        Boolean(entry.coins?.[1]),
        Boolean(entry.coins?.[2]),
      ];
      const completed = Boolean(entry.completed);
      const stars =
        entry.stars === 3 || entry.stars === 2 || entry.stars === 1
          ? entry.stars
          : computeStageStars(completed, coins);
      base.stages[id] = {
        bestPct: Math.max(0, Number(entry.bestPct) || 0),
        practiceBestPct: Math.max(0, Math.min(100, Number(entry.practiceBestPct) || 0)),
        completed,
        bestTimeSec:
          typeof entry.bestTimeSec === "number" && Number.isFinite(entry.bestTimeSec)
            ? entry.bestTimeSec
            : undefined,
        fewestAttempts:
          typeof entry.fewestAttempts === "number" &&
          Number.isFinite(entry.fewestAttempts)
            ? entry.fewestAttempts
            : undefined,
        coins,
        stars,
      };
    }
  }

  if (typeof obj.endlessBest === "number" && Number.isFinite(obj.endlessBest)) {
    base.endlessBest = Math.max(0, Math.round(obj.endlessBest));
  }

  if (
    obj.dailyBest &&
    typeof obj.dailyBest.dateKey === "string" &&
    typeof obj.dailyBest.score === "number"
  ) {
    base.dailyBest = {
      dateKey: obj.dailyBest.dateKey,
      score: Math.max(0, obj.dailyBest.score),
    };
  }

  if (obj.totals && typeof obj.totals === "object") {
    base.totals = {
      attempts: Math.max(0, Number(obj.totals.attempts) || 0),
      jumps: Math.max(0, Number(obj.totals.jumps) || 0),
      playSec: Math.max(0, Number(obj.totals.playSec) || 0),
    };
  }

  if (obj.settings && typeof obj.settings === "object") {
    const q = obj.settings.quality;
    base.settings = {
      masterVolume: clamp01(
        obj.settings.masterVolume,
        DEFAULT_DASH_SETTINGS.masterVolume
      ),
      music: clamp01(obj.settings.music, DEFAULT_DASH_SETTINGS.music),
      sfx: clamp01(obj.settings.sfx, DEFAULT_DASH_SETTINGS.sfx),
      quality: q === "high" || q === "low" || q === "auto" ? q : "auto",
      reducedMotion: Boolean(obj.settings.reducedMotion),
      viewScale: Math.max(
        0.85,
        Math.min(1.0, Number(obj.settings.viewScale) || DEFAULT_DASH_SETTINGS.viewScale)
      ),
      sandboxUnlocked: Boolean(obj.settings.sandboxUnlocked),
      selectedSkin:
        typeof obj.settings.selectedSkin === "string" && obj.settings.selectedSkin
          ? obj.settings.selectedSkin
          : DEFAULT_DASH_SETTINGS.selectedSkin,
      selectedTrail:
        typeof obj.settings.selectedTrail === "string" && obj.settings.selectedTrail
          ? obj.settings.selectedTrail
          : DEFAULT_DASH_SETTINGS.selectedTrail,
    };
  }

  if (obj.deaths && typeof obj.deaths === "object") {
    for (const [id, cols] of Object.entries(obj.deaths)) {
      if (Array.isArray(cols)) {
        base.deaths[id] = cols
          .filter((n) => typeof n === "number" && Number.isFinite(n))
          .slice(-200);
      }
    }
  }

  const totalStars = computeTotalStars(base);
  const auraCoreCoins = getStageSaveEntry(base, "aura_core").coins.every(Boolean);
  base.unlocks = computeUnlocks(totalStars, auraCoreCoins);

  return base;
}

function clamp01(v: unknown, fallback: number): number {
  if (typeof v !== "number" || !Number.isFinite(v)) return fallback;
  return Math.max(0, Math.min(1, v));
}

export function loadDashSave(storageOverride?: StorageLike | null): DashSaveV2 {
  const storage = storageOverride !== undefined ? storageOverride : getDefaultStorage();
  if (!storage) return createDefaultSaveV2();

  let save: DashSaveV2;
  let hadV2 = false;
  try {
    const raw = storage.getItem(DASH_SAVE_STORAGE_KEY);
    if (raw) {
      hadV2 = true;
      save = normalizeSave(JSON.parse(raw));
    } else {
      save = createDefaultSaveV2();
    }
  } catch {
    save = createDefaultSaveV2();
  }

  const migrated = !hadV2 && migrateLegacyDashKeys(save, storage);
  if (migrated || !hadV2) {
    const totalStars = computeTotalStars(save);
    save.unlocks = computeUnlocks(
      totalStars,
      getStageSaveEntry(save, "aura_core").coins.every(Boolean)
    );
    writeDashSave(save, storage);
  }
  return save;
}

export function writeDashSave(
  save: DashSaveV2,
  storageOverride?: StorageLike | null
): void {
  const storage = storageOverride !== undefined ? storageOverride : getDefaultStorage();
  if (!storage) return;
  try {
    storage.setItem(DASH_SAVE_STORAGE_KEY, JSON.stringify(save));
  } catch {
    // Ignore quota or storage restriction errors
  }
}

export interface StageRunRecord {
  stageId: string;
  pct: number;
  practiceMode: boolean;
  completed?: boolean;
  elapsedSeconds?: number;
  attemptsInSession?: number;
  coinsCollected?: readonly [boolean, boolean, boolean];
  crashCol?: number;
  jumpsDelta?: number;
  playSecDelta?: number;
}

export function recordStageRun(
  save: DashSaveV2,
  record: StageRunRecord
): { nextSave: DashSaveV2; isNewBest: boolean; newlyUnlockedStar: boolean } {
  const next: DashSaveV2 = {
    ...save,
    stages: { ...save.stages },
    totals: {
      attempts: save.totals.attempts + 1,
      jumps: save.totals.jumps + Math.max(0, record.jumpsDelta ?? 0),
      playSec: save.totals.playSec + Math.max(0, record.playSecDelta ?? 0),
    },
    deaths: { ...save.deaths },
  };

  const prev = getStageSaveEntry(next, record.stageId);
  let isNewBest = false;
  let newlyUnlockedStar = false;

  if (record.practiceMode) {
    const capped = Math.min(100, Math.max(prev.practiceBestPct, Math.round(record.pct)));
    next.stages[record.stageId] = {
      ...prev,
      practiceBestPct: capped,
    };
  } else if (record.stageId === "endless") {
    const val = Math.round(record.pct);
    if (val > next.endlessBest) {
      next.endlessBest = val;
      isNewBest = true;
    }
    if (val > prev.bestPct) {
      next.stages[record.stageId] = { ...prev, bestPct: val };
    }
  } else {
    const cleanPct = Math.min(100, Math.max(0, Math.round(record.pct)));
    if (cleanPct > prev.bestPct) {
      isNewBest = true;
    }
    const mergedBest = Math.max(prev.bestPct, cleanPct);
    const completed = prev.completed || Boolean(record.completed) || cleanPct >= 100;

    let coins: [boolean, boolean, boolean] = [...prev.coins];
    if (completed && record.coinsCollected) {
      coins = [
        prev.coins[0] || record.coinsCollected[0],
        prev.coins[1] || record.coinsCollected[1],
        prev.coins[2] || record.coinsCollected[2],
      ];
    }

    const stars = computeStageStars(completed, coins);
    if (stars > prev.stars) {
      newlyUnlockedStar = true;
    }

    let bestTimeSec = prev.bestTimeSec;
    if (completed && typeof record.elapsedSeconds === "number") {
      bestTimeSec =
        bestTimeSec === undefined
          ? record.elapsedSeconds
          : Math.min(bestTimeSec, record.elapsedSeconds);
    }

    let fewestAttempts = prev.fewestAttempts;
    if (completed && typeof record.attemptsInSession === "number") {
      fewestAttempts =
        fewestAttempts === undefined
          ? record.attemptsInSession
          : Math.min(fewestAttempts, record.attemptsInSession);
    }

    next.stages[record.stageId] = {
      ...prev,
      bestPct: mergedBest,
      completed,
      bestTimeSec,
      fewestAttempts,
      coins,
      stars,
    };
  }

  if (typeof record.crashCol === "number" && Number.isFinite(record.crashCol)) {
    const existing = next.deaths[record.stageId] ?? [];
    const updated = [...existing, Number(record.crashCol.toFixed(1))];
    next.deaths[record.stageId] = updated.slice(-200);
  }

  const totalStars = computeTotalStars(next);
  const auraCoreCoins = getStageSaveEntry(next, "aura_core").coins.every(Boolean);
  next.unlocks = computeUnlocks(totalStars, auraCoreCoins);

  return { nextSave: next, isNewBest, newlyUnlockedStar };
}

export function isStageUnlocked(
  save: DashSaveV2,
  requiredStars = 0
): boolean {
  if (save.settings.sandboxUnlocked || requiredStars <= 0) return true;
  return computeTotalStars(save) >= requiredStars;
}
