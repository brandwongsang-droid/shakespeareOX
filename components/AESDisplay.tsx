import React, { useState, useEffect, useRef } from 'react';
import { AreaChart, Area, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// --- Types ---
type FlightStatus = 'OPTIMIZED' | 'ANALYZING' | 'INEFFICIENT' | 'NEGOTIATING';

interface Flight {
  id: string;
  callsign: string;
  type: string;
  lat: number;
  lon: number;
  heading: number;
  status: FlightStatus;
  efficiency: number; // 0-100%
  proposedStrategy?: {
    action: string;
    reasoning: string; // Generative text
    savings: string;
    confidence: number;
  };
}

interface InsightLog {
  id: string;
  text: string;
  timestamp: string;
  type: 'AI' | 'SYS';
}

// --- Mock Data ---
const MOCK_FLIGHTS: Flight[] = [
  { 
    id: '1', callsign: 'UAL234', type: 'B738', lat: 45, lon: 30, heading: 45, status: 'OPTIMIZED', efficiency: 98,
    proposedStrategy: { action: 'MAINTAIN', reasoning: 'Current trajectory optimal via Jetstream Alpha.', savings: '0%', confidence: 0.99 }
  },
  { 
    id: '2', callsign: 'N882KA', type: 'C172', lat: 60, lon: 60, heading: 120, status: 'INEFFICIENT', efficiency: 72,
    proposedStrategy: { action: 'CLIMB FL095', reasoning: 'Detected 15kt tailwind shear at 9,500ft. Current altitude suffers 5kt headwind component.', savings: '12% Fuel', confidence: 0.88 }
  },
  { 
    id: '3', callsign: 'GHOST-1', type: 'F-35', lat: 20, lon: 80, heading: 270, status: 'OPTIMIZED', efficiency: 100 
  },
  { 
    id: '4', callsign: 'DAL899', type: 'A321', lat: 75, lon: 25, heading: 180, status: 'ANALYZING', efficiency: 85 
  },
];

// --- Subcomponents ---

const NeuralMapOverlay = () => (
    <div className="absolute inset-0 pointer-events-none opacity-30">
        <svg className="w-full h-full">
            <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#10b981" strokeWidth="0.5"/>
                </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
    </div>
);

export default function AESDisplay() {
  const [flights, setFlights] = useState<Flight[]>(MOCK_FLIGHTS);
  const [selectedId, setSelectedId] = useState<string | null>('2'); // Default select the inefficient one
  const [aiLogs, setAiLogs] = useState<InsightLog[]>([]);
  const [optimizationScore, setOptimizationScore] = useState(82);
  const [computing, setComputing] = useState(false);

  // Simulation Loop
  useEffect(() => {
    const interval = setInterval(() => {
        setFlights(prev => prev.map(f => ({
            ...f,
            lat: (f.lat + Math.sin(f.heading) * 0.05 + 100) % 100,
            lon: (f.lon + Math.cos(f.heading) * 0.05 + 100) % 100,
            status: f.status === 'ANALYZING' && Math.random() > 0.95 ? 'OPTIMIZED' : f.status
        })));

        if (Math.random() > 0.95) {
            setOptimizationScore(prev => Math.min(100, prev + 0.1));
        }
    }, 100);
    return () => clearInterval(interval);
  }, []);

  const handleOptimize = (id: string) => {
      setComputing(true);
      setAiLogs(prev => [{ id: Date.now().toString(), text: `Analyzing telemetry for ${id}...`, timestamp: new Date().toLocaleTimeString(), type: 'SYS' }, ...prev]);
      
      setTimeout(() => {
          setFlights(prev => prev.map(f => f.id === id ? { ...f, status: 'NEGOTIATING' } : f));
          setAiLogs(prev => [{ id: Date.now().toString(), text: `Generative Strategy deployed to ${id}. Waiting for pilot ack.`, timestamp: new Date().toLocaleTimeString(), type: 'AI' }, ...prev]);
          setComputing(false);
      }, 1500);
  };

  const selectedFlight = flights.find(f => f.id === selectedId);

  return (
    <div className="h-full w-full bg-[#030712] text-slate-200 font-sans flex flex-col overflow-hidden relative">
        
        {/* Header */}
        <div className="h-16 bg-[#0b101b] border-b border-emerald-900/50 flex items-center justify-between px-6 z-20 shadow-lg">
            <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-emerald-900/20 border border-emerald-500/30 rounded flex items-center justify-center relative overflow-hidden">
                    <i className="bi bi-cpu-fill text-emerald-400 text-xl relative z-10"></i>
                    <div className="absolute inset-0 bg-emerald-500/20 animate-pulse"></div>
                </div>
                <div>
                    <h1 className="text-lg font-bold text-white tracking-widest uppercase">AES <span className="text-emerald-500">Neural Core</span></h1>
                    <div className="text-[10px] text-emerald-600 font-mono tracking-wider">AI-FIRST EFFICIENCY SURVEILLANCE</div>
                </div>
            </div>
            
            <div className="flex items-center gap-8">
                <div className="flex flex-col items-end">
                    <span className="text-[9px] text-slate-500 uppercase tracking-widest">Global Optimization</span>
                    <span className="text-2xl font-mono font-bold text-white">{optimizationScore.toFixed(1)}%</span>
                </div>
                <div className="flex flex-col items-end">
                    <span className="text-[9px] text-slate-500 uppercase tracking-widest">Active Models</span>
                    <span className="text-xs font-bold text-emerald-400">GEMINI-PRO-VISION // AERONET</span>
                </div>
            </div>
        </div>

        <div className="flex-1 flex overflow-hidden relative z-10">
            
            {/* Left: Generative Insights */}
            <div className="w-80 bg-[#06080f] border-r border-emerald-900/20 flex flex-col z-20">
                <div className="p-4 border-b border-emerald-900/20 bg-[#0b101b]">
                    <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                        <i className="bi bi-chat-square-quote-fill"></i>
                        Generative Insights
                    </h3>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {/* Active Analysis Card */}
                    {selectedFlight?.proposedStrategy ? (
                        <div className="bg-emerald-900/10 border border-emerald-500/30 rounded-lg p-4 relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500"></div>
                            <div className="flex justify-between items-start mb-3">
                                <span className="text-sm font-bold text-white">{selectedFlight.callsign}</span>
                                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-mono">
                                    {(selectedFlight.proposedStrategy.confidence * 100).toFixed(0)}% CONF
                                </span>
                            </div>
                            <div className="text-xs text-slate-300 font-mono leading-relaxed mb-3">
                                <span className="text-emerald-500 font-bold">{">"}</span> {selectedFlight.proposedStrategy.reasoning}
                            </div>
                            <div className="flex justify-between items-center bg-black/40 p-2 rounded">
                                <span className="text-[10px] text-slate-400 uppercase">Projected Gain</span>
                                <span className="text-sm font-bold text-emerald-400">{selectedFlight.proposedStrategy.savings}</span>
                            </div>
                            <button 
                                onClick={() => handleOptimize(selectedFlight.id)}
                                disabled={selectedFlight.status === 'NEGOTIATING' || selectedFlight.status === 'OPTIMIZED'}
                                className={`mt-3 w-full py-2 rounded text-xs font-bold uppercase transition-all flex justify-center items-center gap-2
                                    ${selectedFlight.status === 'NEGOTIATING' ? 'bg-emerald-900/30 text-emerald-500 cursor-wait' : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/50'}`}
                            >
                                {computing ? <i className="bi bi-arrow-repeat animate-spin"></i> : <i className="bi bi-lightning-charge-fill"></i>}
                                {selectedFlight.status === 'NEGOTIATING' ? 'Negotiating...' : 'Execute Strategy'}
                            </button>
                        </div>
                    ) : (
                        <div className="text-center py-10 text-slate-600 italic text-xs">Select a flight to generate insights</div>
                    )}

                    {/* Log Stream */}
                    <div className="border-t border-white/5 pt-4">
                        <h4 className="text-[10px] text-slate-500 uppercase mb-2">Decision Log</h4>
                        <div className="space-y-2">
                            {aiLogs.map(log => (
                                <div key={log.id} className="text-[10px] font-mono opacity-80 flex gap-2">
                                    <span className="text-slate-500">{log.timestamp}</span>
                                    <span className={log.type === 'AI' ? 'text-emerald-300' : 'text-slate-300'}>{log.text}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Center: Optimization Map */}
            <div className="flex-1 relative bg-[#020408] overflow-hidden group">
                <NeuralMapOverlay />
                
                {/* Proposed Trajectories (Ghost Lines) */}
                {flights.filter(f => f.status === 'INEFFICIENT').map(f => (
                    <svg key={`ghost-${f.id}`} className="absolute inset-0 w-full h-full pointer-events-none z-0 opacity-50">
                        <path 
                            d={`M ${f.lon}% ${f.lat}% Q ${f.lon + 10}% ${f.lat - 10}% ${f.lon + 20}% ${f.lat}%`} 
                            fill="none" 
                            stroke="#10b981" 
                            strokeWidth="1" 
                            strokeDasharray="4 4" 
                            className="animate-pulse"
                        />
                        <text x={`${f.lon + 10}%`} y={`${f.lat - 10}%`} fill="#10b981" fontSize="8" fontFamily="monospace">AI OPTIMAL</text>
                    </svg>
                ))}

                {/* Flights */}
                {flights.map(f => (
                    <div 
                        key={f.id}
                        className={`absolute flex flex-col items-center transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-300
                            ${selectedId === f.id ? 'z-30 scale-110' : 'z-10 scale-100 opacity-80'}`}
                        style={{ left: `${f.lon}%`, top: `${f.lat}%` }}
                        onClick={() => setSelectedId(f.id)}
                    >
                        {/* Status Ring */}
                        <div className={`absolute w-8 h-8 rounded-full border opacity-50 animate-ping ${f.status === 'INEFFICIENT' ? 'border-yellow-500' : 'border-emerald-500 hidden'}`}></div>
                        
                        <div className={`relative transition-transform duration-500`} style={{ transform: `rotate(${f.heading}deg)` }}>
                            <i className={`bi bi-airplane-fill text-xl drop-shadow-md 
                                ${f.status === 'INEFFICIENT' ? 'text-yellow-400' : 'text-emerald-400'}
                            `}></i>
                        </div>
                        
                        <div className={`mt-2 text-[9px] font-mono font-bold px-2 py-1 rounded bg-black/90 border backdrop-blur-sm whitespace-nowrap flex flex-col items-center
                            ${f.status === 'INEFFICIENT' ? 'text-yellow-400 border-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.3)]' : 'text-slate-300 border-slate-700'}
                        `}>
                            <span>{f.callsign}</span>
                            {f.status === 'INEFFICIENT' && <span className="text-[7px] uppercase bg-yellow-500/20 px-1 rounded mt-0.5">Optimization Avail</span>}
                        </div>
                    </div>
                ))}
            </div>

            {/* Right: Fleet Health */}
            <div className="w-64 bg-[#06080f] border-l border-emerald-900/20 flex flex-col z-20">
                <div className="p-4 border-b border-emerald-900/20">
                    <h3 className="text-xs font-bold text-slate-400 uppercase mb-4">Fleet Efficiency</h3>
                    <div className="h-32 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={Array.from({length:10}, (_,i) => ({val: 90 + Math.random()*10}))}>
                                <defs>
                                    <linearGradient id="gradEff" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                                <Tooltip contentStyle={{backgroundColor: '#000', border: 'none', fontSize: '10px'}} />
                                <Area type="monotone" dataKey="val" stroke="#10b981" fill="url(#gradEff)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                
                <div className="flex-1 overflow-y-auto p-2 space-y-2">
                    {flights.map(f => (
                        <div key={f.id} onClick={() => setSelectedId(f.id)} className={`p-2 rounded border cursor-pointer flex justify-between items-center ${selectedId === f.id ? 'bg-white/5 border-emerald-500/50' : 'border-transparent hover:bg-white/5'}`}>
                            <div className="flex flex-col">
                                <span className="text-xs font-bold text-white">{f.callsign}</span>
                                <span className="text-[9px] text-slate-500">{f.type}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="text-right">
                                    <div className="text-[10px] text-slate-400">EFFICIENCY</div>
                                    <div className={`text-xs font-mono font-bold ${f.efficiency < 90 ? 'text-yellow-400' : 'text-emerald-400'}`}>{f.efficiency}%</div>
                                </div>
                                <div className={`w-1 h-6 rounded-full ${f.efficiency < 90 ? 'bg-yellow-500' : 'bg-emerald-500'}`}></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

        </div>
    </div>
  );
}