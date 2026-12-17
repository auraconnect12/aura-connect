import {
  CEILING_Y,
  GRAVITY,
  JUMP_ROTATION_DEG_PER_SEC,
  JUMP_VELOCITY_MAG,
  MAX_FALL_SPEED,
} from "../constants";
import type { VehicleStepContext, VehicleStrategy } from "./types";

export const cubeVehicleStrategy: VehicleStrategy = {
  mode: "cube",

  integrateVertical(ctx: VehicleStepContext, dt: number): void {
    ctx.playerVy += GRAVITY * ctx.gravityDirection * dt;
    if (ctx.gravityDirection === 1) {
      ctx.playerVy = Math.min(MAX_FALL_SPEED, ctx.playerVy);
    } else {
      ctx.playerVy = Math.max(-MAX_FALL_SPEED, ctx.playerVy);
    }

    ctx.playerY += ctx.playerVy * dt;
    ctx.isGrounded = false;

    if (ctx.gravityDirection === 1 && ctx.playerY + ctx.playerSize >= 0) {
      ctx.playerY = -ctx.playerSize;
      ctx.playerVy = 0;
      ctx.isGrounded = true;
    } else if (ctx.gravityDirection === -1 && ctx.playerY <= CEILING_Y) {
      ctx.playerY = CEILING_Y;
      ctx.playerVy = 0;
      ctx.isGrounded = true;
    } else if (ctx.playerY < CEILING_Y - 120 || ctx.playerY > 120) {
      ctx.crashed = true;
    }
  },

  postCollision(ctx: VehicleStepContext, dt: number): void {
    if (!ctx.wasGrounded && ctx.isGrounded) {
      ctx.squashY = 0.85;
      ctx.emitLandingDust(
        ctx.playerX + ctx.playerSize * 0.5,
        ctx.gravityDirection === 1 ? ctx.playerY + ctx.playerSize : ctx.playerY
      );
    }
    ctx.squashY += (1 - ctx.squashY) * Math.min(1, dt * 18);

    if (
      (ctx.isGrounded || (ctx.coyoteTimer > 0 && ctx.playerVy * ctx.gravityDirection >= 0)) &&
      (ctx.isHoldingJump || ctx.jumpBufferTimer > 0)
    ) {
      ctx.playerVy = -JUMP_VELOCITY_MAG * ctx.gravityDirection;
      ctx.isGrounded = false;
      ctx.coyoteTimer = 0;
      ctx.jumpBufferTimer = 0;
      ctx.orbBufferArmed = false;
      ctx.squashY = 1.15;
      ctx.emitGroundJumpSfx();
    }

    if (!ctx.isGrounded) {
      ctx.playerRotation +=
        JUMP_ROTATION_DEG_PER_SEC * ctx.gravityDirection * dt;
    } else {
      const snapped = Math.round(ctx.playerRotation / 90) * 90;
      ctx.playerRotation +=
        (snapped - ctx.playerRotation) * Math.min(1, dt * 28);
    }
  },
};
