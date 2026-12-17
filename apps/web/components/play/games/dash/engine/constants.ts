// ── Authentic Geometry Dash Tuned Physics Constants (Fixed 240Hz Sub-stepping) ──

export const TILE_SIZE = 44;
export const PLAYER_SIZE = 40;
export const MINI_SCALE = 0.6;
export const CEILING_ROW = 8.5;
export const CEILING_Y = -CEILING_ROW * TILE_SIZE; // -374px

export const FIXED_DT = 1 / 240;

// Canonical GD 1.0x speed = 10.386 grid units/sec
export const TILES_PER_SEC_NORMAL = 10.386;
export const BASE_SPEED_PX = TILES_PER_SEC_NORMAL * TILE_SIZE; // 456.984 px/s

export const DASH_SPEEDS = {
  slow: 0.807,
  normal: 1.0,
  fast: 1.243,
  very_fast: 1.502,
  extreme: 1.849,
} as const;

export type DashSpeedTier = keyof typeof DASH_SPEEDS;

export const GRAVITY = 3850; // px/s²
export const MAX_FALL_SPEED = 1150;
export const JUMP_VELOCITY_MAG = 865; // px/s -> 2.21-tile apex, 4.67-tile flat jump at 1.0x
export const PAD_VELOCITY_MAG = 1240; // px/s -> 4.54-tile apex
export const PAD_LOW_VELOCITY_MAG = 975; // px/s -> 2.81-tile crisp low hop
export const PAD_BLUE_VELOCITY_MAG = 620; // px/s -> 1.13-tile gravity-flip launch
export const PAD_RED_VELOCITY_MAG = 1480; // px/s -> ~6.46-tile high launch
export const ORB_VELOCITY_MAG = 855; // px/s -> 2.16-tile apex
export const ORB_PINK_VELOCITY_MAG = 640; // px/s -> 1.21-tile crisp low hop
export const ORB_SUPER_VELOCITY_MAG = 1190; // px/s -> 4.18-tile high vault
export const ORB_FLIP_VELOCITY_MAG = 620; // px/s -> 1.13-tile gravity-flip launch
export const ORB_GREEN_VELOCITY_MAG = 855; // px/s -> 2.16-tile gravity-flip + jump
export const ORB_BLACK_SLAM_MAG = 1150; // px/s -> rapid downward/floorward slam
export const ORB_DASH_DURATION = 0.24; // straight horizontal dash pulse (s)
export const ORB_TRIGGER_RADIUS = TILE_SIZE * 1.35; // 59.4 px
export const COIN_TRIGGER_RADIUS = 38; // 18px coin ring + 20px player half-size

// Robot (Variable-hold jump from ground: ~1.21t tap .. ~3.04t 0.35s hold)
export const ROBOT_MIN_JUMP_MAG = 640;
export const ROBOT_HOLD_ACCEL = 2350;
export const ROBOT_THRUST_MAX_TIME = 0.35;

// Aero Glider (Ship) physics
export const SHIP_GRAVITY = 1520;
export const SHIP_THRUST = 3250;
export const SHIP_MAX_VY = 590;

// Ball (Gravity-flip runner) physics
export const BALL_GRAVITY = 3650;
export const BALL_FLIP_VELOCITY = 220;
export const BALL_ROT_DEG_PER_SEC = 540;

// UFO (Mid-air hop flyer) physics
export const UFO_GRAVITY = 2650;
export const UFO_HOP_VELOCITY_MAG = 560;
export const UFO_MAX_VY = 780;

// Exact 180° rotation per single flat-ground jump
export const JUMP_ROTATION_DEG_PER_SEC =
  180 / ((2 * JUMP_VELOCITY_MAG) / GRAVITY);

// Practice & Transition constants
export const COYOTE_TIME_SEC = 0.08;
export const ORB_BUFFER_TIME_SEC = 0.135;
export const PRACTICE_RESPAWN_DELAY = 0.35;
export const SPEED_TRANSITION_DURATION = 0.12;
export const AUTO_CHECKPOINT_BARS = 4;

export function resolveSpeedMultiplierForPortal(
  portalType: string
): { multiplier: number; tier: DashSpeedTier; label: string } | null {
  switch (portalType) {
    case "portal_speed_slow":
      return { multiplier: DASH_SPEEDS.slow, tier: "slow", label: "SLOW · 0.81×" };
    case "portal_normal":
      return { multiplier: DASH_SPEEDS.normal, tier: "normal", label: "NORMAL · 1.00×" };
    case "portal_fast":
    case "portal_speed_fast":
      return { multiplier: DASH_SPEEDS.fast, tier: "fast", label: "FAST PORTAL · 1.24×" };
    case "portal_hyper":
    case "portal_speed_very_fast":
      return {
        multiplier: DASH_SPEEDS.very_fast,
        tier: "very_fast",
        label: "HYPER PORTAL · 1.50×",
      };
    case "portal_turbo":
    case "portal_speed_extreme":
      return {
        multiplier: DASH_SPEEDS.extreme,
        tier: "extreme",
        label: "EXTREME PORTAL · 1.85×",
      };
    default:
      return null;
  }
}
