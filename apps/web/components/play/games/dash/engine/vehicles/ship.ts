import {
  CEILING_Y,
  SHIP_GRAVITY,
  SHIP_MAX_VY,
  SHIP_THRUST,
} from "../constants";
import type { VehicleStepContext, VehicleStrategy } from "./types";

export const shipVehicleStrategy: VehicleStrategy = {
  mode: "ship",

  integrateVertical(ctx: VehicleStepContext, dt: number): void {
    const accel = ctx.isHoldingJump
      ? -SHIP_THRUST * ctx.gravityDirection
      : SHIP_GRAVITY * ctx.gravityDirection;

    ctx.playerVy = Math.max(
      -SHIP_MAX_VY,
      Math.min(SHIP_MAX_VY, ctx.playerVy + accel * dt)
    );
    ctx.playerY += ctx.playerVy * dt;
    ctx.isGrounded = false;

    if (ctx.playerY + ctx.playerSize >= 0) {
      ctx.playerY = -ctx.playerSize;
      if (ctx.playerVy > 0) ctx.playerVy = 0;
    } else if (ctx.playerY <= CEILING_Y) {
      ctx.playerY = CEILING_Y;
      if (ctx.playerVy < 0) ctx.playerVy = 0;
    }
  },

  postCollision(ctx: VehicleStepContext, dt: number): void {
    const pitch = Math.max(
      -32,
      Math.min(32, (Math.atan2(ctx.playerVy, ctx.vx) * 180) / Math.PI)
    );
    ctx.playerRotation += (pitch - ctx.playerRotation) * Math.min(1, dt * 14);
    ctx.squashY += (1 - ctx.squashY) * Math.min(1, dt * 14);
  },
};
