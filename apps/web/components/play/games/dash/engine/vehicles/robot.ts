import {
  CEILING_Y,
  GRAVITY,
  MAX_FALL_SPEED,
  ROBOT_HOLD_ACCEL,
  ROBOT_MIN_JUMP_MAG,
  ROBOT_THRUST_MAX_TIME,
} from "../constants";
import type { VehicleStepContext, VehicleStrategy } from "./types";

/**
 * Robot vehicle strategy:
 * - Ground jump only (no mid-air flappy jump).
 * - Variable jump height: quick tap ≈ 1.21 tiles; holding up to 0.35s reaches ≈ 3.04 tiles.
 */
export const robotVehicleStrategy: VehicleStrategy = {
  mode: "robot",

  integrateVertical(ctx: VehicleStepContext, dt: number): void {
    if (ctx.isHoldingJump && ctx.robotHoldTimer > 0 && !ctx.isGrounded) {
      const nextHold = Math.max(0, ctx.robotHoldTimer - dt);
      const thrustDt = ctx.robotHoldTimer - nextHold;
      ctx.robotHoldTimer = nextHold;
      ctx.playerVy += (GRAVITY - ROBOT_HOLD_ACCEL) * ctx.gravityDirection * thrustDt;
      const remDt = dt - thrustDt;
      if (remDt > 0) {
        ctx.playerVy += GRAVITY * ctx.gravityDirection * remDt;
      }
    } else {
      ctx.robotHoldTimer = 0;
      ctx.playerVy += GRAVITY * ctx.gravityDirection * dt;
    }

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
      ctx.robotHoldTimer = 0;
    } else if (ctx.gravityDirection === -1 && ctx.playerY <= CEILING_Y) {
      ctx.playerY = CEILING_Y;
      ctx.playerVy = 0;
      ctx.isGrounded = true;
      ctx.robotHoldTimer = 0;
    } else if (ctx.playerY < CEILING_Y - 120 || ctx.playerY > 120) {
      ctx.crashed = true;
    }
  },

  postCollision(ctx: VehicleStepContext, dt: number): void {
    if (!ctx.wasGrounded && ctx.isGrounded) {
      ctx.squashY = 0.84;
      ctx.robotHoldTimer = 0;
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
      ctx.playerVy = -ROBOT_MIN_JUMP_MAG * ctx.gravityDirection;
      ctx.isGrounded = false;
      ctx.coyoteTimer = 0;
      ctx.jumpBufferTimer = 0;
      ctx.orbBufferArmed = false;
      ctx.robotHoldTimer = ctx.isHoldingJump ? ROBOT_THRUST_MAX_TIME : 0;
      ctx.squashY = 1.18;
      ctx.emitGroundJumpSfx();
    }

    // Robot stays upright with a subtle forward jump lean
    const targetRot = ctx.isGrounded
      ? 0
      : Math.max(-18, Math.min(18, (ctx.playerVy / 900) * 14 * ctx.gravityDirection));
    ctx.playerRotation += (targetRot - ctx.playerRotation) * Math.min(1, dt * 18);
  },
};
