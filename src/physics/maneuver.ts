import { CONSTANTS } from './constants';
import { Vec3 } from './types';
import { magnitude, scaleVec, crossProduct, addVec } from './math';

export function rtnToEci(pos: Vec3, vel: Vec3, deltaV_rtn: Vec3): Vec3 {
  const rMag = magnitude(pos);
  const R_hat = scaleVec(pos, 1 / rMag);
  
  const hVec = crossProduct(pos, vel);
  const hMag = magnitude(hVec);
  const N_hat = scaleVec(hVec, 1 / hMag);
  
  const T_hat = crossProduct(N_hat, R_hat);
  
  return {
    x: R_hat.x * deltaV_rtn.x + T_hat.x * deltaV_rtn.y + N_hat.x * deltaV_rtn.z,
    y: R_hat.y * deltaV_rtn.x + T_hat.y * deltaV_rtn.y + N_hat.y * deltaV_rtn.z,
    z: R_hat.z * deltaV_rtn.x + T_hat.z * deltaV_rtn.y + N_hat.z * deltaV_rtn.z,
  };
}

export function calculateEvasionDeltaV(pos: Vec3, vel: Vec3, timeToTca: number, desiredMissDistance: number = 1.0): Vec3 {
  const a = magnitude(pos); // Approximate semi-major axis for near-circular LEO
  const n = Math.sqrt(CONSTANTS.MU / Math.pow(a, 3));
  
  // CW equation for along-track displacement
  // delta_x(t) = (2/n) * deltaV_T * (1 - cos(n*t))
  const denominator = 2 * (1 - Math.cos(n * timeToTca));
  
  let deltaV_T = 0;
  if (Math.abs(denominator) > 1e-6) {
    deltaV_T = (desiredMissDistance * n) / denominator;
  } else {
    // Fallback if time is too short or exactly 1 period
    deltaV_T = desiredMissDistance / timeToTca;
  }
  
  // Cap at max delta V
  if (Math.abs(deltaV_T) > CONSTANTS.MAX_DELTA_V_PER_BURN / 1000) {
    deltaV_T = Math.sign(deltaV_T) * (CONSTANTS.MAX_DELTA_V_PER_BURN / 1000);
  }
  
  const deltaV_rtn = { x: 0, y: deltaV_T, z: 0 };
  return rtnToEci(pos, vel, deltaV_rtn);
}
