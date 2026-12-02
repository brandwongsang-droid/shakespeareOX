import React, { useState, useEffect } from 'react';

const WAYPOINTS = [
    { id: 'WPT-01', lat: 34.05, lon: -118.24, name: 'LAX', eta: '08:00' },
    { id: 'WPT-02', lat: 36.16, lon: -115.15, name: 'LAS', eta: '08:45' },
    { id: 'WPT-03', lat: 39.73, lon: -104.99, name: 'DEN', eta: '10:15' },
    { id: 'WPT-04', lat: 41.87, lon: -87.62, name: 'ORD', eta: '12:30' },
];

const ArnoldDisplay: React.FC = () => {
    const [optimization, setOptimization] = useState(98.5);
    const [fuelSavings, setFuelSavings] = useState(1200);

    useEffect(() => {
        const interval = setInterval(() => {
            setOptimization(prev => Math.min(100, Math.max(90, prev + (Math.random() - 0.5))));
            setFuelSavings(prev => prev + Math.floor(Math.random() * 5));
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="h-full w-full bg-[#080808] text-indigo-100 font-sans flex flex-col relative overflow-hidden">
            {/* Header */}
            <div className="h-14 border-b border-indigo-900/50 bg-[#0c0c0c] flex items-center justify-between px-6 shrink-0">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded border border-indigo-500/30 flex items-center justify-center">
                        <i className="bi bi-map-fill text-indigo-400"></i>
                    </div>
                    <div>
                        <h1 className="text-lg font-bold tracking-widest text-white">ARNOLD</h1>
                        <div className="text-[10px] text-indigo-500">Route Optimization</div>
                    </div>
                </div>
                <div className="text-right">
                    <div className="text-[9px] text-slate-500">EFFICIENCY</div>
                    <div className="text-xs font-bold text-green-400">{optimization.toFixed(1)}%</div>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden">
                {/* Visualizer */}
                <div className="flex-1 bg-black relative flex items-center justify-center overflow-hidden">
                    <div className="absolute inset-0 opacity-20" style={{ 
                        backgroundImage: 'radial-gradient(circle, #6366f1 1px, transparent 1px)', 
                        backgroundSize: '30px 30px' 
                    }}></div>
                    
                    {/* Path */}
                    <svg className="absolute inset-0 w-full h-full">
                        <path d="M 100 300 Q 300 100 600 200" fill="none" stroke="#6366f1" strokeWidth="2" />
                        {WAYPOINTS.map((w, i) => {
                            const x = 100 + i * 150;
                            const y = 300 - (i % 2 === 0 ? 0 : 100) - (i * 20); // rough positioning
                            return (
                                <g key={w.id}>
                                    <circle cx={x} cy={y} r="4" fill="#1e1b4b" stroke="#818cf8" strokeWidth="2" />
                                    <text x={x} y={y + 15} textAnchor="middle" fill="#a5b4fc" fontSize="10" fontFamily="monospace">{w.name}</text>
                                </g>
                            );
                        })}
                    </svg>
                </div>

                {/* Sidebar */}
                <div className="w-64 bg-[#0c0c0c] border-l border-indigo-900/30 p-4 flex flex-col gap-4">
                    <div className="bg-[#111] p-3 rounded border border-indigo-900/20">
                        <div className="text-[10px] text-slate-500 uppercase mb-1">Fuel Savings</div>
                        <div className="text-xl font-mono text-white">{fuelSavings} <span className="text-xs text-slate-400">LBS</span></div>
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-2">
                        <h3 className="text-xs font-bold text-indigo-400 uppercase">Waypoints</h3>
                        {WAYPOINTS.map((w, i) => (
                            <div key={w.id} className="p-2 border border-indigo-900/20 rounded flex justify-between items-center text-xs">
                                <span className="font-bold text-white">{w.name}</span>
                                <span className="font-mono text-slate-400">{w.eta}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ArnoldDisplay;
