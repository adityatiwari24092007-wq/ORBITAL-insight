import { CONSTANTS } from './constants';

export function calculateFuelConsumed(currentMass: number, deltaVMagnitude_ms: number): number {
  const ve = CONSTANTS.ISP * CONSTANTS.G0;  // 2941.995 m/s
  const massRatio = Math.exp(-deltaVMagnitude_ms / ve);
  const deltaM = currentMass * (1 - massRatio);
  return deltaM;  // kg consumed
}
