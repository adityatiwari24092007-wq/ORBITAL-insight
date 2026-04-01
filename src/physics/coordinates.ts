import { CONSTANTS } from './constants';
import { Vec3 } from './types';

export function getGMST(date: Date): number {
  const jd = date.getTime() / 86400000 + 2440587.5;
  const d = jd - 2451545.0;
  let gmst = 280.46061837 + 360.98564736629 * d;
  gmst = gmst % 360.0;
  if (gmst < 0) gmst += 360.0;
  return gmst * (Math.PI / 180.0);
}

export function eciToGeodetic(pos: Vec3, date: Date): { lat: number, lon: number, alt: number } {
  const gmst = getGMST(date);
  
  const x_ecef = pos.x * Math.cos(gmst) + pos.y * Math.sin(gmst);
  const y_ecef = -pos.x * Math.sin(gmst) + pos.y * Math.cos(gmst);
  const z_ecef = pos.z;
  
  const lon = Math.atan2(y_ecef, x_ecef) * (180 / Math.PI);
  const p = Math.sqrt(x_ecef * x_ecef + y_ecef * y_ecef);
  
  // Bowring's method for latitude
  const e2 = 0.00669437999014; // WGS84 first eccentricity squared
  const a = CONSTANTS.RE;
  const b = a * Math.sqrt(1 - e2);
  const ep2 = (a * a - b * b) / (b * b);
  
  const theta = Math.atan2(z_ecef * a, p * b);
  const latRad = Math.atan2(
    z_ecef + ep2 * b * Math.pow(Math.sin(theta), 3),
    p - e2 * a * Math.pow(Math.cos(theta), 3)
  );
  
  const lat = latRad * (180 / Math.PI);
  
  const N = a / Math.sqrt(1 - e2 * Math.pow(Math.sin(latRad), 2));
  const alt = p / Math.cos(latRad) - N;
  
  return { lat, lon, alt };
}

export function geodeticToEcef(lat: number, lon: number, alt: number): Vec3 {
  const latRad = lat * (Math.PI / 180);
  const lonRad = lon * (Math.PI / 180);
  const a = CONSTANTS.RE;
  const e2 = 0.00669437999014;
  
  const N = a / Math.sqrt(1 - e2 * Math.pow(Math.sin(latRad), 2));
  
  const x = (N + alt) * Math.cos(latRad) * Math.cos(lonRad);
  const y = (N + alt) * Math.cos(latRad) * Math.sin(lonRad);
  const z = (N * (1 - e2) + alt) * Math.sin(latRad);
  
  return { x, y, z };
}

export function ecefToEci(pos: Vec3, date: Date): Vec3 {
  const gmst = getGMST(date);
  
  const x = pos.x * Math.cos(-gmst) + pos.y * Math.sin(-gmst);
  const y = -pos.x * Math.sin(-gmst) + pos.y * Math.cos(-gmst);
  const z = pos.z;
  
  return { x, y, z };
}
