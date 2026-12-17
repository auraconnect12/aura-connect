import fs from "node:fs";
import path from "node:path";
import {
  DashEngine,
  type DashCheckpointSnapshot,
} from "../dash-engine";
import {
  DASH_STAGES,
  SCRIPTED_STAGE_ENTRIES,
  type DashDifficulty,
  type DashStageConfig,
  type DashStageId,
  type DashVehicleMode,
} from "../dash-levels";
import { FIXED_DT, TILE_SIZE } from "../engine/constants";
import { getCompiledDurationSec, lintCompiledStage } from "../levels/builder";
import { PATTERN_MAP } from "../levels/patterns/index";

const DECISION_HZ = 60;
const SUBSTEPS_PER_FRAME = Math.round(240 / DECISION_HZ); // 4
const FRAME_DT_MS = 1000 / DECISION_HZ; // 16.667ms
const MIN_HOLD_FRAMES = 3; // >= 50ms human minimum hold

interface DifficultyTargets {
  minSlackMs: number;
  maxClicksPerSec: number;
  minHazPer100: number;
  maxHazPer100: number;
}

const TARGETS: Record<Exclude<DashDifficulty, "Endless">, DifficultyTargets> = {
  Easy: { minSlackMs: 120, maxClicksPerSec: 4.0, minHazPer100: 15, maxHazPer100: 28 },
  Normal: { minSlackMs: 90, maxClicksPerSec: 5.0, minHazPer100: 22, maxHazPer100: 34 },
  Hard: { minSlackMs: 70, maxClicksPerSec: 6.5, minHazPer100: 30, maxHazPer100: 40 },
  Harder: { minSlackMs: 55, maxClicksPerSec: 7.5, minHazPer100: 36, maxHazPer100: 46 },
  Insane: { minSlackMs: 45, maxClicksPerSec: 8.5, minHazPer100: 40, maxHazPer100: 52 },
  Extreme: { minSlackMs: 35, maxClicksPerSec: 9.0, minHazPer100: 48, maxHazPer100: 60 },
};

export interface PressEvent {
  frame: number;
  col: number;
  exactCol: number;
  vehicle: DashVehicleMode;
  durationFrames: number;
}

interface BeamNode {
  snap: DashCheckpointSnapshot;
  isHolding: boolean;
  holdFrames: number;
  pressFramesHistory: number[];
  /** Linked parent node index in `historyNodes` for backtracking action choices */
  parentIdx: number;
  actionAtFrame: "none" | "press" | "release";
  frame: number;
  score: number;
}

/**
 * Automated 60Hz beam-search solver using DashEngine.snapshot()/restore()
 * at 240Hz physics with human input constraints (min 50ms hold, rolling 2s CPS limit).
 */
