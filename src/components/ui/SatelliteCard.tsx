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

  let ledColor = '#0000cc';
  let statusLabel = satellite.status;
  if (satellite.status === 'MANEUVERING') ledColor = '#cc6600';
  if (satellite.status === 'DRIFTING') ledColor = '#aaaa00';
  if (satellite.status === 'EOL') ledColor = '#cc0000';
  if (satellite.status === 'DEORBITED') ledColor = '#808080';

  const alt = Math.round(
    Math.sqrt(
      satellite.state.position.x ** 2 +
      satellite.state.position.y ** 2 +
      satellite.state.position.z ** 2
    ) - CONSTANTS.RE
  );

  const drift = satellite.nominalSlot
    ? Math.round(
        Math.sqrt(
          (satellite.state.position.x - satellite.nominalSlot.position.x) ** 2 +
          (satellite.state.position.y - satellite.nominalSlot.position.y) ** 2 +
          (satellite.state.position.z - satellite.nominalSlot.position.z) ** 2
        )
      )
    : 0;

  return (
    <div
      onClick={onClick}
      style={{
        cursor: 'pointer',
        padding: '3px 4px',
        background: isSelected ? '#000080' : 'transparent',
        color: isSelected ? '#ffffff' : '#000000',
        borderBottom: '1px solid #e0e0e0',
        fontFamily: '"Tahoma", "MS Sans Serif", Arial, sans-serif',
        fontSize: '11px',
        userSelect: 'none',
      }}
    >
      <div className="flex items-center justify-between" style={{ marginBottom: '2px' }}>
        <div className="flex items-center gap-1.5">
          <span
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: ledColor,
              border: '1px solid #404040',
              display: 'inline-block',
              flexShrink: 0,
            }}
          />
          <span style={{ fontWeight: 'bold', fontFamily: '"Courier New", monospace', fontSize: '11px' }}>
            {satellite.id}
          </span>
        </div>
        <span
          style={{
            fontSize: '9px',
            fontWeight: 'bold',
            color: isSelected ? '#ffffff' : ledColor,
            border: isSelected ? '1px solid #aaaaff' : '1px solid ' + ledColor,
            padding: '0 3px',
            borderRadius: '1px',
          }}
        >
          {statusLabel}
        </span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '0 8px',
          fontSize: '10px',
          fontFamily: '"Courier New", monospace',
          color: isSelected ? '#ccccff' : '#404040',
          marginBottom: '3px',
        }}
      >
        <div>Alt: {alt} km</div>
        <div>Drift: {drift} km</div>
      </div>

      <FuelGauge percent={fuelPercent} isSelected={isSelected} />
    </div>
  );
}
