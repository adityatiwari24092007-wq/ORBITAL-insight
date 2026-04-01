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
    <div className="flex flex-col h-full overflow-hidden" style={{ background: '#d4d0c8' }}>
      {/* Section header */}
      <div
        className="win-panel-header shrink-0 flex items-center gap-2"
        style={{ background: '#d4d0c8', borderBottom: '2px solid #808080', padding: '4px 6px' }}
      >
        {/* Tiny satellite icon */}
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <rect x="6" y="0" width="2" height="14" fill="#000080" />
          <rect x="0" y="6" width="14" height="2" fill="#000080" />
          <rect x="5" y="5" width="4" height="4" fill="#000080" />
          <rect x="2" y="5" width="3" height="4" fill="#808080" />
          <rect x="9" y="5" width="3" height="4" fill="#808080" />
        </svg>
        <span style={{ fontWeight: 'bold', fontSize: '11px' }}>Fleet Status</span>
      </div>

      {/* Metrics group box */}
      <div className="shrink-0 p-2">
        <fieldset
          style={{
            border: '1px solid #808080',
            boxShadow: '1px 1px 0 #ffffff',
            padding: '4px 6px 6px',
            background: '#d4d0c8',
          }}
        >
          <legend
            style={{
              fontSize: '11px',
              fontWeight: 'bold',
              padding: '0 4px',
              color: '#000000',
            }}
          >
            System Metrics
          </legend>
          <div className="grid grid-cols-2 gap-1.5">
            <MetricsCard label="ACTIVE SATS" value={`${metrics.activeSatellites}/50`} />
            <MetricsCard label="UPTIME" value={`${(metrics.totalUptime * 100).toFixed(1)}%`} />
            <MetricsCard label="SAVES" value={metrics.collisionsAvoided.toString()} />
            <MetricsCard label="FUEL USED" value={`${metrics.totalFuelConsumed_kg.toFixed(1)}kg`} />
          </div>
        </fieldset>
      </div>

      {/* Satellite list label */}
      <div
        style={{
          background: '#000080',
          color: '#ffffff',
          fontSize: '11px',
          fontWeight: 'bold',
          padding: '2px 6px',
          borderBottom: '1px solid #000040',
          borderTop: '1px solid #0000cc',
          flexShrink: 0,
        }}
      >
        Satellite List ({satellites.length})
      </div>

      {/* List */}
      <div
        className="flex-1 overflow-y-auto custom-scrollbar"
        style={{
          background: '#ffffff',
          border: '1px solid #808080',
          boxShadow: 'inset 1px 1px 0 #404040',
          margin: '2px',
        }}
      >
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
