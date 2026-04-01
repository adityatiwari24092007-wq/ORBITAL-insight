import { CONSTANTS } from './constants';
import { OrbitalObject, StateVector, Vec3 } from './types';
import { crossProduct, magnitude, scaleVec } from './math';

function keplerToEci(a: number, e: number, i: number, omega: number, w: number, nu: number): StateVector {
  const p = a * (1 - e * e);
  const r = p / (1 + e * Math.cos(nu));
  
  const r_pqw = {
    x: r * Math.cos(nu),
    y: r * Math.sin(nu),
    z: 0
  };
  
  const v_pqw = {
    x: Math.sqrt(CONSTANTS.MU / p) * -Math.sin(nu),
    y: Math.sqrt(CONSTANTS.MU / p) * (e + Math.cos(nu)),
    z: 0
  };
  
  const cos_omega = Math.cos(omega);
  const sin_omega = Math.sin(omega);
  const cos_w = Math.cos(w);
  const sin_w = Math.sin(w);
  const cos_i = Math.cos(i);
  const sin_i = Math.sin(i);
  
  const R11 = cos_omega * cos_w - sin_omega * sin_w * cos_i;
  const R12 = -cos_omega * sin_w - sin_omega * cos_w * cos_i;
  const R21 = sin_omega * cos_w + cos_omega * sin_w * cos_i;
  const R22 = -sin_omega * sin_w + cos_omega * cos_w * cos_i;
  const R31 = sin_w * sin_i;
  const R32 = cos_w * sin_i;
  
  const pos = {
    x: R11 * r_pqw.x + R12 * r_pqw.y,
    y: R21 * r_pqw.x + R22 * r_pqw.y,
    z: R31 * r_pqw.x + R32 * r_pqw.y
  };
  
  const vel = {
    x: R11 * v_pqw.x + R12 * v_pqw.y,
    y: R21 * v_pqw.x + R22 * v_pqw.y,
    z: R31 * v_pqw.x + R32 * v_pqw.y
  };
  
  return { position: pos, velocity: vel };
}

export function generateConstellation(epoch: Date): OrbitalObject[] {
  const satellites: OrbitalObject[] = [];
  const planes = 5;
  const satsPerPlane = 10;
  const a = 6778; // 400km altitude
  const e = 0.0005;
  
  let idCounter = 1;
  
  for (let p = 0; p < planes; p++) {
    const omega = (p * 360 / planes) * (Math.PI / 180);
    const i = (53 + (Math.random() * 4 - 2)) * (Math.PI / 180);
    
    for (let s = 0; s < satsPerPlane; s++) {
      const nu = (s * 360 / satsPerPlane) * (Math.PI / 180);
      const w = 0;
      
      const state = keplerToEci(a, e, i, omega, w, nu);
      
      satellites.push({
        id: `SAT-Alpha-${idCounter.toString().padStart(2, '0')}`,
        type: 'SATELLITE',
        state,
        epoch,
        mass: CONSTANTS.INITIAL_WET_MASS,
        fuelMass: CONSTANTS.INITIAL_FUEL_MASS,
        nominalSlot: { ...state }, // Initial state is nominal slot
        status: 'NOMINAL',
      });
      
      idCounter++;
    }
  }
  
  return satellites;
}

export function generateDebris(epoch: Date, count: number = 10000): OrbitalObject[] {
  const debris: OrbitalObject[] = [];
  
  for (let i = 0; i < count; i++) {
    const a = CONSTANTS.RE + 300 + Math.random() * 500;
    const e = Math.random() * 0.05;
    const inc = Math.random() * Math.PI;
    const omega = Math.random() * 2 * Math.PI;
    const w = Math.random() * 2 * Math.PI;
    const nu = Math.random() * 2 * Math.PI;
    
    const state = keplerToEci(a, e, inc, omega, w, nu);
    
    debris.push({
      id: `DEB-${(i + 1).toString().padStart(5, '0')}`,
      type: 'DEBRIS',
      state,
      epoch,
    });
  }
  
  // Seed some near-miss debris
  // We'll just put one right next to SAT-Alpha-01 for testing if needed
  
  return debris;
}
