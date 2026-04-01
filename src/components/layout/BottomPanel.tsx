import React from 'react';
import { GanttTimeline } from '../charts/GanttTimeline';

export function BottomPanel() {
  return (
    <div className="h-full flex flex-col bg-[#12121a]/90 backdrop-blur border-t border-[#2a2a3e]">
      <div className="px-4 py-2 border-b border-[#2a2a3e] flex justify-between items-center">
        <h2 className="text-sm font-bold text-[#e0e0e0] tracking-wide font-['Space_Grotesk'] uppercase">Maneuver Schedule</h2>
        <div className="flex gap-4 text-xs">
          <div className="flex items-center gap-1.5"><span className="w-3 h-3 bg-[#00d4ff] rounded-sm"></span>Evasion</div>
          <div className="flex items-center gap-1.5"><span className="w-3 h-3 bg-[#00ff88] rounded-sm"></span>Recovery</div>
          <div className="flex items-center gap-1.5"><span className="w-3 h-3 bg-[#ffaa00] rounded-sm"></span>Cooldown</div>
        </div>
      </div>
      <div className="flex-1 relative overflow-hidden">
        <GanttTimeline />
      </div>
    </div>
  );
}