export function solveStageWithBeamSearch(
  stage: DashStageConfig,
  beamWidth = 420
): {
  beatable: boolean;
  framesUsed: number;
  holdTimeline: boolean[];
  events: PressEvent[];
  peakClicksPerSec: number;
  maxReachedCol: number;
} {
  const engine = new DashEngine(undefined, { silent: true });
  engine.selectStage(stage.id, true);

  const maxClicksPerSec =
    stage.difficulty === "Endless"
      ? 6.5
      : TARGETS[stage.difficulty].maxClicksPerSec;
  const maxClicksIn2s = Math.floor(maxClicksPerSec * 2);

  // Pre-compute orb columns for fast lookup during cube airborne pruning
  const orbCols = engine.objects
    .filter((o) => o.type.startsWith("orb"))
    .map((o) => o.col);

  const history: {
    parentIdx: number;
    frame: number;
    action: "none" | "press" | "release";
    hold: boolean;
    col: number;
    vehicle: DashVehicleMode;
  }[] = [];

  let beam: BeamNode[] = [
    {
      snap: engine.snapshot(false),
      isHolding: false,
      holdFrames: 0,
      pressFramesHistory: [],
      parentIdx: -1,
      actionAtFrame: "none",
      frame: 0,
      score: 0,
    },
  ];

  const durationEst = getCompiledDurationSec(stage) || 120;
  const maxFrames = Math.ceil((durationEst + 10) * DECISION_HZ);
  let maxReachedCol = 0;
  let winnerHistoryIdx = -1;

  for (let frame = 0; frame < maxFrames; frame++) {
    const nextMap = new Map<string, BeamNode>();

    for (const node of beam) {
      const col = node.snap.playerX / TILE_SIZE;
      if (col > maxReachedCol) maxReachedCol = col;

      const recentPresses = node.pressFramesHistory.filter(
        (pf) => frame - pf < DECISION_HZ * 2
      );
      const canPressNew = recentPresses.length < maxClicksIn2s;

      const actions: ("keep" | "press" | "release")[] = ["keep"];
      const mode = node.snap.vehicleMode;

      if (node.isHolding) {
        if (node.holdFrames >= MIN_HOLD_FRAMES) {
          actions.push("release");
        }
        // Discrete tap vehicles force release cleanly per human click/tap
        if (
          (mode === "cube" && node.holdFrames >= 6) ||
          ((mode === "ball" || mode === "ufo") && node.holdFrames >= 4)
        ) {
          actions.shift();
        }
      } else if (canPressNew) {
        if (mode === "ship" || mode === "wave" || mode === "ufo") {
          actions.push("press");
        } else {
          // Cube & Ball: press when grounded OR within trigger window of an orb
          const nearOrb = orbCols.some(
            (oc) => oc >= col - 0.6 && oc <= col + 2.2 * node.snap.speedMultiplier
          );
          if (node.snap.isGrounded || nearOrb) {
            actions.push("press");
          }
        }
      }

      for (const act of actions) {
        engine.restore(node.snap);
        engine.status = "playing";

        let nextHolding = node.isHolding;
        let nextHoldFrames = node.holdFrames;
        let nextPressHist = recentPresses;
        let actionLabel: "none" | "press" | "release" = "none";

        if (act === "press") {
          engine.pressJump();
          nextHolding = true;
          nextHoldFrames = 1;
          nextPressHist = [...recentPresses, frame];
          actionLabel = "press";
        } else if (act === "release") {
          engine.releaseJump();
          nextHolding = false;
          nextHoldFrames = 0;
          actionLabel = "release";
        } else if (node.isHolding) {
          engine.isHoldingJump = true;
          nextHoldFrames = node.holdFrames + 1;
        }

        for (let s = 0; s < SUBSTEPS_PER_FRAME; s++) {
          engine.stepFixed(FIXED_DT);
          if ((engine.status as string) !== "playing") break;
        }

        const stepStatus = engine.status as string;
        if (stepStatus === "crashed") continue;

        const histIdx = history.length;
        history.push({
          parentIdx: node.parentIdx,
          frame,
          action: actionLabel,
          hold: nextHolding,
          col: node.snap.playerX / TILE_SIZE,
          vehicle: node.snap.vehicleMode,
        });

        if (stepStatus === "victory") {
          winnerHistoryIdx = histIdx;
          break;
        }

        const nextSnap = engine.snapshot(false);
        const key = [
          Math.floor(nextSnap.playerX / 4),
          Math.floor(nextSnap.playerY / 4),
          Math.floor(nextSnap.playerVy / 45),
          nextSnap.gravityDirection,
          nextSnap.vehicleMode,
          nextSnap.miniFlag ? 1 : 0,
          nextSnap.speedMultiplier.toFixed(2),
          nextHolding ? 1 : 0,
        ].join("|");

        const flutterPenalty =
          nextSnap.vehicleMode === "ship" || nextSnap.vehicleMode === "wave"
            ? nextPressHist.length * 4
            : nextSnap.vehicleMode === "ufo"
              ? nextPressHist.length * 1.5
              : 0;
        const centerBias =
          nextSnap.vehicleMode === "ship" ||
          nextSnap.vehicleMode === "wave" ||
          nextSnap.vehicleMode === "ufo"
            ? -Math.abs(nextSnap.playerY - -4.2 * TILE_SIZE) * 0.05
            : 0;
        const candidateScore = nextSnap.playerX + centerBias - flutterPenalty;

        const existing = nextMap.get(key);
        if (!existing || candidateScore > existing.score) {
          nextMap.set(key, {
            snap: nextSnap,
            isHolding: nextHolding,
            holdFrames: nextHoldFrames,
            pressFramesHistory: nextPressHist,
            parentIdx: histIdx,
            actionAtFrame: actionLabel,
            frame: frame + 1,
            score: candidateScore,
          });
        }
      }

      if (winnerHistoryIdx !== -1) break;
    }

    if (winnerHistoryIdx !== -1) {
      // Reconstruct holdTimeline & PressEvents
      const chain: typeof history = [];
      let curIdx = winnerHistoryIdx;
      while (curIdx !== -1) {
        const entry = history[curIdx]!;
        chain.push(entry);
        curIdx = entry.parentIdx;
      }
      chain.reverse();

      const holdTimeline = chain.map((c) => c.hold);
      const events: PressEvent[] = [];
      let openEvt: PressEvent | null = null;
      for (const c of chain) {
        if (c.action === "press") {
          openEvt = {
            frame: c.frame,
            col: Number(c.col.toFixed(2)),
            exactCol: c.col,
            vehicle: c.vehicle,
            durationFrames: 1,
          };
        } else if (openEvt && c.hold) {
          openEvt.durationFrames += 1;
        } else if (openEvt && !c.hold) {
          events.push(openEvt);
          openEvt = null;
        }
      }
      if (openEvt) events.push(openEvt);

      let peakClicks = 0;
      for (let i = 0; i < events.length; i++) {
        const startF = events[i]!.frame;
        let count = 0;
        for (let j = i; j < events.length && events[j]!.frame - startF < 120; j++) {
          count += 1;
        }
        if (count / 2 > peakClicks) peakClicks = count / 2;
      }

      return {
        beatable: true,
        framesUsed: chain.length,
        holdTimeline,
        events,
        peakClicksPerSec: Number(peakClicks.toFixed(2)),
        maxReachedCol: stage.lengthCols,
      };
    }

    const sortedNext = Array.from(nextMap.values()).sort(
      (a, b) => b.score - a.score
    );
    beam = sortedNext.slice(0, beamWidth);
    if (beam.length === 0) break;
  }

  return {
    beatable: false,
    framesUsed: 0,
    holdTimeline: [],
    events: [],
    peakClicksPerSec: 0,
    maxReachedCol: Number(maxReachedCol.toFixed(2)),
  };
}

