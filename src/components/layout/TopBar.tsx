import React from 'react';
import { useSimStore } from '../../store/useSimStore';
import { useSelectionStore } from '../../store/useSelectionStore';
import { Play, Pause, FastForward, Activity, AlertTriangle, CheckCircle } from 'lucide-react';

export function TopBar() {
  const timestamp = useSimStore((state) => state.timestamp);
  const isConnected = useSimStore((state) => state.isConnected);
  const activeCDMs = useSimStore((state) => state.activeCDMs);
  const isSimulating = useSimStore((state) => state.isSimulating);
  const timeScale = useSimStore((state) => state.timeScale);
  const viewMode = useSelectionStore((state) => state.viewMode);
  const setViewMode = useSelectionStore((state) => state.setViewMode);

  const time = new Date(timestamp);
  const timeString = time.toISOString().replace('T', ' ').substring(0, 23) + 'Z';

  const handleControl = async (action: 'play' | 'pause' | 'fast_forward') => {
    try {
      await fetch('/api/simulate/control', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      });
    } catch (e) {
      console.error('Failed to control simulation', e);
    }
  };

  return (
    <div className="h-14 border-b border-[#2a2a3e] bg-[#12121a] flex items-center justify-between px-4 shrink-0">
      <div className="flex items-center gap-4">
        <div className="font-['Orbitron'] text-xl font-bold tracking-wider text-[#00d4ff]">
          ORBITAL<span className="text-white">INSIGHT</span>
        </div>
        
        <div className="h-6 w-px bg-[#2a2a3e] mx-2" />
        
        <div className="font-mono text-lg font-medium tracking-tight text-[#e0e0e0]">
          {timeString}
        </div>
      </div>

      <div className="flex items-center gap-6">
        {/* Status Indicators */}
        <div className="flex items-center gap-3 text-sm">
          {activeCDMs.length > 0 ? (
            <div className="flex items-center gap-1.5 text-[#ffaa00]">
              <AlertTriangle size={16} />
              <span>{activeCDMs.length} Active CDMs</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-[#00ff88]">
              <CheckCircle size={16} />
              <span>System Nominal</span>
            </div>
          )}
          
          <div className="h-4 w-px bg-[#2a2a3e]" />
          
          <div className={`flex items-center gap-1.5 ${isConnected ? 'text-[#00d4ff]' : 'text-[#ff3344]'}`}>
            <Activity size={16} />
            <span>{isConnected ? 'Connected' : 'Disconnected'}</span>
          </div>
        </div>

        <div className="h-6 w-px bg-[#2a2a3e]" />

        {/* Controls */}
        <div className="flex items-center gap-2">
          <button 
            onClick={() => handleControl('pause')}
            className={`p-1.5 rounded transition-colors ${!isSimulating ? 'bg-[#2a2a3e] text-white' : 'text-[#888899] hover:bg-[#2a2a3e] hover:text-white'}`}
          >
            <Pause size={18} />
          </button>
          <button 
            onClick={() => handleControl('play')}
            className={`p-1.5 rounded transition-colors ${isSimulating && timeScale === 10 ? 'bg-[#2a2a3e] text-[#00d4ff]' : 'text-[#888899] hover:bg-[#2a2a3e] hover:text-[#00d4ff]'}`}
          >
            <Play size={18} />
          </button>
          <button 
            onClick={() => handleControl('fast_forward')}
            className={`p-1.5 rounded transition-colors ${isSimulating && timeScale === 100 ? 'bg-[#2a2a3e] text-[#00d4ff]' : 'text-[#888899] hover:bg-[#2a2a3e] hover:text-[#00d4ff]'}`}
          >
            <FastForward size={18} />
          </button>
        </div>

        <div className="h-6 w-px bg-[#2a2a3e]" />

        {/* View Toggle */}
        <div className="flex bg-[#0a0a0f] rounded border border-[#2a2a3e] p-0.5">
          <button 
            className={`px-3 py-1 text-xs font-medium rounded-sm transition-colors ${viewMode === '3D' ? 'bg-[#2a2a3e] text-white' : 'text-[#888899] hover:text-white'}`}
            onClick={() => setViewMode('3D')}
          >
            3D GLOBE
          </button>
          <button 
            className={`px-3 py-1 text-xs font-medium rounded-sm transition-colors ${viewMode === '2D' ? 'bg-[#2a2a3e] text-white' : 'text-[#888899] hover:text-white'}`}
            onClick={() => setViewMode('2D')}
          >
            2D MAP
          </button>
        </div>
      </div>
    </div>
  );
}
