import {
  CEILING_Y,
  UFO_GRAVITY,
  UFO_HOP_VELOCITY_MAG,
  UFO_MAX_VY,
} from "../constants";
import type { VehicleStepContext, VehicleStrategy } from "./types";

export const ufoVehicleStrategy: VehicleStrategy = {
  mode: "ufo",

  integrateVertical(ctx: VehicleStepContext, dt: number): void {
    ctx.playerVy += UFO_GRAVITY * ctx.gravityDirection * dt;
    ctx.playerVy = Math.max(-UFO_MAX_VY, Math.min(UFO_MAX_VY, ctx.playerVy));

    ctx.playerY += ctx.playerVy * dt;
    ctx.isGrounded = false;

    if (ctx.playerY + ctx.playerSize >= 0) {
      ctx.playerY = -ctx.playerSize;
      if (ctx.playerVy > 0) ctx.playerVy = 0;
      ctx.isGrounded = true;
    } else if (ctx.playerY <= CEILING_Y) {
      ctx.playerY = CEILING_Y;
      if (ctx.playerVy < 0) ctx.playerVy = 0;
      ctx.isGrounded = true;
    }
  },

  postCollision(ctx: VehicleStepContext, dt: number): void {
    // UFO hops cleanly on every discrete tap (floor OR mid-air!)
    if (ctx.jumpBufferTimer > 0) {
      ctx.playerVy = -UFO_HOP_VELOCITY_MAG * ctx.gravityDirection;
      ctx.isGrounded = false;
      ctx.jumpBufferTimer = 0;
      ctx.orbBufferArmed = false;
      ctx.squashY = 1.18;
      ctx.emitUfoHopSfx?.();
    }

    ctx.squashY += (1 - ctx.squashY) * Math.min(1, dt * 16);
    const pitch = Math.max(
      -26,
      Math.min(26, (ctx.playerVy / UFO_MAX_VY) * 26)
    );
    ctx.playerRotation += (pitch - ctx.playerRotation) * Math.min(1, dt * 16);
  },
};