/**
 * Fast snapshot-based timing slack analyzer (Section 10.1):
 * Captures pre-event snapshots along the solved run, then shifts each Cube/Orb
 * press event earlier/later by k frames while preserving downstream event columns
 * so true obstacle timing slack (ms) is measured cleanly in milliseconds.
 */
function measureTapTimingSlack(
  stage: DashStageConfig,
  holdTimeline: boolean[],
  events: PressEvent[]
): { minSlackMs: number; avgSlackMs: number; tightestCol: number } {
  const tapEvents = events.filter(
    (e) => e.vehicle === "cube" || e.vehicle === "ball" || e.vehicle === "ufo"
  );
  if (tapEvents.length === 0) {
    return { minSlackMs: 200, avgSlackMs: 200, tightestCol: 0 };
  }

  // Record snapshot every 12 frames (~0.2s) along the verified run
  const engine = new DashEngine(undefined, { silent: true });
  engine.selectStage(stage.id, true);
  const preSnaps = new Map<number, DashCheckpointSnapshot>();
  let holding = false;

  for (let f = 0; f < holdTimeline.length; f++) {
    if (f % 12 === 0) {
      preSnaps.set(f, engine.snapshot(false));
    }
    const wantHold = Boolean(holdTimeline[f]);
    if (wantHold && !holding) {
      engine.pressJump();
      holding = true;
    } else if (!wantHold && holding) {
      engine.releaseJump();
      holding = false;
    }
    for (let s = 0; s < SUBSTEPS_PER_FRAME; s++) {
      engine.stepFixed(FIXED_DT);
      if (engine.status !== "playing") break;
    }
    if (engine.status !== "playing") break;
  }

  const testShiftedWindow = (
    evtIdx: number,
    targetEvt: PressEvent,
    deltaFrames: number
  ): boolean => {
    const preFrame = Math.max(0, Math.floor((targetEvt.frame - 20) / 12) * 12);
    const baseSnap = preSnaps.get(preFrame);
    if (!baseSnap) return false;

    engine.restore(baseSnap);
    engine.status = "playing";

    const origStart = targetEvt.frame;
    const shiftedStart = targetEvt.frame + deltaFrames;
    const shiftedEnd = shiftedStart + targetEvt.durationFrames;
    const targetEndCol = targetEvt.exactCol + 9;

    const downstream = events
      .slice(evtIdx + 1)
      .filter((e) => e.exactCol <= targetEndCol + 6);
    // Avoid colliding a positive shift into the start of the very next click
    if (deltaFrames > 0 && downstream[0] && shiftedStart >= downstream[0].frame) {
      return false;
    }
    let nextDownIdx = 0;
    let activeDownEndFrame = -1;

    let isDown = preFrame > 0 ? Boolean(holdTimeline[preFrame - 1]) : false;
    for (let f = preFrame; f < holdTimeline.length && f < targetEvt.frame + 75; f++) {
      const curCol = engine.playerX / TILE_SIZE;

      while (
        nextDownIdx < downstream.length &&
        curCol >= downstream[nextDownIdx]!.exactCol - 1e-6
      ) {
        activeDownEndFrame = f + Math.min(downstream[nextDownIdx]!.durationFrames, 12);
        nextDownIdx += 1;
      }

      let wantHold = false;
      if (f < Math.min(origStart, shiftedStart)) {
        wantHold = Boolean(holdTimeline[f]);
      } else if (f >= shiftedStart && f < shiftedEnd) {
        wantHold = true;
      } else if (f < activeDownEndFrame) {
        wantHold = true;
      }

      if (wantHold && !isDown) {
        engine.pressJump();
        isDown = true;
      } else if (!wantHold && isDown) {
        engine.releaseJump();
        isDown = false;
      }

      for (let s = 0; s < SUBSTEPS_PER_FRAME; s++) {
        engine.stepFixed(FIXED_DT);
        const st = engine.status as string;
        if (st === "crashed") return false;
        if (st === "victory") return true;
      }
      if (engine.playerX / TILE_SIZE >= targetEndCol) {
        return true;
      }
    }
    return (engine.status as string) !== "crashed";
  };

  let minWindowFrames = 999;
  let totalFrames = 0;
  let tightestCol = tapEvents[0]!.col;

  for (let i = 0; i < events.length; i++) {
    const evt = events[i]!;
    if (evt.vehicle !== "cube" && evt.vehicle !== "ball" && evt.vehicle !== "ufo") {
      continue;
    }

    let earlySlack = 0;
    for (let k = 1; k <= 12; k++) {
      if (evt.frame - k < 0) break;
      if (testShiftedWindow(i, evt, -k)) earlySlack = k;
      else break;
    }

    let lateSlack = 0;
    for (let k = 1; k <= 12; k++) {
      if (evt.frame + k >= holdTimeline.length) break;
      if (testShiftedWindow(i, evt, k)) lateSlack = k;
      else break;
    }

    const totalWin = 1 + earlySlack + lateSlack;
    totalFrames += totalWin;
    if (totalWin < minWindowFrames) {
      minWindowFrames = totalWin;
      tightestCol = evt.col;
    }
  }

  return {
    minSlackMs: Math.round(minWindowFrames * FRAME_DT_MS),
    avgSlackMs: Math.round((totalFrames / tapEvents.length) * FRAME_DT_MS),
    tightestCol,
  };
}

