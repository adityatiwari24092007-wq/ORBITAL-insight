import { CONSTANTS } from './constants';
import { StateVector, Vec3, ConjunctionDataMessage } from './types';
import { rk4Step } from './propagator';
import { distance, magnitude, subVec } from './math';

export function findTCA(satState: StateVector, debState: StateVector, startTime: Date, maxHorizonSeconds: number = 86400): { tca: Date, missDistance: number, relativeVelocity: number } | null {
  let currentSat = { ...satState };
  let currentDeb = { ...debState };
  let t = 0;
  const dt = 60; // 60s steps for coarse search
  
  let minDistance = distance(currentSat.position, currentDeb.position);
  let minT = 0;
  let minSatState = currentSat;
  let minDebState = currentDeb;
  
  let distanceIncreasing = false;
  let prevDistance = minDistance;

  while (t < maxHorizonSeconds) {
    currentSat = rk4Step(currentSat, dt);
    currentDeb = rk4Step(currentDeb, dt);
    t += dt;
    
    const d = distance(currentSat.position, currentDeb.position);
    
    if (d < minDistance) {
      minDistance = d;
      minT = t;
      minSatState = currentSat;
      minDebState = currentDeb;
      distanceIncreasing = false;
    } else if (d > prevDistance) {
      distanceIncreasing = true;
    }
    
    prevDistance = d;
    
    // If distance is increasing and we found a minimum, we can stop coarse search
    if (distanceIncreasing && t > minT + dt * 2) {
      break;
    }
  }
  
  // If the minimum distance is too large, don't bother refining
  if (minDistance > 50) return null; // 50km threshold

  // Refine using smaller steps around minT
  let refineSat = minSatState;
  let refineDeb = minDebState;
  
  // Go back one coarse step
  refineSat = rk4Step(minSatState, -dt);
  refineDeb = rk4Step(minDebState, -dt);
  
  let refineT = minT - dt;
  const refineDt = 1; // 1s steps
  
  let finalMinDistance = distance(refineSat.position, refineDeb.position);
  let finalMinT = refineT;
  let finalSatState = refineSat;
  let finalDebState = refineDeb;
  
  for (let i = 0; i < dt * 2; i++) {
    refineSat = rk4Step(refineSat, refineDt);
    refineDeb = rk4Step(refineDeb, refineDt);
    refineT += refineDt;
    
    const d = distance(refineSat.position, refineDeb.position);
    if (d < finalMinDistance) {
      finalMinDistance = d;
      finalMinT = refineT;
      finalSatState = refineSat;
      finalDebState = refineDeb;
    }
  }

  const tca = new Date(startTime.getTime() + finalMinT * 1000);
  const relVel = magnitude(subVec(finalSatState.velocity, finalDebState.velocity));

  return {
    tca,
    missDistance: finalMinDistance,
    relativeVelocity: relVel
  };
}
