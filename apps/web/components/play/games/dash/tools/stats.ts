import { DASH_STAGES, type DashStageConfig } from "../dash-levels";
import { BASE_SPEED_PX, TILE_SIZE } from "../engine/constants";
import { getCompiledDurationSec } from "../levels/builder";

export interface StageStatsRow {
  code: string;
  id: string;
  name: string;
  difficulty: string;
  lengthCols: number;
  objects: number;
  hazards: number;
  hazardsPer100Cols: number;
  baseSpeed: number;
  bpm: number;
  durationAt1xSec: number;
  speedPortals: number;
  vehiclePortals: number;
}

const HAZARD_TYPES = new Set(["spike", "sawblade"]);

export function computeStageStats(stage: DashStageConfig): StageStatsRow {
  const hazards = stage.objects.filter((o) => HAZARD_TYPES.has(o.type)).length;
  const speedPortals = stage.objects.filter(
    (o) =>
      o.type === "portal_normal" ||
      o.type === "portal_fast" ||
      o.type === "portal_hyper" ||
      o.type === "portal_turbo" ||
      o.type.startsWith("portal_speed_")
  ).length;
  const vehiclePortals = stage.objects.filter(
    (o) => o.type === "portal_ship" || o.type === "portal_cube"
  ).length;

  const effectiveSpeed = stage.baseSpeed || BASE_SPEED_PX;
  const durationAt1xSec =
    stage.speedRegions && stage.speedRegions.length > 0
      ? getCompiledDurationSec(stage)
      : stage.lengthCols > 0
        ? (stage.lengthCols * TILE_SIZE) / effectiveSpeed
        : 0;
  const hazardsPer100Cols =
    stage.lengthCols > 0 ? (hazards / stage.lengthCols) * 100 : 0;

  return {
    code: stage.code,
    id: stage.id,
    name: stage.name,
    difficulty: stage.difficulty,
    lengthCols: stage.lengthCols,
    objects: stage.objects.length,
    hazards,
    hazardsPer100Cols: Number(hazardsPer100Cols.toFixed(1)),
    baseSpeed: Number(effectiveSpeed.toFixed(2)),
    bpm: stage.bpm,
    durationAt1xSec: Number(durationAt1xSec.toFixed(1)),
    speedPortals,
    vehiclePortals,
  };
}

function main() {
  const rows = DASH_STAGES.map(computeStageStats);
  const totalSec = rows.reduce((sum, r) => sum + r.durationAt1xSec, 0);
  const mins = Math.floor(totalSec / 60);
  const secs = Math.round(totalSec % 60);

  console.log("\n=== AURA DASH STAGE AUDIT ===");
  console.table(
    rows.map((r) => ({
      Code: r.code,
      Stage: r.name,
      Difficulty: r.difficulty,
      Cols: r.lengthCols,
      Objects: r.objects,
      "Haz/100c": r.hazardsPer100Cols,
      "Dur@1x(s)": r.durationAt1xSec,
      "Base(px/s)": r.baseSpeed,
      BPM: r.bpm,
      SpeedP: r.speedPortals,
      VehP: r.vehiclePortals,
    }))
  );
  console.log(
    `Total handcrafted duration @1x: ${mins}m ${String(secs).padStart(2, "0")}s (${totalSec.toFixed(1)}s)\n`
  );
}

const isDirectExecution =
  typeof process !== "undefined" &&
  process.argv[1] !== undefined &&
  process.argv[1].replace(/\\/g, "/").endsWith("/tools/stats.ts");

if (isDirectExecution) {
  main();
}