function main() {
  const filterArg = process.argv[2]?.toLowerCase();
  const scriptedMap = new Map(
    SCRIPTED_STAGE_ENTRIES.map((e) => [e.stage.id, e.script])
  );
  const solutionsDir = path.resolve(
    "components/play/games/dash/tools/solutions"
  );
  fs.mkdirSync(solutionsDir, { recursive: true });

  const handcrafted = DASH_STAGES.filter(
    (s) =>
      s.id !== "endless" &&
      (!filterArg || s.id === filterArg || s.code === filterArg)
  );
  let allPassed = true;

  console.log("\n=== AURA DASH LEVEL VERIFIER (240Hz Beam Search + Lint + Slack) ===");

  for (const stage of handcrafted) {
    const script = scriptedMap.get(stage.id);
    const lintIssues = lintCompiledStage(stage, PATTERN_MAP, script);
    const durationSec = getCompiledDurationSec(stage);
    const sol = solveStageWithBeamSearch(stage, 560);

    const slack = sol.beatable
      ? measureTapTimingSlack(stage, sol.holdTimeline, sol.events)
      : { minSlackMs: 0, avgSlackMs: 0, tightestCol: sol.maxReachedCol };

    const target =
      stage.difficulty !== "Endless" ? TARGETS[stage.difficulty] : TARGETS.Normal;

    const isScripted = Boolean(script);
    const passLint = script ? lintIssues.length === 0 : true;
    const passBeatable = sol.beatable;
    const passSlack = slack.minSlackMs >= target.minSlackMs;
    const passCps = sol.peakClicksPerSec <= target.maxClicksPerSec;
    const passedGate = isScripted
      ? passLint && passBeatable && passSlack && passCps
      : passBeatable;

    if (!passedGate) {
      allPassed = false;
    }

    if (sol.beatable) {
      const safeFileCode = stage.id === "daily" ? "daily" : stage.code;
      fs.writeFileSync(
        path.join(solutionsDir, `stage-${safeFileCode}.solution.json`),
        JSON.stringify(
          {
            stageId: stage.id,
            code: stage.code,
            name: stage.name,
            scripted: isScripted,
            durationSec: Number(durationSec.toFixed(1)),
            lengthCols: stage.lengthCols,
            peakClicksPerSec: sol.peakClicksPerSec,
            slack,
            events: sol.events,
          },
          null,
          2
        )
      );
    }

    const badge = passedGate
      ? isScripted
        ? "PASS"
        : passSlack && passCps
          ? "PASS (LEGACY)"
          : "LEGACY (PHASE 4)"
      : "FAIL";

    console.log(
      `[${badge}] ${stage.code} ${stage.name} (${stage.difficulty}) | dur ${durationSec.toFixed(1)}s | cols ${stage.lengthCols} | beatable=${sol.beatable} (reached ${sol.maxReachedCol}) | slack min=${slack.minSlackMs}ms (req >=${target.minSlackMs}ms @ col ${slack.tightestCol}), avg=${slack.avgSlackMs}ms | CPS=${sol.peakClicksPerSec}/${target.maxClicksPerSec}`
    );

    if (script && lintIssues.length > 0) {
      for (const issue of lintIssues) {
        console.log(`   LINT [${issue.rule}]: ${issue.message}`);
      }
    }
  }

  console.log("");
  if (!allPassed) {
    process.exit(1);
  }
}

const isDirect =
  typeof process !== "undefined" &&
  process.argv[1] !== undefined &&
  process.argv[1].replace(/\\/g, "/").endsWith("/tools/verify-levels.ts");

if (isDirect) {
  main();
}
