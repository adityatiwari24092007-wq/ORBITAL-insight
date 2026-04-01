import { Vec3 } from './types';
import { geodeticToEcef, ecefToEci } from './coordinates';
import { subVec, dotProduct, magnitude } from './math';

export interface GroundStation {
  id: string;
  name: string;
  lat: number;
  lon: number;
  alt_m: number;
  minElev_deg: number;
}

export const GROUND_STATIONS: GroundStation[] = [
  { id: 'GS-001', name: 'ISTRAC_Bengaluru', lat: 13.0333, lon: 77.5167, alt_m: 820, minElev_deg: 5.0 },
  { id: 'GS-002', name: 'Svalbard_Sat_Station', lat: 78.2297, lon: 15.4077, alt_m: 400, minElev_deg: 5.0 },
  { id: 'GS-003', name: 'Goldstone_Tracking', lat: 35.4266, lon: -116.8900, alt_m: 1000, minElev_deg: 10.0 },
  { id: 'GS-004', name: 'Punta_Arenas', lat: -53.1500, lon: -70.9167, alt_m: 30, minElev_deg: 5.0 },
  { id: 'GS-005', name: 'IIT_Delhi_Ground_Node', lat: 28.5450, lon: 77.1926, alt_m: 225, minElev_deg: 15.0 },
  { id: 'GS-006', name: 'McMurdo_Station', lat: -77.8463, lon: 166.6682, alt_m: 10, minElev_deg: 5.0 },
];

export function hasLineOfSight(satPosEci: Vec3, date: Date): boolean {
  for (const gs of GROUND_STATIONS) {
    const gsEcef = geodeticToEcef(gs.lat, gs.lon, gs.alt_m / 1000);
    const gsEci = ecefToEci(gsEcef, date);
    
    const rho = subVec(satPosEci, gsEci);
    const z_hat = { x: gsEci.x / magnitude(gsEci), y: gsEci.y / magnitude(gsEci), z: gsEci.z / magnitude(gsEci) };
    
    const elRad = Math.asin(dotProduct(rho, z_hat) / magnitude(rho));
    const elDeg = elRad * (180 / Math.PI);
    
    if (elDeg >= gs.minElev_deg) {
      return true;
    }
  }
  return false;
}
