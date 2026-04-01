import React from 'react';
import { useSimStore } from '../../store/useSimStore';
import { useSelectionStore } from '../../store/useSelectionStore';
import { CDMCard } from '../ui/CDMCard';
import { BullseyePlot } from '../charts/BullseyePlot';

export function RightPanel() {
  const activeCDMs = useSimStore((state) => state.activeCDMs);
  const selectedSatelliteId = useSelectionStore((state) => state.selectedSatelliteId);
  const setSelectedDebris = useSelectionStore((state) => state.setSelectedDebris);

  return (
    <div className="flex flex-col h-full bg-[#12121a]/90 backdrop-blur border-l border-[#2a2a3e] w-80 shrink-0">
      <div className="p-4 border-b border-[#2a2a3e]">
        <h2 className="text-lg font-bold text-[#e0e0e0] mb-2 tracking-wide font-['Space_Grotesk']">CONJUNCTIONS</h2>
        <div className="text-sm text-[#888899] mb-4">
          {activeCDMs.length} Active Warnings
        </div>
        
        <div className="space-y-2 max-h-64 overflow-y-auto custom-scrollbar">
          {activeCDMs.map((cdm) => (
            <CDMCard 
              key={cdm.id} 
              cdm={cdm} 
              onClick={() => setSelectedDebris(cdm.debrisId)}
            />
          ))}
          {activeCDMs.length === 0 && (
            <div className="text-center text-[#00ff88] py-4 text-sm border border-[#00ff88]/20 rounded bg-[#00ff88]/5">
              No active conjunctions detected.
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 p-4 flex flex-col">
        <h3 className="text-sm font-bold text-[#888899] mb-4 uppercase tracking-wider">Proximity Radar</h3>
        {selectedSatelliteId ? (
          <div className="flex-1 relative">
            <BullseyePlot satelliteId={selectedSatelliteId} />
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-sm text-[#555566] text-center px-4 border border-[#2a2a3e] border-dashed rounded">
            Select a satellite to view proximity radar
          </div>
        )}
      </div>
    </div>
  );
}
