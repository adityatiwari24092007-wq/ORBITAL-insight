import { Server } from 'socket.io';
import { globalState } from './state';
import { generateConstellation, generateDebris } from '../physics';
import { stepSimulation } from './engine';

export function setupSocket(io: Server) {
  // Initialize data
  const epoch = new Date();
  globalState.currentSimTime = epoch;
  
  const sats = generateConstellation(epoch);
  for (const sat of sats) globalState.addSatellite(sat);
  
  const debs = generateDebris(epoch, 10000); // 10k debris
  for (const deb of debs) globalState.addDebris(deb);

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
    
    const getMetrics = () => {
      let totalUptime = 0;
      let totalFuelConsumed_kg = 0;
      let activeSatellites = 0;
      let eolSatellites = 0;

      for (const sat of globalState.satellites.values()) {
        if (sat.status === 'NOMINAL' || sat.status === 'MANEUVERING') activeSatellites++;
        if (sat.status === 'EOL') eolSatellites++;
        
        const uptime = globalState.uptimeTracker.get(sat.id);
        if (uptime && uptime.totalTime > 0) {
          totalUptime += uptime.inSlotTime / uptime.totalTime;
        }
      }
      
      if (globalState.satellites.size > 0) {
        totalUptime /= globalState.satellites.size;
      }

      for (const m of globalState.executedManeuvers) {
        totalFuelConsumed_kg += m.fuelConsumed;
      }

      return {
        totalUptime,
        totalFuelConsumed_kg,
        collisionsAvoided: globalState.executedManeuvers.length,
        activeSatellites,
        eolSatellites
      };
    };

    const getDebrisToSend = () => {
      const cdmDebrisIds = new Set(globalState.activeCDMs.map(c => c.debrisId));
      const debrisArray = Array.from(globalState.debris.values());
      return debrisArray.filter((deb, index) => index < 2000 || cdmDebrisIds.has(deb.id));
    };

    // Send initial state
    socket.emit('state_update', {
      timestamp: globalState.currentSimTime.toISOString(),
      satellites: Array.from(globalState.satellites.values()),
      debris: getDebrisToSend(), // Send subset for initial load
      activeCDMs: globalState.activeCDMs,
      metrics: getMetrics(),
      isSimulating: globalState.isSimulating,
      timeScale: globalState.timeScale
    });
    
    socket.on('control_sim', (data: { action: 'play' | 'pause' | 'fast_forward' }) => {
      if (data.action === 'play') {
        globalState.isSimulating = true;
        globalState.timeScale = 10;
      } else if (data.action === 'pause') {
        globalState.isSimulating = false;
      } else if (data.action === 'fast_forward') {
        globalState.isSimulating = true;
        globalState.timeScale = 100;
      }
      io.emit('sim_status', {
        isSimulating: globalState.isSimulating,
        timeScale: globalState.timeScale
      });
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });
  
  // Broadcast loop (60 FPS for smooth visualization)
  const FPS = 60;
  const intervalMs = 1000 / FPS;

  setInterval(() => {
    if (globalState.isSimulating) {
      // Step the simulation by timeScale seconds per real second, divided by FPS
      stepSimulation(globalState.timeScale / FPS);
    }

    const getMetrics = () => {
      let totalUptime = 0;
      let totalFuelConsumed_kg = 0;
      let activeSatellites = 0;
      let eolSatellites = 0;

      for (const sat of globalState.satellites.values()) {
        if (sat.status === 'NOMINAL' || sat.status === 'MANEUVERING') activeSatellites++;
        if (sat.status === 'EOL') eolSatellites++;
        
        const uptime = globalState.uptimeTracker.get(sat.id);
        if (uptime && uptime.totalTime > 0) {
          totalUptime += uptime.inSlotTime / uptime.totalTime;
        }
      }
      
      if (globalState.satellites.size > 0) {
        totalUptime /= globalState.satellites.size;
      }

      for (const m of globalState.executedManeuvers) {
        totalFuelConsumed_kg += m.fuelConsumed;
      }

      return {
        totalUptime,
        totalFuelConsumed_kg,
        collisionsAvoided: globalState.executedManeuvers.length,
        activeSatellites,
        eolSatellites
      };
    };

    const getDebrisToSend = () => {
      const cdmDebrisIds = new Set(globalState.activeCDMs.map(c => c.debrisId));
      const debrisArray = Array.from(globalState.debris.values());
      return debrisArray.filter((deb, index) => index < 2000 || cdmDebrisIds.has(deb.id));
    };

    io.emit('state_update', {
      timestamp: globalState.currentSimTime.toISOString(),
      satellites: Array.from(globalState.satellites.values()),
      debris: getDebrisToSend(), 
      activeCDMs: globalState.activeCDMs,
      metrics: getMetrics(),
      isSimulating: globalState.isSimulating,
      timeScale: globalState.timeScale
    });
  }, intervalMs);
}
