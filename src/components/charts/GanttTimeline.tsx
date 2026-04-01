import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { useSimStore } from '../../store/useSimStore';

export function GanttTimeline() {
  const containerRef = useRef<HTMLDivElement>(null);
  const timestamp = useSimStore((state) => state.timestamp);
  const satellites = useSimStore((state) => state.satellites);

  useEffect(() => {
    if (!containerRef.current || satellites.length === 0) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;
    const margin = { top: 20, right: 20, bottom: 20, left: 100 };

    // Clear previous
    d3.select(containerRef.current).selectAll('*').remove();

    const svg = d3.select(containerRef.current)
      .append('svg')
      .attr('width', width)
      .attr('height', height);

    const currentTime = new Date(timestamp);
    const timeDomain = [
      new Date(currentTime.getTime() - 2 * 3600 * 1000), // -2 hours
      new Date(currentTime.getTime() + 6 * 3600 * 1000)  // +6 hours
    ];

    const xScale = d3.scaleTime()
      .domain(timeDomain)
      .range([margin.left, width - margin.right]);

    const activeSats = satellites.filter(s => s.status !== 'DEORBITED').slice(0, 10); // Show top 10 for performance
    
    const yScale = d3.scaleBand()
      .domain(activeSats.map(s => s.id))
      .range([margin.top, height - margin.bottom])
      .padding(0.2);

    // Background
    svg.append('rect')
      .attr('x', margin.left)
      .attr('y', margin.top)
      .attr('width', width - margin.left - margin.right)
      .attr('height', height - margin.top - margin.bottom)
      .attr('fill', '#ffffff');

    // Axes
    const xAxis = d3.axisBottom(xScale).ticks(8).tickFormat(d3.timeFormat('%H:%M'));
    svg.append('g')
      .attr('transform', `translate(0,${height - margin.bottom})`)
      .call(xAxis)
      .attr('color', '#808080')
      .selectAll('text')
      .attr('fill', '#000000')
      .style('font-family', '"Tahoma", Arial, sans-serif')
      .style('font-size', '10px');

    const yAxis = d3.axisLeft(yScale).tickSizeOuter(0);
    svg.append('g')
      .attr('transform', `translate(${margin.left},0)`)
      .call(yAxis)
      .attr('color', '#808080')
      .selectAll('text')
      .attr('fill', '#000000')
      .style('font-family', '"Courier New", monospace')
      .style('font-size', '10px');

    // Current time line (red dashed)
    svg.append('line')
      .attr('x1', xScale(currentTime))
      .attr('x2', xScale(currentTime))
      .attr('y1', margin.top)
      .attr('y2', height - margin.bottom)
      .attr('stroke', '#cc0000')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '4,4');

    // Grid lines
    svg.append('g')
      .attr('class', 'grid')
      .attr('transform', `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(xScale).tickSize(-(height - margin.top - margin.bottom)).tickFormat(() => ''))
      .attr('color', '#d0d0d0')
      .attr('stroke-opacity', 0.7);

  }, [timestamp, satellites]);

  return <div ref={containerRef} className="w-full h-full" />;
}
