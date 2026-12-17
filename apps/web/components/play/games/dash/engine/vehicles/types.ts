export type DashVehicleMode =
  | "cube"
  | "ship"
  | "ball"
  | "ufo"
  | "wave"
  | "robot";

export interface VehicleStepContext {
  playerX: number;
  playerY: number;
  playerVy: number;
  playerRotation: number;
  playerSize: number;
  isGrounded: boolean;
  wasGrounded: boolean;
  squashY: number;
  gravityDirection: 1 | -1;
  speedMultiplier: number;
  miniFlag: boolean;
  isHoldingJump: boolean;
  jumpBufferTimer: number;
  coyoteTimer: number;
  orbBufferArmed: boolean;
  robotHoldTimer: number;
  vx: number;
  silentMode: boolean;
  crashed: boolean;
  emitGroundJumpSfx: () => void;
  emitBallFlipSfx?: (dir: 1 | -1) => void;
  emitUfoHopSfx?: () => void;
  emitLandingDust: (x: number, y: number) => void;
}

export interface VehicleStrategy {
  readonly mode: DashVehicleMode;
  integrateVertical(ctx: VehicleStepContext, dt: number): void;
  postCollision(ctx: VehicleStepContext, dt: number): void;
}
