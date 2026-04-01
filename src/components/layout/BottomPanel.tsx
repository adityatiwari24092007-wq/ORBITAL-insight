import React from 'react';
import { GanttTimeline } from '../charts/GanttTimeline';

export function BottomPanel() {
  return (
    <div className="h-full flex flex-col" style={{ background: '#d4d0c8' }}>
      {/* Header strip */}
      <div
        className="shrink-0 flex items-center justify-between px-2"
        style={{
          height: '24px',
          background: '#d4d0c8',
          borderBottom: '1px solid #808080',
          boxShadow: 'inset 0 1px 0 #ffffff',
        }}
      >
        <div className="flex items-center gap-2">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <rect x="1" y="2" width="10" height="8" fill="none" stroke="#000080" strokeWidth="1" />
            <rect x="1" y="2" width="10" height="3" fill="#000080" />
            <line x1="4" y1="2" x2="4" y2="10" stroke="#808080" strokeWidth="0.5" />
            <line x1="7" y1="2" x2="7" y2="10" stroke="#808080" strokeWidth="0.5" />
          </svg>
          <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#000000' }}>
            Maneuver Schedule (Gantt Timeline)
          </span>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-3" style={{ fontSize: '10px', color: '#000000' }}>
          <div className="flex items-center gap-1">
            <span
              style={{
                width: '12px',
                height: '10px',
                background: '#000080',
                display: 'inline-block',
                border: '1px solid #404040',
              }}
            />
            Evasion
          </div>
          <div className="flex items-center gap-1">
            <span
              style={{
                width: '12px',
                height: '10px',
                background: '#006600',
                display: 'inline-block',
                border: '1px solid #404040',
              }}
            />
            Recovery
          </div>
          <div className="flex items-center gap-1">
            <span
              style={{
                width: '12px',
                height: '10px',
                background: '#cc6600',
                display: 'inline-block',
                border: '1px solid #404040',
              }}
            />
            Cooldown
          </div>
        </div>
      </div>

      {/* Timeline area */}
      <div
        className="flex-1 relative overflow-hidden"
        style={{
          background: '#ffffff',
          border: '1px solid #808080',
          boxShadow: 'inset 1px 1px 0 #404040',
          margin: '2px',
        }}
      >
        <GanttTimeline />
      </div>
    </div>
  );
}
