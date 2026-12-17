import { ballVehicleStrategy } from "./ball";
import { cubeVehicleStrategy } from "./cube";
import { robotVehicleStrategy } from "./robot";
import { shipVehicleStrategy } from "./ship";
import type { DashVehicleMode, VehicleStrategy } from "./types";
import { ufoVehicleStrategy } from "./ufo";
import { waveVehicleStrategy } from "./wave";

export type { DashVehicleMode, VehicleStepContext, VehicleStrategy } from "./types";

export const VEHICLE_STRATEGIES: Record<DashVehicleMode, VehicleStrategy> = {
  cube: cubeVehicleStrategy,
  ship: shipVehicleStrategy,
  ball: ballVehicleStrategy,
  ufo: ufoVehicleStrategy,
  wave: waveVehicleStrategy,
  robot: robotVehicleStrategy,
};
