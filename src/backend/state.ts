import { OrbitalObject, ConjunctionDataMessage, ScheduledManeuver, ExecutedManeuver, CollisionEvent, UptimeRecord } from '../physics';

export class ConstellationState {
  satellites: Map<string, OrbitalObject> = new Map();
  debris: Map<string, OrbitalObject> = new Map();
  currentSimTime: Date = new Date();
  activeCDMs: ConjunctionDataMessage[] = [];
  maneuverQueue: ScheduledManeuver[] = [];
  executedManeuvers: ExecutedManeuver[] = [];
  collisionLog: CollisionEvent[] = [];
  uptimeTracker: Map<string, UptimeRecord> = new Map();
  isSimulating: boolean = false;
  timeScale: number = 10; // 10x real-time by default

  constructor() {}

  getSatellite(id: string): OrbitalObject | undefined {
    return this.satellites.get(id);
  }

  getDebris(id: string): OrbitalObject | undefined {
    return this.debris.get(id);
  }

  addSatellite(sat: OrbitalObject) {
    this.satellites.set(sat.id, sat);
    this.uptimeTracker.set(sat.id, { satelliteId: sat.id, totalTime: 0, inSlotTime: 0 });
  }

  addDebris(deb: OrbitalObject) {
    this.debris.set(deb.id, deb);
  }

  updateTime(newTime: Date) {
    this.currentSimTime = newTime;
  }
}

export const globalState = new ConstellationState();
