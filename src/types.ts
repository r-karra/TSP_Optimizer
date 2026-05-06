export interface Point {
  x: number;
  y: number;
}

export interface Debris extends Point {
  id: string;
  weight: number;
  collected: boolean;
  type: 'plastic' | 'metal' | 'glass' | 'organic';
}

export interface Drone {
  id: string;
  position: Point;
  battery: number; // 0 to 100
  capacity: number; // current weight carried
  maxCapacity: number;
  status: 'idle' | 'executing' | 'returning' | 'charging';
  path: Point[];
  targetIndex: number;
  color: string;
  speed: number;
}

export interface SimulationState {
  debris: Debris[];
  drones: Drone[];
  isPlaying: boolean;
  speed: number;
  weather: {
    windSpeed: number;
    windDirection: number; // degrees
  };
  metrics: {
    totalDebris: number;
    collectedDebris: number;
    totalDistance: number;
    simulationTime: number;
  };
}

export interface SimulationParams {
  droneCount: number;
  droneMaxCapacity: number;
  droneBatteryLife: number;
  weatherEnabled: boolean;
  aiOptimization: boolean;
}
