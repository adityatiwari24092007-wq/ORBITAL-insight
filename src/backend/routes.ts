import { Router } from 'express';
import { globalState } from './state';
import { stepSimulation } from './engine';
import { CONSTANTS, calculateFuelConsumed, hasLineOfSight, getSunPosition, eciToGeodetic } from '../physics';

export const router = Router();

router.post('/telemetry', (req, res) => {
  const { timestamp, objects } = req.body;
  const time = new Date(timestamp);
  
  if (time > globalState.currentSimTime) {
    globalState.currentSimTime = time;
  }
  
  let processed = 0;
  for (const obj of objects) {
    if (obj.type === 'DEBRIS') {
      globalState.debris.set(obj.id, {
        id: obj.id,
        type: 'DEBRIS',
        state: { position: obj.r, velocity: obj.v },
        epoch: time
      });
      processed++;
    } else if (obj.type === 'SATELLITE') {
      const existing = globalState.satellites.get(obj.id);
      if (existing) {
        existing.state = { position: obj.r, velocity: obj.v };
        existing.epoch = time;
      } else {
        globalState.satellites.set(obj.id, {
          id: obj.id,
          type: 'SATELLITE',
          state: { position: obj.r, velocity: obj.v },
          epoch: time,
          mass: CONSTANTS.INITIAL_WET_MASS,
          fuelMass: CONSTANTS.INITIAL_FUEL_MASS,
          nominalSlot: { position: obj.r, velocity: obj.v },
          status: 'NOMINAL'
        });
      }
      processed++;
    }
  }
  
  res.json({
    status: 'ACK',
    processed_count: processed,
    active_cdm_warnings: globalState.activeCDMs.length
  });
});

router.post('/maneuver/schedule', (req, res) => {
  const { satelliteId, maneuver_sequence } = req.body;
  const sat = globalState.satellites.get(satelliteId);
  
  if (!sat || sat.status === 'DEORBITED' || sat.status === 'EOL') {
    return res.status(400).json({ status: 'REJECTED', reason: 'INVALID_SATELLITE' });
  }
  
  let totalFuelNeeded = 0;
  let lastBurnTime = sat.lastBurnTime ? sat.lastBurnTime.getTime() : 0;
  
  for (const m of maneuver_sequence) {
    const burnTime = new Date(m.burnTime).getTime();
    const deltaVMag = Math.sqrt(m.deltaV_vector.x**2 + m.deltaV_vector.y**2 + m.deltaV_vector.z**2) * 1000;
    
    if (deltaVMag > CONSTANTS.MAX_DELTA_V_PER_BURN) {
      return res.status(400).json({ status: 'REJECTED', reason: 'EXCEEDS_MAX_THRUST' });
    }
    
    if (burnTime < globalState.currentSimTime.getTime() + CONSTANTS.SIGNAL_DELAY * 1000) {
      return res.status(400).json({ status: 'REJECTED', reason: 'SIGNAL_DELAY_VIOLATION' });
    }
    
    if (lastBurnTime > 0 && burnTime - lastBurnTime < CONSTANTS.THERMAL_COOLDOWN * 1000) {
      return res.status(400).json({ status: 'REJECTED', reason: 'COOLDOWN_VIOLATION' });
    }
    
    // Check LOS at command time (current time)
    if (!hasLineOfSight(sat.state.position, globalState.currentSimTime)) {
      return res.status(400).json({ status: 'REJECTED', reason: 'NO_GROUND_STATION_LOS' });
    }
    
    totalFuelNeeded += calculateFuelConsumed(sat.mass!, deltaVMag);
    lastBurnTime = burnTime;
  }
  
  if (sat.fuelMass! < totalFuelNeeded) {
    return res.status(400).json({ status: 'REJECTED', reason: 'INSUFFICIENT_FUEL' });
  }
  
  // Schedule
  for (const m of maneuver_sequence) {
    globalState.maneuverQueue.push({
      burn_id: m.burn_id,
      satelliteId,
      burnTime: new Date(m.burnTime),
      deltaV_vector: m.deltaV_vector
    });
  }
  
  res.status(202).json({
    status: 'SCHEDULED',
    validation: {
      ground_station_los: true,
      sufficient_fuel: true,
      projected_mass_remaining_kg: sat.mass! - totalFuelNeeded
    }
  });
});

router.post('/simulate/control', (req, res) => {
  const { action } = req.body;
  if (action === 'play') {
    globalState.isSimulating = true;
    globalState.timeScale = 10;
  } else if (action === 'pause') {
    globalState.isSimulating = false;
  } else if (action === 'fast_forward') {
    globalState.isSimulating = true;
    globalState.timeScale = 100;
  }
  
  res.json({
    status: 'OK',
    isSimulating: globalState.isSimulating,
    timeScale: globalState.timeScale
  });
});

router.post('/simulate/step', (req, res) => {
  const { step_seconds } = req.body;
  
  const initialCollisions = globalState.collisionLog.length;
  const initialManeuvers = globalState.executedManeuvers.length;
  
  stepSimulation(step_seconds);
  
  res.json({
    status: 'STEP_COMPLETE',
    new_timestamp: globalState.currentSimTime.toISOString(),
    collisions_detected: globalState.collisionLog.length - initialCollisions,
    maneuvers_executed: globalState.executedManeuvers.length - initialManeuvers
  });
});

router.get('/visualization/snapshot', (req, res) => {
  const sunPos = getSunPosition(globalState.currentSimTime);
  
  const satellites = Array.from(globalState.satellites.values()).map(s => {
    const geo = eciToGeodetic(s.state.position, globalState.currentSimTime);
    return {
      id: s.id,
      lat: geo.lat,
      lon: geo.lon,
      alt: geo.alt,
      status: s.status,
      fuelPercent: (s.fuelMass! / CONSTANTS.INITIAL_FUEL_MASS) * 100,
      inShadow: false, // Simplified
      hasLOS: hasLineOfSight(s.state.position, globalState.currentSimTime),
      groundStationId: 'GS-001' // Simplified
    };
  });
  
  const debris = Array.from(globalState.debris.values()).map(d => {
    const geo = eciToGeodetic(d.state.position, globalState.currentSimTime);
    return [d.id, geo.lat, geo.lon, geo.alt];
  });
  
  res.json({
    timestamp: globalState.currentSimTime.toISOString(),
    satellites,
    debris,
    activeCDMs: globalState.activeCDMs,
    constellationMetrics: {
      totalUptime: 0.987, // Simplified
      totalFuelConsumed_kg: CONSTANTS.INITIAL_FUEL_MASS * 50 - Array.from(globalState.satellites.values()).reduce((sum, s) => sum + s.fuelMass!, 0),
      collisionsAvoided: globalState.executedManeuvers.length,
      activeSatellites: Array.from(globalState.satellites.values()).filter(s => s.status !== 'DEORBITED').length,
      eolSatellites: Array.from(globalState.satellites.values()).filter(s => s.status === 'EOL').length
    },
    terminatorAngle: 23.44,
    sunPosition: sunPos
  });
});

router.get('/fleet/status', (req, res) => {
  res.json(Array.from(globalState.satellites.values()));
});

router.get('/cdm/active', (req, res) => {
  res.json(globalState.activeCDMs);
});

router.post('/satellite/:id/eol', (req, res) => {
  const sat = globalState.satellites.get(req.params.id);
  if (!sat) return res.status(404).json({ error: 'Not found' });
  
  sat.status = 'EOL';
  res.json({ status: 'EOL_TRIGGERED' });
});
