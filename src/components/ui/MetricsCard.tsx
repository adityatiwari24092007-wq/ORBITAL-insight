import React from 'react';

interface Props {
  label: string;
  value: string | number;
}

export function MetricsCard({ label, value }: Props) {
  return (
    <div
      style={{
        background: '#ffffff',
        border: '1px solid #808080',
        boxShadow: 'inset 1px 1px 0 #404040, inset -1px -1px 0 #e0e0e0',
        padding: '3px 4px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '38px',
      }}
    >
      <span
        style={{
          fontSize: '9px',
          fontWeight: 'bold',
          color: '#808080',
          textTransform: 'uppercase' as const,
          letterSpacing: '0.05em',
          marginBottom: '2px',
          fontFamily: '"Tahoma", Arial, sans-serif',
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontSize: '14px',
          fontWeight: 'bold',
          color: '#000080',
          fontFamily: '"Courier New", monospace',
        }}
      >
        {value}
      </span>
    </div>
  );
}
