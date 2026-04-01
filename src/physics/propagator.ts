import { CONSTANTS } from './constants';
import { StateVector, Vec3 } from './types';
import { addVec, scaleVec } from './math';

export function computeAcceleration(pos: Vec3): Vec3 {
  const r = Math.sqrt(pos.x * pos.x + pos.y * pos.y + pos.z * pos.z);
  const r2 = r * r;
  const r3 = r2 * r;
  const r5 = r2 * r3;
  const z2_over_r2 = (pos.z * pos.z) / r2;
  
  // Two-body gravitational acceleration
  const gravFactor = -CONSTANTS.MU / r3;
  
  // J2 perturbation factor
  const j2Factor = (3 * CONSTANTS.J2 * CONSTANTS.MU * CONSTANTS.RE * CONSTANTS.RE) / (2 * r5);
  
  return {
    x: gravFactor * pos.x + j2Factor * pos.x * (5 * z2_over_r2 - 1),
    y: gravFactor * pos.y + j2Factor * pos.y * (5 * z2_over_r2 - 1),
    z: gravFactor * pos.z + j2Factor * pos.z * (5 * z2_over_r2 - 3),
  };
}

export function rk4Step(state: StateVector, dt: number): StateVector {
  const k1_v = state.velocity;
  const k1_a = computeAcceleration(state.position);
  
  const pos2 = addVec(state.position, scaleVec(k1_v, dt / 2));
  const vel2 = addVec(state.velocity, scaleVec(k1_a, dt / 2));
  const k2_v = vel2;
  const k2_a = computeAcceleration(pos2);
  
  const pos3 = addVec(state.position, scaleVec(k2_v, dt / 2));
  const vel3 = addVec(state.velocity, scaleVec(k2_a, dt / 2));
  const k3_v = vel3;
  const k3_a = computeAcceleration(pos3);
  
  const pos4 = addVec(state.position, scaleVec(k3_v, dt));
  const vel4 = addVec(state.velocity, scaleVec(k3_a, dt));
  const k4_v = vel4;
  const k4_a = computeAcceleration(pos4);
  
  return {
    position: {
      x: state.position.x + (dt / 6) * (k1_v.x + 2 * k2_v.x + 2 * k3_v.x + k4_v.x),
      y: state.position.y + (dt / 6) * (k1_v.y + 2 * k2_v.y + 2 * k3_v.y + k4_v.y),
      z: state.position.z + (dt / 6) * (k1_v.z + 2 * k2_v.z + 2 * k3_v.z + k4_v.z),
    },
    velocity: {
      x: state.velocity.x + (dt / 6) * (k1_a.x + 2 * k2_a.x + 2 * k3_a.x + k4_a.x),
      y: state.velocity.y + (dt / 6) * (k1_a.y + 2 * k2_a.y + 2 * k3_a.y + k4_a.y),
      z: state.velocity.z + (dt / 6) * (k1_a.z + 2 * k2_a.z + 2 * k3_a.z + k4_a.z),
    },
  };
}
