import { CEILING_Y } from "../constants";
import type { VehicleStepContext, VehicleStrategy } from "./types";

export const waveVehicleStrategy: VehicleStrategy = {
  mode: "wave",

  integrateVertical(ctx: VehicleStepContext, dt: number): void {
    // Crisp 45° diagonal motion: vy = ±vx controlled by hold state and gravity
    const dir = ctx.isHoldingJump ? -ctx.gravityDirection : ctx.gravityDirection;
    ctx.playerVy = dir * ctx.vx;
    ctx.playerY += ctx.playerVy * dt;
    ctx.isGrounded = false;

    if (ctx.playerY + ctx.playerSize >= 0) {
      ctx.playerY = -ctx.playerSize;
      ctx.playerVy = 0;
      ctx.isGrounded = true;
    } else if (ctx.playerY <= CEILING_Y) {
      ctx.playerY = CEILING_Y;
      ctx.playerVy = 0;
      ctx.isGrounded = true;
    }
  },

  postCollision(ctx: VehicleStepContext, dt: number): void {
    const pitch = (Math.atan2(ctx.playerVy, ctx.vx) * 180) / Math.PI;
    ctx.playerRotation += (pitch - ctx.playerRotation) * Math.min(1, dt * 26);
    ctx.squashY += (1 - ctx.squashY) * Math.min(1, dt * 16);
  },
};
