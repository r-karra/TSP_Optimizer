import { SimulationParams, SimulationState } from "./types";

export const INITIAL_PARAMS: SimulationParams = {
  droneCount: 2,
  droneMaxCapacity: 50,
  droneBatteryLife: 10000, // units of distance
  weatherEnabled: true,
  aiOptimization: true,
};

export const INITIAL_STATE: SimulationState = {
  debris: [],
  drones: [],
  isPlaying: false,
  speed: 1,
  weather: {
    windSpeed: 5,
    windDirection: 45,
  },
  metrics: {
    totalDebris: 0,
    collectedDebris: 0,
    totalDistance: 0,
    simulationTime: 0,
  },
};

export const DRONE_COLORS = [
  '#3b82f6', // blue
  '#ef4444', // red
  '#10b981', // emerald
  '#f59e0b', // amber
  '#8b5cf6', // violet
];

export const DEBRIS_TYPES = [
  { type: 'plastic', color: '#60a5fa', weight: 5 },
  { type: 'metal', color: '#9ca3af', weight: 15 },
  { type: 'glass', color: '#34d399', weight: 10 },
  { type: 'organic', color: '#fbbf24', weight: 8 },
];
