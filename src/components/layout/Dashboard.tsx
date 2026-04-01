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
    <div
      className="flex flex-col h-screen w-screen overflow-hidden"
      style={{ background: '#d4d0c8', fontFamily: '"Tahoma", "MS Sans Serif", Arial, sans-serif' }}
    >
      {/* Win2K Title Bar */}
      <div className="win-titlebar shrink-0 select-none" style={{ height: '28px' }}>
        {/* Icon placeholder */}
        <svg width="16" height="16" viewBox="0 0 16 16" className="mr-2 shrink-0" style={{ imageRendering: 'pixelated' }}>
          <rect x="0" y="0" width="16" height="16" fill="#000080" />
          <circle cx="8" cy="8" r="5" fill="none" stroke="#00aaff" strokeWidth="1.5" />
          <circle cx="8" cy="8" r="1.5" fill="#00aaff" />
          <line x1="8" y1="3" x2="8" y2="1" stroke="#00aaff" strokeWidth="1" />
          <line x1="8" y1="13" x2="8" y2="15" stroke="#00aaff" strokeWidth="1" />
          <line x1="3" y1="8" x2="1" y2="8" stroke="#00aaff" strokeWidth="1" />
          <line x1="13" y1="8" x2="15" y2="8" stroke="#00aaff" strokeWidth="1" />
        </svg>
        <span style={{ fontSize: '12px', fontWeight: 'bold', letterSpacing: '0.02em' }}>
          OrbitalInsight — Satellite Conjunction Data Management System
        </span>
        <div className="flex items-center gap-1 ml-auto">
          {/* Win buttons */}
          <button className="win-btn" style={{ width: '16px', height: '14px', fontSize: '10px', padding: '0', minWidth: 0 }}>_</button>
          <button className="win-btn" style={{ width: '16px', height: '14px', fontSize: '10px', padding: '0', minWidth: 0 }}>□</button>
          <button className="win-btn" style={{ width: '16px', height: '14px', fontSize: '10px', padding: '0', minWidth: 0, background: '#d4d0c8' }}>✕</button>
        </div>
      </div>

      {/* Menu bar */}
      <TopBar />

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden" style={{ borderTop: '1px solid #808080' }}>
        {/* Left Panel */}
        <div
          className="shrink-0 flex flex-col overflow-hidden"
          style={{
            width: '280px',
            borderRight: '2px solid #808080',
            background: '#d4d0c8',
          }}
        >
          <LeftPanel />
        </div>

        {/* Main 3D/2D viewport */}
        <div
          className="flex-1 relative overflow-hidden"
          style={{
            borderTop: '1px solid #808080',
            borderLeft: '1px solid #808080',
            borderRight: '1px solid #ffffff',
            borderBottom: '1px solid #ffffff',
            margin: '2px',
            background: '#000000',
          }}
        >
          {/* Viewport label strip */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              background: '#000080',
              color: '#ffffff',
              fontSize: '11px',
              fontWeight: 'bold',
              padding: '1px 4px',
              zIndex: 10,
              fontFamily: '"Tahoma", Arial, sans-serif',
            }}
          >
            {viewMode === '3D' ? '3D ORBITAL VIEW' : '2D WORLD MAP'}
          </div>
          <div style={{ paddingTop: '18px', height: '100%' }}>
            {viewMode === '3D' ? <Scene /> : <Map2D />}
          </div>
        </div>

        {/* Right Panel */}
        <div
          className="shrink-0 flex flex-col overflow-hidden"
          style={{
            width: '260px',
            borderLeft: '2px solid #808080',
            background: '#d4d0c8',
          }}
        >
          <RightPanel />
        </div>
      </div>

      {/* Bottom Panel */}
      <div
        style={{
          height: '172px',
          borderTop: '2px solid #808080',
          background: '#d4d0c8',
          flexShrink: 0,
        }}
      >
        <BottomPanel />
      </div>
    </div>
  );
}
