import React from 'react';
import { TopBar } from './TopBar';
import { LeftPanel } from './LeftPanel';
import { RightPanel } from './RightPanel';
import { BottomPanel } from './BottomPanel';
import { Scene } from '../three/Scene';
import { Map2D } from '../charts/Map2D';
import { useSelectionStore } from '../../store/useSelectionStore';

export function Dashboard() {
  const viewMode = useSelectionStore((state) => state.viewMode);

  return (
    <div className="flex flex-col h-screen w-screen bg-[#0a0a0f] text-[#e0e0e0] overflow-hidden font-sans">
      <TopBar />
      
      <div className="flex flex-1 overflow-hidden relative">
        {/* Left Panel - Fleet List */}
        <div className="w-80 border-r border-[#2a2a3e] bg-[#12121a]/80 backdrop-blur z-10 flex flex-col">
          <LeftPanel />
        </div>
        
        {/* Main Viewport */}
        <div className="flex-1 relative">
          {viewMode === '3D' ? (
            <Scene />
          ) : (
            <Map2D />
          )}
        </div>
        
        {/* Right Panel - CDM & Bullseye */}
        <div className="w-80 border-l border-[#2a2a3e] bg-[#12121a]/80 backdrop-blur z-10 flex flex-col">
          <RightPanel />
        </div>
      </div>
      
      {/* Bottom Panel - Gantt Timeline */}
      <div className="h-48 border-t border-[#2a2a3e] bg-[#12121a]/90 backdrop-blur z-10">
        <BottomPanel />
      </div>
    </div>
  );
}
