import { Point, Debris } from "./types";

/**
 * Calculates Euclidean distance between two points
 */
export const getDistance = (p1: Point, p2: Point): number => {
  return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
};

/**
 * Basic Genetic Algorithm for TSP
 */
export const solveTSP = (start: Point, points: Point[]): Point[] => {
  if (points.length === 0) return [];
  
  // For simplicity in a real-time web app, we'll use a Nearest Neighbor approach 
  // as the base and let Gemini "optimize" it if requested, or just use 
  // a greedy approach since performance on the main thread is key.
  
  let unvisited = [...points];
  let current = start;
  const path: Point[] = [];
  
  while (unvisited.length > 0) {
    let nearestIndex = 0;
    let minDistance = getDistance(current, unvisited[0]);
    
    for (let i = 1; i < unvisited.length; i++) {
      const d = getDistance(current, unvisited[i]);
      if (d < minDistance) {
        minDistance = d;
        nearestIndex = i;
      }
    }
    
    current = unvisited[nearestIndex];
    path.push(current);
    unvisited.splice(nearestIndex, 1);
  }
  
  return path;
};

/**
 * Quantum-Inspired Simulated Annealing for TSP
 * Mimics Quantum Annealing by allowing "jumps" to worse states to avoid local minima
 */
export const solveQuantumTSP = (start: Point, points: Point[]): Point[] => {
  if (points.length < 4) return solveTSP(start, points);

  let currentPath = solveTSP(start, points);
  let bestPath = [...currentPath];
  
  const getPathDistance = (path: Point[]) => {
    let dist = getDistance(start, path[0]);
    for (let i = 0; i < path.length - 1; i++) {
      dist += getDistance(path[i], path[i+1]);
    }
    return dist;
  };

  let currentDist = getPathDistance(currentPath);
  let bestDist = currentDist;
  
  let temp = 100;
  const coolingRate = 0.99;
  const iterations = 500;

  for (let i = 0; i < iterations; i++) {
    const newPath = [...currentPath];
    const idx1 = Math.floor(Math.random() * newPath.length);
    const idx2 = Math.floor(Math.random() * newPath.length);
    
    // Swap two points
    [newPath[idx1], newPath[idx2]] = [newPath[idx2], newPath[idx1]];
    
    const newDist = getPathDistance(newPath);
    
    // If better, or if lucky (Quantum Tunneling Simulation)
    if (newDist < currentDist || Math.exp((currentDist - newDist) / temp) > Math.random()) {
      currentPath = newPath;
      currentDist = newDist;
      
      if (currentDist < bestDist) {
        bestPath = [...currentPath];
        bestDist = currentDist;
      }
    }
    
    temp *= coolingRate;
  }
  
  return bestPath;
};

/**
 * Clusters debris for multiple drones using K-means simplified
 */
export const clusterDebris = (debris: Debris[], k: number): Map<number, Debris[]> => {
  const clusters = new Map<number, Debris[]>();
  if (debris.length === 0) return clusters;
  
  // Initial centroids
  const centroids: Point[] = [];
  for (let i = 0; i < k; i++) {
    centroids.push(debris[Math.floor(Math.random() * debris.length)]);
  }
  
  // One pass of K-means is often enough for a stable simulation feel
  debris.forEach(d => {
    let bestDist = Infinity;
    let bestK = 0;
    centroids.forEach((c, i) => {
      const dist = getDistance(d, c);
      if (dist < bestDist) {
        bestDist = dist;
        bestK = i;
      }
    });
    
    if (!clusters.has(bestK)) clusters.set(bestK, []);
    clusters.get(bestK)!.push(d);
  });
  
  return clusters;
};
