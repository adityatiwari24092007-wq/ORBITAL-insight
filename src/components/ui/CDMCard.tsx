import React from 'react';
import { ConjunctionDataMessage } from '../../physics';
import { AlertTriangle } from 'lucide-react';

interface Props {
  cdm: ConjunctionDataMessage;
  onClick: () => void;
}

export function CDMCard({ cdm, onClick }: Props) {
  let color = 'text-[#00ff88] border-[#00ff88]/20 bg-[#00ff88]/5';
  if (cdm.riskLevel === 'WARNING') color = 'text-[#ffaa00] border-[#ffaa00]/20 bg-[#ffaa00]/5';
  if (cdm.riskLevel === 'CRITICAL' || cdm.riskLevel === 'COLLISION') color = 'text-[#ff3344] border-[#ff3344]/30 bg-[#ff3344]/10';

  const tcaDate = new Date(cdm.tca);
  const timeStr = tcaDate.toISOString().substring(11, 19) + 'Z';

  return (
    <div 
      onClick={onClick}
      className={`p-3 rounded border cursor-pointer transition-colors ${color}`}
    >
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2 font-bold text-sm">
          <AlertTriangle size={14} />
          {cdm.satelliteId}
        </div>
        <span className="text-xs font-mono opacity-80">{timeStr}</span>
      </div>
      
      <div className="grid grid-cols-2 gap-2 text-xs font-mono opacity-90">
        <div>
          <span className="opacity-60 block text-[10px]">TARGET DEBRIS</span>
          {cdm.debrisId}
        </div>
        <div>
          <span className="opacity-60 block text-[10px]">MISS DISTANCE</span>
          {cdm.missDistance_km.toFixed(3)} km
        </div>
      </div>
    </div>
  );
}
