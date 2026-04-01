import React from 'react';

export function FuelGauge({ percent }: { percent: number }) {
  let color = 'bg-[#00ff88]';
  if (percent < 20) color = 'bg-[#ffaa00]';
  if (percent < 5) color = 'bg-[#ff3344]';

  return (
    <div className="flex items-center gap-2 w-full">
      <div className="flex-1 h-1.5 bg-[#2a2a3e] rounded-full overflow-hidden">
        <div 
          className={`h-full ${color} transition-all duration-500`} 
          style={{ width: `${Math.max(0, Math.min(100, percent))}%` }}
        />
      </div>
      <span className={`text-[10px] font-mono ${percent < 5 ? 'text-[#ff3344] animate-pulse' : 'text-[#888899]'}`}>
        {percent.toFixed(1)}%
      </span>
    </div>
  );
}
