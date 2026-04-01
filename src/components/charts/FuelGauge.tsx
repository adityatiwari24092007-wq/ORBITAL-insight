import React from 'react';

interface Props {
  percent: number;
  isSelected?: boolean;
}

export function FuelGauge({ percent, isSelected = false }: Props) {
  let barColor = '#000080';
  if (percent < 20) barColor = '#cc6600';
  if (percent < 5) barColor = '#cc0000';

  const clamped = Math.max(0, Math.min(100, percent));

  return (
    <div className="flex items-center gap-1.5 w-full">
      <span
        style={{
          fontSize: '9px',
          color: isSelected ? '#aaaaff' : '#808080',
          fontFamily: '"Tahoma", Arial, sans-serif',
          flexShrink: 0,
          width: '22px',
        }}
      >
        Fuel
      </span>
      <div
        style={{
          flex: 1,
          height: '10px',
          background: '#ffffff',
          border: '1px solid #808080',
          boxShadow: 'inset 1px 1px 0 #404040',
          overflow: 'hidden',
          position: 'relative' as const,
        }}
      >
        <div
          style={{
            width: `${clamped}%`,
            height: '100%',
            background: barColor,
            transition: 'width 0.4s',
          }}
        />
      </div>
      <span
        style={{
          fontSize: '9px',
          fontFamily: '"Courier New", monospace',
          color: percent < 5
            ? '#cc0000'
            : (isSelected ? '#ffffff' : '#404040'),
          flexShrink: 0,
          width: '30px',
          textAlign: 'right' as const,
        }}
      >
        {percent.toFixed(0)}%
      </span>
    </div>
  );
}
