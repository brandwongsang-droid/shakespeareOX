import React, { useState, useEffect } from 'react';

const ALERTS = [
    { id: 1, type: 'TURBULENCE', severity: 'MODERATE', msg: 'CAT predicted FL320-350' },
    { id: 2, type: 'ICING', severity: 'LIGHT', msg: 'Trace rime icing probable' },
];

const TunnerDisplay: React.FC = () => {
    const [radarSweep, setRadarSweep] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => setRadarSweep(prev => (prev + 2) % 360), 50);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="h-full w-full bg-[#0d1b2a] text-blue-100 font-sans flex flex-col">
            {/* Header */}
            <div className="h-14 bg-[#1b263b] border-b border-blue-800/50 flex items-center justify-between px-6">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded bg-blue-900/40 flex items-center justify-center">
                        <i className="bi bi-cloud-lightning-rain-fill text-blue-300"></i>
                    </div>
                    <div>
                        <h1 className="text-sm font-bold text-white tracking-widest uppercase">Tunner</h1>
                        <div className="text-[9px] text-blue-400 uppercase">Weather Intelligence</div>
                    </div>
                </div>
                <div className="text-right">
                    <div className="text-[9px] text-blue-400 uppercase">Forecast Model</div>
                    <div className="text-xs font-mono font-bold text-white">GFS-HIRES-22</div>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden">
                {/* Radar View */}
                <div className="flex-1 relative bg-black overflow-hidden group">
                    {/* Map Texture */}
                    <div className="absolute inset-0 opacity-20 bg-[url('https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/World_map_blank_without_borders.svg/2000px-World_map_blank_without_borders.svg.png')] bg-cover bg-center grayscale"></div>
                    
                    {/* Radar Sweep */}
                    <div 
                        className="absolute inset-0 bg-[conic-gradient(from_0deg,transparent_0deg,transparent_270deg,rgba(50,200,255,0.2)_360deg)]"
                        style={{ transform: `rotate(${radarSweep}deg)` }}
                    ></div>
                    
                    {/* Clouds/Storms (Static CSS shapes) */}
                    <div className="absolute top-1/4 left-1/4 w-32 h-20 bg-green-500/20 blur-xl rounded-full"></div>
                    <div className="absolute top-1/2 right-1/3 w-48 h-32 bg-red-500/20 blur-xl rounded-full animate-pulse"></div>

                    {/* Flight Path */}
                    <svg className="absolute inset-0 w-full h-full">
                        <path d="M 100 300 Q 200 100 500 200" fill="none" stroke="#60a5fa" strokeWidth="2" strokeDasharray="5 5" />
                        <circle cx="100" cy="300" r="4" fill="#60a5fa" />
                    </svg>
                </div>

                {/* Sidebar Info */}
                <div className="w-72 bg-[#1b263b] border-l border-blue-800/50 p-4 flex flex-col gap-4">
                    {/* Alerts */}
                    <div className="bg-[#0d1b2a] border border-blue-900 rounded p-3">
                        <h3 className="text-xs font-bold text-blue-400 uppercase mb-2">Active Sigmets</h3>
                        <div className="space-y-2">
                            {ALERTS.map(a => (
                                <div key={a.id} className={`p-2 rounded border text-[10px] ${a.severity === 'MODERATE' ? 'bg-yellow-900/20 border-yellow-700 text-yellow-200' : 'bg-blue-900/20 border-blue-700 text-blue-200'}`}>
                                    <div className="font-bold flex justify-between">
                                        <span>{a.type}</span>
                                        <span>{a.severity}</span>
                                    </div>
                                    <div className="opacity-80 mt-1">{a.msg}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Micro-weather */}
                    <div className="flex-1">
                        <h3 className="text-xs font-bold text-blue-400 uppercase mb-2">Micro-Climate</h3>
                        <div className="grid grid-cols-2 gap-2">
                            <div className="bg-[#0d1b2a] p-2 rounded text-center">
                                <div className="text-[9px] text-slate-400">WIND</div>
                                <div className="text-lg font-mono">240/15</div>
                            </div>
                            <div className="bg-[#0d1b2a] p-2 rounded text-center">
                                <div className="text-[9px] text-slate-400">VIS</div>
                                <div className="text-lg font-mono">10SM</div>
                            </div>
                            <div className="bg-[#0d1b2a] p-2 rounded text-center">
                                <div className="text-[9px] text-slate-400">OAT</div>
                                <div className="text-lg font-mono">-42°C</div>
                            </div>
                            <div className="bg-[#0d1b2a] p-2 rounded text-center">
                                <div className="text-[9px] text-slate-400">QNH</div>
                                <div className="text-lg font-mono">29.92</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TunnerDisplay;