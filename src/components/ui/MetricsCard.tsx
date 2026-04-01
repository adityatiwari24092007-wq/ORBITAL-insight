import React from 'react';

interface Props {
  label: string;
  value: string | number;
}

export function MetricsCard({ label, value }: Props) {
  return (
    <div className="bg-[#1a1a2e]/50 border border-[#2a2a3e] rounded p-2 flex flex-col justify-center items-center">
      <span className="text-[10px] text-[#888899] font-bold tracking-wider uppercase mb-1">{label}</span>
      <span className="text-lg font-mono font-bold text-[#e0e0e0]">{value}</span>
    </div>
  );
}
