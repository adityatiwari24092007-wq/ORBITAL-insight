import React from 'react';
import { OrbitalObject } from '../../physics';
import { FuelGauge } from '../charts/FuelGauge';
import { CONSTANTS } from '../../physics';

interface Props {
  satellite: OrbitalObject;
  isSelected: boolean;
  onClick: () => void;
}

export function SatelliteCard({ satellite, isSelected, onClick }: Props) {
  const fuelPercent = ((satellite.fuelMass || 0) / CONSTANTS.INITIAL_FUEL_MASS) * 100;
  
  let statusColor = 'text-[#00d4ff]';
  if (satellite.status === 'MANEUVERING') statusColor = 'text-[#ffaa00]';
  if (satellite.status === 'DRIFTING') statusColor = 'text-[#ffff00]';
  if (satellite.status === 'EOL') statusColor = 'text-[#ff3344]';
  if (satellite.status === 'DEORBITED') statusColor = 'text-[#555566]';

  return (
    <div 
      onClick={onClick}
      className={`p-3 rounded border cursor-pointer transition-all duration-200 ${
        isSelected 
          ? 'bg-[#2a2a3e]/50 border-[#00d4ff] shadow-[0_0_10px_rgba(0,212,255,0.2)]' 
          : 'bg-[#1a1a2e]/30 border-[#2a2a3e] hover:border-[#555566]'
      }`}
    >
      <div className="flex justify-between items-center mb-2">
        <span className="font-mono text-sm font-bold text-[#e0e0e0]">{satellite.id}</span>
        <div className={`flex items-center gap-1.5 text-[10px] font-bold tracking-wider ${statusColor}`}>
          <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
          {satellite.status}
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-[#888899] mb-2 font-mono">
        <div>Alt: {Math.round(Math.sqrt(satellite.state.position.x**2 + satellite.state.position.y**2 + satellite.state.position.z**2) - CONSTANTS.RE)} km</div>
        <div>Drift: {satellite.nominalSlot ? Math.round(Math.sqrt(
          (satellite.state.position.x - satellite.nominalSlot.position.x)**2 +
          (satellite.state.position.y - satellite.nominalSlot.position.y)**2 +
          (satellite.state.position.z - satellite.nominalSlot.position.z)**2
        )) : 0} km</div>
      </div>
      
      <FuelGauge percent={fuelPercent} />
    </div>
  );
}
