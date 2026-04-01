import { globalState } from './state';
import { rk4Step, OctreeNode, findTCA, CONSTANTS, distance, calculateFuelConsumed, addVec } from '../physics';

export function stepSimulation(stepSeconds: number) {
  const dtSat = 10;
  const dtDeb = 30;
  
  let t = 0;
  while (t < stepSeconds) {
    const currentStep = Math.min(dtSat, stepSeconds - t);
    
    // 1. Propagate satellites
    for (const [id, sat] of globalState.satellites) {
      if (sat.status === 'DEORBITED') continue;
      
      // Check for maneuvers in this window
      const maneuvers = globalState.maneuverQueue.filter(m => 
        m.satelliteId === id && 
        m.burnTime.getTime() >= globalState.currentSimTime.getTime() &&
        m.burnTime.getTime() < globalState.currentSimTime.getTime() + currentStep * 1000
      );
      
      for (const m of maneuvers) {
        // Execute maneuver
        const deltaVMag = Math.sqrt(m.deltaV_vector.x**2 + m.deltaV_vector.y**2 + m.deltaV_vector.z**2) * 1000; // m/s
        const fuelConsumed = calculateFuelConsumed(sat.mass!, deltaVMag);
        
        sat.state.velocity = addVec(sat.state.velocity, m.deltaV_vector);
        sat.mass! -= fuelConsumed;
        sat.fuelMass! -= fuelConsumed;
        sat.lastBurnTime = m.burnTime;
        
        globalState.executedManeuvers.push({
          burn_id: m.burn_id,
          satelliteId: id,
          burnTime: m.burnTime,
          deltaV_vector: m.deltaV_vector,
          fuelConsumed
        });
        
        sat.status = 'NOMINAL'; // Reset status after burn
        
        // Remove from queue
        globalState.maneuverQueue = globalState.maneuverQueue.filter(q => q.burn_id !== m.burn_id);
      }
      
      sat.state = rk4Step(sat.state, currentStep);
      
      // Add small random perturbation to simulate real-world drift
      if (Math.random() < 0.05) {
        sat.state.velocity.x += (Math.random() - 0.5) * 0.00001;
        sat.state.velocity.y += (Math.random() - 0.5) * 0.00001;
        sat.state.velocity.z += (Math.random() - 0.5) * 0.00001;
      }

      // Add small random chance of failure
      if (Math.random() < 0.00005) {
        sat.status = 'EOL';
      }

      sat.epoch = new Date(globalState.currentSimTime.getTime() + currentStep * 1000);
      
      // Update uptime
      const uptime = globalState.uptimeTracker.get(id)!;
      uptime.totalTime += currentStep;
      if (sat.nominalSlot) {
        sat.nominalSlot = rk4Step(sat.nominalSlot, currentStep);
        const drift = distance(sat.state.position, sat.nominalSlot.position);
        
        // Update status based on drift
        if (sat.status !== 'MANEUVERING' && sat.status !== 'EOL') {
          if (drift > CONSTANTS.STATION_KEEPING_RADIUS) {
            sat.status = 'DRIFTING';
          } else {
            sat.status = 'NOMINAL';
          }
        }

        if (drift <= CONSTANTS.STATION_KEEPING_RADIUS) {
          uptime.inSlotTime += currentStep;
        }
      }
    }
    
    // 2. Propagate debris (using larger steps if possible, but we'll use currentStep for simplicity here)
    for (const [id, deb] of globalState.debris) {
      deb.state = rk4Step(deb.state, currentStep);
      deb.epoch = new Date(globalState.currentSimTime.getTime() + currentStep * 1000);
    }
    
    globalState.currentSimTime = new Date(globalState.currentSimTime.getTime() + currentStep * 1000);
    t += currentStep;
    
    // 3. Conjunction Assessment (Octree)
    runConjunctionAssessment();
  }
}

function runConjunctionAssessment() {
  // Build Octree
  const bounds = { min: { x: -50000, y: -50000, z: -50000 }, max: { x: 50000, y: 50000, z: 50000 } };
  const octree = new OctreeNode(bounds);
  
  for (const deb of globalState.debris.values()) {
    octree.insert(deb);
  }
  
  const newCDMs = [];
  
  for (const sat of globalState.satellites.values()) {
    if (sat.status === 'DEORBITED') continue;
    
    // Coarse filter: 5000km radius
    const nearbyDebris = octree.queryRange(sat.state.position, 5000);
    
    for (const deb of nearbyDebris) {
      // Check immediate collision
      const dist = distance(sat.state.position, deb.state.position);
      if (dist < CONSTANTS.COLLISION_THRESHOLD) {
        globalState.collisionLog.push({
          satelliteId: sat.id,
          debrisId: deb.id,
          time: globalState.currentSimTime,
          missDistance_km: dist
        });
        sat.status = 'DEORBITED'; // Destroyed
        continue;
      }
      
      // Fine filter: TCA prediction
      const tcaResult = findTCA(sat.state, deb.state, globalState.currentSimTime, CONSTANTS.PREDICTION_HORIZON);
      if (tcaResult && tcaResult.missDistance < CONSTANTS.WARNING_THRESHOLD_YELLOW) {
        let riskLevel: 'SAFE' | 'WARNING' | 'CRITICAL' | 'COLLISION' = 'SAFE';
        if (tcaResult.missDistance < CONSTANTS.COLLISION_THRESHOLD) riskLevel = 'COLLISION';
        else if (tcaResult.missDistance < CONSTANTS.WARNING_THRESHOLD_RED) {
          riskLevel = 'CRITICAL';
          
          // Auto-schedule maneuver to avoid collision
          if (!globalState.maneuverQueue.some(m => m.satelliteId === sat.id)) {
            const timeToTCA = (tcaResult.tca.getTime() - globalState.currentSimTime.getTime()) / 1000;
            const burnDelay = Math.max(5, Math.min(600, timeToTCA - 30)); // Burn 30s before TCA, max 600s delay

            globalState.maneuverQueue.push({
              burn_id: `AUTO-${Date.now()}-${Math.random()}`,
              satelliteId: sat.id,
              burnTime: new Date(globalState.currentSimTime.getTime() + burnDelay * 1000),
              deltaV_vector: { x: 0.005, y: 0.005, z: 0.005 } // 5 m/s burn
            });
            sat.status = 'MANEUVERING';
          }
        }
        else if (tcaResult.missDistance < CONSTANTS.WARNING_THRESHOLD_YELLOW) riskLevel = 'WARNING';
        
        newCDMs.push({
          id: `CDM-${sat.id}-${deb.id}-${tcaResult.tca.getTime()}`,
          satelliteId: sat.id,
          debrisId: deb.id,
          tca: tcaResult.tca,
          missDistance_km: tcaResult.missDistance,
          relativeVelocity: tcaResult.relativeVelocity,
          riskLevel
        });
      }
    }
  }
  
  globalState.activeCDMs = newCDMs;
}
