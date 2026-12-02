import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Waypoint } from '../types';

const INITIAL_WAYPOINTS: Waypoint[] = [
  { id: '1', x: 50, y: 50, name: 'Verona Prime', type: 'planet' },
  { id: '2', x: 200, y: 150, name: 'The Tempest Nebula', type: 'void' },
  { id: '3', x: 350, y: 80, name: 'Illyria Station', type: 'star' },
  { id: '4', x: 400, y: 300, name: 'Arden Sector', type: 'planet' },
  { id: '5', x: 100, y: 250, name: 'Elsinore Outpost', type: 'star' },
];

const NavigationMap: React.FC = () => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [activeWaypoint, setActiveWaypoint] = useState<string | null>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    const width = svgRef.current.clientWidth;
    const height = svgRef.current.clientHeight;

    // Clear previous
    svg.selectAll("*").remove();

    // Background Grid (Celestial Latitude)
    const gridGroup = svg.append("g").attr("class", "grid");
    
    // Draw grid lines
    for (let i = 0; i < width; i += 50) {
      gridGroup.append("line")
        .attr("x1", i).attr("y1", 0)
        .attr("x2", i).attr("y2", height)
        .attr("stroke", "#C5A059")
        .attr("stroke-width", 0.5)
        .attr("opacity", 0.2);
    }
    for (let i = 0; i < height; i += 50) {
      gridGroup.append("line")
        .attr("x1", 0).attr("y1", i)
        .attr("x2", width).attr("y2", i)
        .attr("stroke", "#C5A059")
        .attr("stroke-width", 0.5)
        .attr("opacity", 0.2);
    }

    // Draw Ship Location (Center)
    svg.append("circle")
      .attr("cx", width / 2)
      .attr("cy", height / 2)
      .attr("r", 5)
      .attr("fill", "#C5A059")
      .attr("stroke", "#F3E5AB")
      .attr("stroke-width", 2);
    
    svg.append("circle")
      .attr("cx", width / 2)
      .attr("cy", height / 2)
      .attr("r", 20)
      .attr("fill", "none")
      .attr("stroke", "#C5A059")
      .attr("stroke-width", 1)
      .attr("opacity", 0.5)
      .attr("stroke-dasharray", "4 2");

    // Draw Waypoints
    const nodeGroup = svg.append("g");

    // Rescale data to fit container roughly
    const xScale = d3.scaleLinear().domain([0, 500]).range([20, width - 20]);
    const yScale = d3.scaleLinear().domain([0, 350]).range([20, height - 20]);

    // Connecting lines (Constellation style)
    const lineGenerator = d3.line<Waypoint>()
        .x(d => xScale(d.x))
        .y(d => yScale(d.y));

    nodeGroup.append("path")
      .datum(INITIAL_WAYPOINTS)
      .attr("d", lineGenerator)
      .attr("fill", "none")
      .attr("stroke", "#C5A059")
      .attr("stroke-width", 1)
      .attr("opacity", 0.3)
      .attr("stroke-dasharray", "2 4");

    const nodes = nodeGroup.selectAll("g")
      .data(INITIAL_WAYPOINTS)
      .enter()
      .append("g")
      .attr("transform", d => `translate(${xScale(d.x)},${yScale(d.y)})`)
      .style("cursor", "pointer")
      .on("click", (event, d) => setActiveWaypoint(d.name));

    // Outer glow for stars
    nodes.append("circle")
      .attr("r", d => d.type === 'star' ? 12 : 8)
      .attr("fill", d => d.type === 'star' ? '#F3E5AB' : d.type === 'planet' ? '#C5A059' : '#8C1C13')
      .attr("opacity", 0.2)
      .attr("class", "animate-pulse");

    // Inner core
    nodes.append("circle")
      .attr("r", d => d.type === 'star' ? 4 : 3)
      .attr("fill", "#F3E5AB");

    // Labels
    nodes.append("text")
      .attr("dy", 20)
      .attr("text-anchor", "middle")
      .text(d => d.name)
      .attr("fill", "#C5A059")
      .attr("font-size", "10px")
      .attr("font-family", "JetBrains Mono");

  }, []);

  return (
    <div className="flex flex-col h-full w-full border-2 border-royal-gold/30 bg-slate-900/50 backdrop-blur-sm relative overflow-hidden rounded-lg">
      <div className="absolute top-0 left-0 bg-royal-gold/20 px-3 py-1 rounded-br-lg border-r border-b border-royal-gold/30 z-10">
        <h3 className="text-sm font-tech tracking-widest text-royal-gold">CELESTIAL CHART</h3>
      </div>
      <svg ref={svgRef} className="w-full h-full" />
      {activeWaypoint && (
        <div className="absolute bottom-4 right-4 bg-deep-void/90 border border-royal-gold p-2 rounded shadow-lg max-w-[200px]">
           <p className="text-xs font-tech text-parchment">Target Lock:</p>
           <p className="text-sm font-ornate text-royal-gold">{activeWaypoint}</p>
        </div>
      )}
    </div>
  );
};

export default NavigationMap;