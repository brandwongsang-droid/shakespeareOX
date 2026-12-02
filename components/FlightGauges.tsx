import React from 'react';
import { FlightTelemetry } from '../types';

interface GaugeProps {
  label: string;
  value: number;
  max: number;
  unit: string;
  color?: string;
}

const CircularGauge: React.FC<GaugeProps> = ({ label, value, max, unit, color = "#C5A059" }) => {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const percentage = Math.min(Math.max(value / max, 0), 1);
  const strokeDashoffset = circumference - percentage * circumference;

  return (
    <div className="flex flex-col items-center justify-center p-2 relative">
      <div className="relative w-24 h-24 flex items-center justify-center">
        {/* Background Circle */}
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="48"
            cy="48"
            r={radius}
            stroke="#1e293b"
            strokeWidth="6"
            fill="transparent"
          />
          {/* Progress Circle */}
          <circle
            cx="48"
            cy="48"
            r={radius}
            stroke={color}
            strokeWidth="6"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute flex flex-col items-center">
          <span className="text-lg font-tech font-bold text-parchment">{Math.round(value)}</span>
          <span className="text-[10px] text-royal-gold/70">{unit}</span>
        </div>
      </div>
      <span className="mt-2 font-ornate text-xs text-royal-gold uppercase tracking-widest">{label}</span>
    </div>
  );
};

interface FlightGaugesProps {
  telemetry: FlightTelemetry;
}

const FlightGauges: React.FC<FlightGaugesProps> = ({ telemetry }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full bg-slate-900/40 p-4 border-y-2 border-royal-gold/20 backdrop-blur-sm">
      <CircularGauge 
        label="Ascension" 
        value={telemetry.altitude} 
        max={100000} 
        unit="Leagues" 
      />
      <CircularGauge 
        label="Haste" 
        value={telemetry.velocity} 
        max={5000} 
        unit="Knots" 
      />
      <CircularGauge 
        label="Promethean Fire" 
        value={telemetry.fuel} 
        max={100} 
        unit="%" 
        color={telemetry.fuel < 20 ? '#8C1C13' : '#C5A059'}
      />
      <CircularGauge 
        label="Heat" 
        value={telemetry.engineTemp} 
        max={1200} 
        unit="°C"
        color={telemetry.engineTemp > 1000 ? '#8C1C13' : '#C5A059'}
      />
    </div>
  );
};

export default FlightGauges;