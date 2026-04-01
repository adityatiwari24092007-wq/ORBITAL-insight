export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface StateVector {
  position: Vec3;   // km, ECI
  velocity: Vec3;   // km/s, ECI
}

export interface OrbitalObject {
  id: string;
  type: 'SATELLITE' | 'DEBRIS';
  state: StateVector;
  epoch: Date;                    // timestamp of last state update
  // Satellite-only fields:
  mass?: number;                  // current total mass (kg), starts at 550
  fuelMass?: number;              // current fuel mass (kg), starts at 50
  nominalSlot?: StateVector;      // assigned orbital slot reference
  status?: 'NOMINAL' | 'MANEUVERING' | 'DRIFTING' | 'EOL' | 'DEORBITED';
  lastBurnTime?: Date;            // for cooldown tracking
}

export interface ConjunctionDataMessage {
  id: string;
  satelliteId: string;
  debrisId: string;
  tca: Date;
  missDistance_km: number;
  relativeVelocity: number;
  riskLevel: 'SAFE' | 'WARNING' | 'CRITICAL' | 'COLLISION';
}

export interface ScheduledManeuver {
  burn_id: string;
  satelliteId: string;
  burnTime: Date;
  deltaV_vector: Vec3; // km/s, ECI
}

export interface ExecutedManeuver {
  burn_id: string;
  satelliteId: string;
  burnTime: Date;
  deltaV_vector: Vec3;
  fuelConsumed: number;
}

export interface CollisionEvent {
  satelliteId: string;
  debrisId: string;
  time: Date;
  missDistance_km: number;
}

export interface UptimeRecord {
  satelliteId: string;
  totalTime: number;
  inSlotTime: number;
}
