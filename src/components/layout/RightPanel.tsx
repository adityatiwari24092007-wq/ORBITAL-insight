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
    <div className="flex flex-col h-full overflow-hidden" style={{ background: '#d4d0c8' }}>
      {/* Section header */}
      <div
        className="win-panel-header shrink-0 flex items-center gap-2"
        style={{ background: '#d4d0c8', borderBottom: '2px solid #808080', padding: '4px 6px' }}
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <circle cx="7" cy="7" r="6" fill="none" stroke="#cc0000" strokeWidth="1.5" />
          <circle cx="7" cy="7" r="3" fill="none" stroke="#cc0000" strokeWidth="1" />
          <circle cx="7" cy="7" r="1" fill="#cc0000" />
          <line x1="7" y1="1" x2="7" y2="13" stroke="#808080" strokeWidth="0.5" />
          <line x1="1" y1="7" x2="13" y2="7" stroke="#808080" strokeWidth="0.5" />
        </svg>
        <span style={{ fontWeight: 'bold', fontSize: '11px' }}>Conjunctions &amp; Radar</span>
      </div>

      {/* CDM list group */}
      <div className="shrink-0 p-2">
        <fieldset
          style={{
            border: '1px solid #808080',
            boxShadow: '1px 1px 0 #ffffff',
            padding: '4px 4px 6px',
            background: '#d4d0c8',
          }}
        >
          <legend style={{ fontSize: '11px', fontWeight: 'bold', padding: '0 4px' }}>
            Active Warnings ({activeCDMs.length})
          </legend>

          <div
            className="overflow-y-auto custom-scrollbar"
            style={{
              maxHeight: '200px',
              background: '#ffffff',
              border: '1px solid #808080',
              boxShadow: 'inset 1px 1px 0 #404040',
            }}
          >
            {activeCDMs.length === 0 ? (
              <div
                style={{
                  padding: '8px 6px',
                  fontSize: '11px',
                  color: '#007700',
                  background: '#f0fff0',
                  borderBottom: '1px solid #c0e0c0',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <span
                  style={{
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    background: '#00bb00',
                    border: '1px solid #404040',
                    display: 'inline-block',
                    flexShrink: 0,
                  }}
                />
                No active conjunctions detected.
              </div>
            ) : (
              activeCDMs.map((cdm) => (
                <CDMCard key={cdm.id} cdm={cdm} onClick={() => setSelectedDebris(cdm.debrisId)} />
              ))
            )}
          </div>
        </fieldset>
      </div>

      {/* Proximity Radar group */}
      <div className="flex-1 p-2 flex flex-col min-h-0">
        <fieldset
          className="flex flex-col flex-1 min-h-0"
          style={{
            border: '1px solid #808080',
            boxShadow: '1px 1px 0 #ffffff',
            padding: '4px',
            background: '#d4d0c8',
          }}
        >
          <legend style={{ fontSize: '11px', fontWeight: 'bold', padding: '0 4px' }}>
            Proximity Radar
          </legend>

          {selectedSatelliteId ? (
            <div
              className="flex-1 relative min-h-0"
              style={{
                background: '#000000',
                border: '1px solid #808080',
                boxShadow: 'inset 1px 1px 0 #404040',
              }}
            >
              <BullseyePlot satelliteId={selectedSatelliteId} />
            </div>
          ) : (
            <div
              className="flex-1 flex items-center justify-center text-center"
              style={{
                background: '#ffffff',
                border: '1px solid #808080',
                boxShadow: 'inset 1px 1px 0 #404040',
                color: '#808080',
                fontSize: '11px',
                padding: '8px',
              }}
            >
              Select a satellite from the<br />Fleet list to view radar
            </div>
          )}
        </fieldset>
      </div>
    </div>
  );
}
