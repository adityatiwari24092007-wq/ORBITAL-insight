import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { useSimStore } from '../../store/useSimStore';

export function BullseyePlot({ satelliteId }: { satelliteId: string }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;
    const size = Math.min(width, height);
    const radius = size / 2 - 20;

    d3.select(containerRef.current).selectAll('*').remove();

    const svg = d3.select(containerRef.current)
      .append('svg')
      .attr('width', width)
      .attr('height', height)
      .append('g')
      .attr('transform', `translate(${width / 2},${height / 2})`);

    // Background circle
    svg.append('circle')
      .attr('r', radius)
      .attr('fill', '#001800')
      .attr('stroke', '#004400')
      .attr('stroke-width', 1);

    // Rings
    const rings = [10, 100, 1000, 5000]; // km
    const rScale = d3.scaleLog()
      .domain([1, 5000])
      .range([0, radius])
      .clamp(true);

    rings.forEach(r => {
      svg.append('circle')
        .attr('r', rScale(r))
        .attr('fill', 'none')
        .attr('stroke', '#004400')
        .attr('stroke-width', 1)
        .attr('stroke-dasharray', '4,4');
      
      svg.append('text')
        .attr('x', 0)
        .attr('y', -rScale(r) - 2)
        .attr('text-anchor', 'middle')
        .attr('fill', '#00aa00')
        .attr('font-size', '9px')
        .attr('font-family', '"Courier New", monospace')
        .text(`${r}km`);
    });

    // Crosshairs
    svg.append('line').attr('x1', -radius).attr('x2', radius).attr('y1', 0).attr('y2', 0).attr('stroke', '#004400').attr('stroke-width', 1);
    svg.append('line').attr('x1', 0).attr('x2', 0).attr('y1', -radius).attr('y2', radius).attr('stroke', '#004400').attr('stroke-width', 1);

    // Center sat
    svg.append('circle')
      .attr('r', 4)
      .attr('fill', '#00ff88')
      .attr('stroke', '#ffffff')
      .attr('stroke-width', 1);

    const dotsGroup = svg.append('g');

    let animationFrameId: number;

    const updatePlot = () => {
      const state = useSimStore.getState();
      const activeCDMs = state.activeCDMs;
      const satellites = state.satellites;
      const debris = state.debris;

      const relevantCDMs = activeCDMs.filter(c => c.satelliteId === satelliteId);

      // Bind data
      const dots = dotsGroup.selectAll<SVGGElement, any>('.cdm-dot')
        .data(relevantCDMs, (d: any) => d.id);

      // Enter
      const dotsEnter = dots.enter()
        .append('g')
        .attr('class', 'cdm-dot');

      dotsEnter.append('circle')
        .attr('class', 'core-dot')
        .attr('r', 4)
        .attr('stroke', '#0a0a0f')
        .attr('stroke-width', 1);

      dotsEnter.append('circle')
        .attr('class', 'pulse-dot')
        .attr('r', 4)
        .attr('fill', 'none')
        .attr('stroke-width', 2)
        .style('opacity', 1);

      // Update
      const allDots = dotsEnter.merge(dots);

      allDots.each(function(d: any) {
        const sat = satellites.find(s => s.id === d.satelliteId);
        const deb = debris.find(deb => deb.id === d.debrisId);

        let x = 0;
        let y = 0;

        if (sat && deb && sat.state && deb.state) {
          // Calculate relative position
          const dx = deb.state.position.x - sat.state.position.x;
          const dy = deb.state.position.y - sat.state.position.y;
          const dz = deb.state.position.z - sat.state.position.z;
          
          const currentDist = Math.sqrt(dx*dx + dy*dy + dz*dz);
          
          // Project onto a 2D plane (XY plane relative to satellite)
          const angle = Math.atan2(dy, dx);
          const r = rScale(currentDist);
          
          x = Math.cos(angle) * r;
          y = Math.sin(angle) * r;
        }

        let color = '#00ff88';
        if (d.riskLevel === 'WARNING') color = '#ffaa00';
        if (d.riskLevel === 'CRITICAL' || d.riskLevel === 'COLLISION') color = '#ff3344';

        const group = d3.select(this);
        group.attr('transform', `translate(${x},${y})`);
        
        group.select('.core-dot').attr('fill', color);
        
        const pulse = group.select('.pulse-dot');
        if (d.riskLevel === 'CRITICAL' || d.riskLevel === 'COLLISION') {
          pulse.attr('stroke', color);
        } else {
          pulse.attr('stroke', 'none');
        }
      });

      // Exit
      dots.exit().remove();

      animationFrameId = requestAnimationFrame(updatePlot);
    };

    updatePlot();

    // Setup pulse animation separately
    const style = document.createElement('style');
    style.innerHTML = `
      @keyframes pulse-ring {
        0% { r: 4px; opacity: 1; }
        100% { r: 15px; opacity: 0; }
      }
      .pulse-dot[stroke]:not([stroke="none"]) {
        animation: pulse-ring 1s linear infinite;
      }
    `;
    document.head.appendChild(style);

    return () => {
      cancelAnimationFrame(animationFrameId);
      document.head.removeChild(style);
    };

  }, [satelliteId]);

  return <div ref={containerRef} className="w-full h-full" />;
}
