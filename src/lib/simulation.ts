import { useState, useCallback, useRef, useEffect } from 'react';
import { SimulationState, SimulationParams, Debris, Drone, Point } from '../types';
import { INITIAL_STATE, INITIAL_PARAMS, DRONE_COLORS, DEBRIS_TYPES } from '../constants';
import { solveTSP, solveQuantumTSP, clusterDebris, getDistance } from './tsp';

export const useSimulation = (params: SimulationParams) => {
  const [state, setState] = useState<SimulationState>(INITIAL_STATE);
  const requestRef = useRef<number>(null);
  const lastTimeRef = useRef<number>(0);

  // Initialize simulation
  const resetSimulation = useCallback(() => {
    // Generate random debris
    const newDebris: Debris[] = [];
    for (let i = 0; i < 20; i++) {
        const typeObj = DEBRIS_TYPES[Math.floor(Math.random() * DEBRIS_TYPES.length)];
      newDebris.push({
        id: `d-${i}`,
        x: Math.random() * 800 + 50,
        y: Math.random() * 500 + 50,
        weight: typeObj.weight,
        type: typeObj.type as any,
        collected: false
      });
    }

    // Initialize drones and paths
    const clusters = clusterDebris(newDebris, params.droneCount);
    const newDrones: Drone[] = [];
    
    for (let i = 0; i < params.droneCount; i++) {
        const clusterPoints = clusters.get(i) || [];
        const solver = params.aiOptimization ? solveQuantumTSP : solveTSP;
        const path = solver({ x: 50, y: 50 }, clusterPoints);
        
        newDrones.push({
            id: `drone-${i}`,
            position: { x: 50, y: 50 },
            battery: 100,
            capacity: 0,
            maxCapacity: params.droneMaxCapacity,
            status: 'executing',
            path: path,
            targetIndex: 0,
            color: DRONE_COLORS[i % DRONE_COLORS.length],
            speed: 2
        });
    }

    setState({
      ...INITIAL_STATE,
      debris: newDebris,
      drones: newDrones,
      metrics: {
          ...INITIAL_STATE.metrics,
          totalDebris: newDebris.length
      }
    });
  }, [params]);

  const update = useCallback((time: number) => {
    if (lastTimeRef.current !== undefined) {
      const deltaTime = time - lastTimeRef.current;
      
      setState(prev => {
        if (!prev.isPlaying) return prev;

        const nextDrones = prev.drones.map(drone => {
          if (drone.status === 'idle' || drone.targetIndex >= drone.path.length) {
              return { ...drone, status: 'idle' };
          }
          
          if (drone.battery <= 0) {
              return { ...drone, status: 'idle', battery: 0 };
          }

          const target = drone.path[drone.targetIndex];
          const dx = target.x - drone.position.x;
          const dy = target.y - drone.position.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          // Apply weather effect (simplified wind impact)
          const windImpact = prev.weather.windSpeed * 0.1;
          const effectiveSpeed = Math.max(0.1, (drone.speed * prev.speed) - windImpact);
          
          if (dist < effectiveSpeed) {
              // Reached target
              const targetDebris = prev.debris.find(d => !d.collected && Math.abs(d.x - target.x) < 1 && Math.abs(d.y - target.y) < 1);
              
              const newCapacity = targetDebris ? drone.capacity + targetDebris.weight : drone.capacity;
              
              // If over capacity, return to base? (Simplified for now)
              const status = newCapacity >= drone.maxCapacity ? 'returning' : 'executing';

              return {
                  ...drone,
                  position: target,
                  targetIndex: drone.targetIndex + 1,
                  battery: Math.max(0, drone.battery - (dist * 0.05)),
                  capacity: newCapacity,
                  status: status
              };
          } else {
              // Move towards target
              const ratio = effectiveSpeed / dist;
              return {
                  ...drone,
                  position: {
                      x: drone.position.x + dx * ratio,
                      y: drone.position.y + dy * ratio
                  },
                  battery: Math.max(0, drone.battery - (effectiveSpeed * 0.1))
              };
          }
        });

        // Check for collected debris
        const nextDebris = prev.debris.map(d => {
            if (d.collected) return d;
            const isBeingCollected = nextDrones.some(dr => {
                const headTarget = dr.path[dr.targetIndex - 1];
                return headTarget && Math.abs(headTarget.x - d.x) < 1 && Math.abs(headTarget.y - d.y) < 1;
            });
            return isBeingCollected ? { ...d, collected: true } : d;
        });

        const collectedCount = nextDebris.filter(d => d.collected).length;
        const totalDist = prev.metrics.totalDistance + (prev.speed * 0.5);

        return {
          ...prev,
          drones: nextDrones,
          debris: nextDebris,
          metrics: {
              ...prev.metrics,
              collectedDebris: collectedCount,
              totalDistance: totalDist,
              simulationTime: prev.metrics.simulationTime + 1
          }
        };
      });
    }
    lastTimeRef.current = time;
    requestRef.current = requestAnimationFrame(update);
  }, []);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(update);
    return () => cancelAnimationFrame(requestRef.current!);
  }, [update]);

  const togglePlayback = () => setState(prev => ({ ...prev, isPlaying: !prev.isPlaying }));
  const setSpeed = (s: number) => setState(prev => ({ ...prev, speed: s }));

  return { state, setState, resetSimulation, togglePlayback, setSpeed };
};
