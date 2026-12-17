import type { DashVehicleMode } from "./vehicles/types";

export interface DashCheckpointSnapshot {
  playerX: number;
  playerY: number;
  playerVy: number;
  rotation: number;
  gravityDirection: 1 | -1;
  vehicleMode: DashVehicleMode;
  speedMultiplier: number;
  miniFlag: boolean;
  isGrounded: boolean;
  elapsedSeconds: number;
  cameraX: number;
  cameraY: number;
  triggeredIds: string[];
  coinsTaken: string[];
  lastAutoCheckpointCol: number;
  speedTransitionTimer: number;
  robotHoldTimer?: number;
  dashOrbTimer?: number;
  isManual: boolean;
}

export class CheckpointStack {
  private items: DashCheckpointSnapshot[] = [];

  public get count(): number {
    return this.items.length;
  }

  public get all(): readonly DashCheckpointSnapshot[] {
    return this.items;
  }

  public get latest(): DashCheckpointSnapshot | undefined {
    return this.items[this.items.length - 1];
  }

  public push(snap: DashCheckpointSnapshot): void {
    this.items.push(snap);
  }

  public pop(): DashCheckpointSnapshot | undefined {
    return this.items.pop();
  }

  public clear(): void {
    this.items = [];
  }
}
