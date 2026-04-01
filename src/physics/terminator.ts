import { Vec3 } from './types';

export function getSunPosition(date: Date): Vec3 {
  const jd = date.getTime() / 86400000 + 2440587.5;
  const d = jd - 2451545.0;
  
  const L = (280.46 + 0.9856474 * d) % 360;
  const g = (357.528 + 0.9856003 * d) % 360;
  
  const L_rad = L * (Math.PI / 180);
  const g_rad = g * (Math.PI / 180);
  
  const lambda_sun = L + 1.915 * Math.sin(g_rad) + 0.020 * Math.sin(2 * g_rad);
  const lambda_rad = lambda_sun * (Math.PI / 180);
  
  const epsilon = 23.439 - 0.0000004 * d;
  const eps_rad = epsilon * (Math.PI / 180);
  
  const x = Math.cos(lambda_rad);
  const y = Math.cos(eps_rad) * Math.sin(lambda_rad);
  const z = Math.sin(eps_rad) * Math.sin(lambda_rad);
  
  // Scale to ~1 AU
  const au = 149597870.7;
  return { x: x * au, y: y * au, z: z * au };
}
