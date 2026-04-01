import React, { useEffect, useRef, useState } from 'react';
import { useSimStore } from '../../store/useSimStore';
import { useSelectionStore } from '../../store/useSelectionStore';
import { eciToGeodetic, GROUND_STATIONS } from '../../physics';

export function Map2D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const satellites = useSimStore((state) => state.satellites);
  const debris = useSimStore((state) => state.debris);
  const timestamp = useSimStore((state) => state.timestamp);
  const selectedSatelliteId = useSelectionStore((state) => state.selectedSatelliteId);
  const setSelectedSatellite = useSelectionStore((state) => state.setSelectedSatellite);

  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        setDimensions({
          width: entry.contentRect.width,
          height: entry.contentRect.height
        });
      }
    });
    observer.observe(containerRef.current);
    
    // Initial set
    setDimensions({
      width: containerRef.current.clientWidth,
      height: containerRef.current.clientHeight
    });
    
    return () => observer.disconnect();
  }, []);

  const time = new Date(timestamp);

  return (
    <div ref={containerRef} className="w-full h-full relative bg-[#000005] overflow-hidden">
      {/* Background Map Image */}
      <img 
        src="https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg" 
        alt="World Map" 
        className="absolute inset-0 w-full h-full object-fill opacity-30 grayscale"
      />
      
      {/* SVG Overlay */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none">
        {/* Debris */}
        {debris.map(deb => {
          if (!deb.state || !deb.state.position) return null;
          const geo = eciToGeodetic(deb.state.position, time);
          const x = ((geo.lon + 180) / 360) * dimensions.width;
          const y = ((90 - geo.lat) / 180) * dimensions.height;
          return (
            <circle key={deb.id} cx={x} cy={y} r={1} fill="#555566" opacity={0.6} />
          );
        })}

        {/* Ground Stations */}
        {GROUND_STATIONS.map(gs => {
          const x = ((gs.lon + 180) / 360) * dimensions.width;
          const y = ((90 - gs.lat) / 180) * dimensions.height;
          return (
            <g key={gs.id} transform={`translate(${x},${y})`}>
              <circle r={3} fill="#ffaa00" opacity={0.8} />
              <text y={-6} fill="#ffaa00" fontSize={9} textAnchor="middle" className="font-mono opacity-80">{gs.id}</text>
            </g>
          );
        })}

        {/* Satellites */}
        {satellites.map(sat => {
          if (sat.status === 'DEORBITED') return null;
          const geo = eciToGeodetic(sat.state.position, time);
          const x = ((geo.lon + 180) / 360) * dimensions.width;
          const y = ((90 - geo.lat) / 180) * dimensions.height;
          
          const isSelected = selectedSatelliteId === sat.id;
          let color = '#00d4ff';
          if (sat.status === 'MANEUVERING') color = '#ffaa00';
          if (sat.status === 'DRIFTING') color = '#ffff00';
          if (sat.status === 'EOL') color = '#ff3344';

          return (
            <g 
              key={sat.id} 
              transform={`translate(${x},${y})`}
              className="pointer-events-auto cursor-pointer"
              onClick={() => setSelectedSatellite(sat.id)}
            >
              {isSelected && (
                <circle r={12} fill="none" stroke={color} strokeWidth={1} className="animate-ping" />
              )}
              <circle r={isSelected ? 6 : 4} fill={color} />
              {isSelected && (
                <text y={-10} fill={color} fontSize={12} textAnchor="middle" className="font-mono font-bold">
                  {sat.id}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
