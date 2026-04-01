import React from 'react';
import { useSimStore } from '../../store/useSimStore';
import { useSelectionStore } from '../../store/useSelectionStore';
import { SatelliteCard } from '../ui/SatelliteCard';
import { MetricsCard } from '../ui/MetricsCard';

export function LeftPanel() {
  const satellites = useSimStore((state) => state.satellites);
  const metrics = useSimStore((state) => state.metrics);
  const selectedSatelliteId = useSelectionStore((state) => state.selectedSatelliteId);
  const setSelectedSatellite = useSelectionStore((state) => state.setSelectedSatellite);

  return (
    <div className="flex flex-col h-full bg-[#12121a]/90 backdrop-blur border-r border-[#2a2a3e] w-80 shrink-0">
      <div className="p-4 border-b border-[#2a2a3e]">
        <h2 className="text-lg font-bold text-[#e0e0e0] mb-4 tracking-wide font-['Space_Grotesk']">FLEET STATUS</h2>
        
        <div className="grid grid-cols-2 gap-2 mb-4">
          <MetricsCard label="ACTIVE SATS" value={`${metrics.activeSatellites}/50`} />
          <MetricsCard label="UPTIME" value={`${(metrics.totalUptime * 100).toFixed(1)}%`} />
          <MetricsCard label="SAVES" value={metrics.collisionsAvoided.toString()} />
          <MetricsCard label="FUEL USED" value={`${metrics.totalFuelConsumed_kg.toFixed(2)}kg`} />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar">
        {satellites.map((sat) => (
          <SatelliteCard 
            key={sat.id} 
            satellite={sat} 
            isSelected={selectedSatelliteId === sat.id}
            onClick={() => setSelectedSatellite(sat.id)}
          />
        ))}
      </div>
    </div>
  );
}
