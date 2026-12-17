import {
  BALL_FLIP_VELOCITY,
  BALL_GRAVITY,
  BALL_ROT_DEG_PER_SEC,
  CEILING_Y,
  MAX_FALL_SPEED,
} from "../constants";
import type { VehicleStepContext, VehicleStrategy } from "./types";

export const ballVehicleStrategy: VehicleStrategy = {
  mode: "ball",

  integrateVertical(ctx: VehicleStepContext, dt: number): void {
    ctx.playerVy += BALL_GRAVITY * ctx.gravityDirection * dt;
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
      ctx.squashY = 0.88;
      ctx.emitLandingDust(
        ctx.playerX + ctx.playerSize * 0.5,
        ctx.gravityDirection === 1 ? ctx.playerY + ctx.playerSize : ctx.playerY
      );
    }
    ctx.squashY += (1 - ctx.squashY) * Math.min(1, dt * 18);

    // Ball flips gravity on discrete surface press (with subtle 45ms edge coyote grace)
    if (
      (ctx.isGrounded || (ctx.coyoteTimer > 0.035 && ctx.playerVy * ctx.gravityDirection >= 0)) &&
      ctx.jumpBufferTimer > 0
    ) {
      ctx.gravityDirection = ctx.gravityDirection === 1 ? -1 : 1;
      ctx.playerVy = BALL_FLIP_VELOCITY * ctx.gravityDirection;
      ctx.isGrounded = false;
      ctx.coyoteTimer = 0;
      ctx.jumpBufferTimer = 0;
      ctx.orbBufferArmed = false;
      ctx.squashY = 1.18;
      ctx.emitBallFlipSfx?.(ctx.gravityDirection);
    }

    ctx.playerRotation += BALL_ROT_DEG_PER_SEC * ctx.gravityDirection * dt;
  },
};
