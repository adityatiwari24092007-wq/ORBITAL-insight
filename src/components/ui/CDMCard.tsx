import React from 'react';
import { ConjunctionDataMessage } from '../../physics';

interface Props {
  cdm: ConjunctionDataMessage;
  onClick: () => void;
}

export function CDMCard({ cdm, onClick }: Props) {
  let bg = '#f0fff0';
  let borderColor = '#00aa00';
  let textColor = '#006600';
  let ledColor = '#00bb00';

  if (cdm.riskLevel === 'WARNING') {
    bg = '#fffbe0';
    borderColor = '#cc8800';
    textColor = '#884400';
    ledColor = '#ffaa00';
  }
  if (cdm.riskLevel === 'CRITICAL' || cdm.riskLevel === 'COLLISION') {
    bg = '#fff0f0';
    borderColor = '#cc0000';
    textColor = '#880000';
    ledColor = '#ff0000';
  }

  const tcaDate = new Date(cdm.tca);
  const timeStr = tcaDate.toISOString().substring(11, 19) + 'Z';

  return (
    <div
      onClick={onClick}
      style={{
        cursor: 'pointer',
        padding: '4px 6px',
        background: bg,
        borderBottom: `1px solid ${borderColor}`,
        fontFamily: '"Tahoma", "MS Sans Serif", Arial, sans-serif',
        fontSize: '11px',
        color: textColor,
      }}
    >
      <div className="flex items-center justify-between" style={{ marginBottom: '3px' }}>
        <div className="flex items-center gap-1.5" style={{ fontWeight: 'bold' }}>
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
          ⚠ {cdm.satelliteId}
        </div>
        <span style={{ fontSize: '10px', fontFamily: '"Courier New", monospace', opacity: 0.8 }}>
          {timeStr}
        </span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '2px 8px',
          fontSize: '10px',
          fontFamily: '"Courier New", monospace',
        }}
      >
        <div>
          <span style={{ display: 'block', fontSize: '9px', opacity: 0.6, textTransform: 'uppercase' as const }}>
            Target
          </span>
          {cdm.debrisId}
        </div>
        <div>
          <span style={{ display: 'block', fontSize: '9px', opacity: 0.6, textTransform: 'uppercase' as const }}>
            Miss Dist
          </span>
          {cdm.missDistance_km.toFixed(3)} km
        </div>
      </div>
    </div>
  );
}
