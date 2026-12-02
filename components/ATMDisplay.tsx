import React, { useState, useEffect } from 'react';

// --- Types ---
interface Conflict {
    id: string;
    entityA: string;
    entityB: string;
    location: string;
    timeToImpact: number; // seconds
    severity: 'CRITICAL' | 'WARN';
    aiResolution: string;
    autoExecuteTimer: number | null; // If set, counting down
}

interface GroundAsset {
    id: string;
    type: 'AC' | 'VEHICLE';
    x: number; // %
    y: number; // %
    heading: number;
    velocity: number; // kts
    prediction?: { x: number, y: number }[]; // Future path
}

// --- Mock Data ---
const INIT_ASSETS: GroundAsset[] = [
    { id: 'UAL882', type: 'AC', x: 20, y: 50, heading: 90, velocity: 15 },
    { id: 'FUEL-4', type: 'VEHICLE', x: 28, y: 50, heading: 270, velocity: 20 },
    { id: 'DAL119', type: 'AC', x: 60, y: 20, heading: 180, velocity: 12 },
];

const ATMDisplay: React.FC = () => {
    const [assets, setAssets] = useState<GroundAsset[]>(INIT_ASSETS);
    const [conflicts, setConflicts] = useState<Conflict[]>([]);
    const [lookaheadTime, setLookaheadTime] = useState(60); // seconds projection
    const [flowEfficiency, setFlowEfficiency] = useState(94.2);

    // AI Simulation Loop
    useEffect(() => {
        const interval = setInterval(() => {
            // Move Assets & Update Predictions
            setAssets(prev => prev.map(a => {
                // Movement
                const rad = a.heading * (Math.PI / 180);
                const newX = a.x + Math.sin(rad) * (a.velocity * 0.01);
                const newY = a.y - Math.cos(rad) * (a.velocity * 0.01);
                
                // Generative Prediction Path (Lookahead)
                const prediction = [];
                for(let i=1; i<=5; i++) {
                    prediction.push({
                        x: newX + Math.sin(rad) * (a.velocity * 0.05 * i),
                        y: newY - Math.cos(rad) * (a.velocity * 0.05 * i)
                    });
                }

                return {
                    ...a,
                    x: Math.max(5, Math.min(95, newX)),
                    y: Math.max(5, Math.min(95, newY)),
                    prediction
                };
            }));

            // Sentinel Logic: Detect future conflicts
            if (Math.random() > 0.98 && conflicts.length === 0) {
                const newConflict: Conflict = {
                    id: `CF-${Date.now()}`,
                    entityA: 'UAL882',
                    entityB: 'FUEL-4',
                    location: 'TWY ALPHA',
                    timeToImpact: 14,
                    severity: 'CRITICAL',
                    aiResolution: 'STOP FUEL-4',
                    autoExecuteTimer: 10
                };
                setConflicts([newConflict]);
            }

            // Update Conflict Timers
            setConflicts(prev => prev.map(c => ({
                ...c,
                timeToImpact: Math.max(0, c.timeToImpact - 0.2),
                autoExecuteTimer: c.autoExecuteTimer ? Math.max(0, c.autoExecuteTimer - 0.2) : null
            })).filter(c => (c.autoExecuteTimer === null || c.autoExecuteTimer > 0)));

        }, 200);
        return () => clearInterval(interval);
    }, [conflicts]);

    const resolveConflict = (id: string) => {
        setConflicts(prev => prev.filter(c => c.id !== id));
        // Push assets away visually to simulate resolution
        setAssets(prev => prev.map(a => a.id === 'FUEL-4' ? { ...a, velocity: 0 } : a));
    };

    return (
        <div className="h-full w-full bg-[#0c0c0e] text-slate-200 font-sans flex flex-col overflow-hidden">
            {/* AI Command Header */}
            <div className="h-16 bg-[#141417] border-b border-amber-900/30 flex items-center justify-between px-6 z-20">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded bg-amber-900/20 border border-amber-500/30 flex items-center justify-center animate-pulse">
                        <i className="bi bi-eye-fill text-amber-500 text-xl"></i>
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-white tracking-widest uppercase">ATM Sentinel</h1>
                        <div className="text-[10px] text-amber-600 font-mono tracking-wider">PREDICTIVE SURFACE MANAGEMENT</div>
                    </div>
                </div>
                <div className="flex items-center gap-8">
                    <div className="flex flex-col items-end">
                        <span className="text-[9px] text-slate-500 uppercase">Lookahead Horizon</span>
                        <span className="text-xs font-bold text-white">+{lookaheadTime} SECONDS</span>
                    </div>
                    <div className="flex flex-col items-end">
                        <span className="text-[9px] text-slate-500 uppercase">Flow Efficiency</span>
                        <span className="text-xl font-mono font-bold text-amber-400">{flowEfficiency}%</span>
                    </div>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden relative">
                
                {/* Left: Future State Metrics */}
                <div className="w-72 bg-[#101012] border-r border-amber-900/20 p-4 flex flex-col gap-6 z-10">
                    <div className="bg-[#18181b] border border-amber-900/30 rounded p-3">
                        <h3 className="text-xs font-bold text-slate-400 uppercase mb-3">Capacity Prediction</h3>
                        <div className="flex items-end gap-1 h-24 border-b border-slate-700 pb-1">
                            {Array.from({length: 12}).map((_, i) => (
                                <div key={i} className="flex-1 bg-amber-900/40 rounded-t relative group">
                                    <div className="absolute bottom-0 w-full bg-amber-600/80 transition-all duration-500" style={{ height: `${30 + Math.random() * 60}%` }}></div>
                                    <div className="absolute -top-4 text-[8px] hidden group-hover:block text-white">+{i*5}m</div>
                                </div>
                            ))}
                        </div>
                        <div className="flex justify-between text-[9px] text-slate-500 mt-1">
                            <span>NOW</span>
                            <span>+60m</span>
                        </div>
                    </div>

                    <div className="flex-1">
                        <h3 className="text-xs font-bold text-slate-400 uppercase mb-3">Active Resolutions</h3>
                        <div className="space-y-2">
                            <div className="p-3 bg-[#18181b] border-l-2 border-green-500 rounded text-[10px] opacity-60">
                                <div className="text-green-400 font-bold mb-1">OPTIMIZED PUSHBACK</div>
                                <div className="text-slate-400">Gate C12 sequence adjusted for incoming heavy. Saved 2m taxi time.</div>
                            </div>
                            <div className="p-3 bg-[#18181b] border-l-2 border-green-500 rounded text-[10px] opacity-60">
                                <div className="text-green-400 font-bold">INTERSECTION DEPARTURE</div>
                                <div className="text-slate-400">SWA442 approved for Kilo intersection. Queue bypassed.</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Center: Predictive Map */}
                <div className="flex-1 relative bg-[#050505] overflow-hidden">
                    {/* Grid */}
                    <div className="absolute inset-0 opacity-20" style={{backgroundImage: 'linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)', backgroundSize: '50px 50px'}}></div>

                    {/* Runways */}
                    <div className="absolute left-[20%] top-[40%] w-[60%] h-[20%] border-2 border-slate-700 opacity-30 pointer-events-none"></div>

                    {/* Assets & Ghosts */}
                    {assets.map(a => (
                        <React.Fragment key={a.id}>
                            {/* Ghost Path (Prediction) */}
                            {a.prediction && (
                                <svg className="absolute inset-0 w-full h-full pointer-events-none">
                                    <polyline 
                                        points={`${a.x}% ${a.y}%, ${a.prediction.map(p => `${p.x}% ${p.y}%`).join(', ')}`} 
                                        fill="none" 
                                        stroke={a.type === 'AC' ? '#0ea5e9' : '#eab308'} 
                                        strokeWidth="1" 
                                        strokeDasharray="4 4" 
                                        opacity="0.4"
                                    />
                                    {a.prediction.map((p, i) => (
                                        <circle key={i} cx={`${p.x}%`} cy={`${p.y}%`} r="1" fill={a.type === 'AC' ? '#0ea5e9' : '#eab308'} opacity={0.3} />
                                    ))}
                                </svg>
                            )}

                            {/* Actual Entity */}
                            <div 
                                className="absolute flex flex-col items-center transform -translate-x-1/2 -translate-y-1/2 transition-all duration-200"
                                style={{ left: `${a.x}%`, top: `${a.y}%` }}
                            >
                                <div className={`relative transition-transform`} style={{ transform: `rotate(${a.heading}deg)` }}>
                                    {a.type === 'AC' ? (
                                        <i className="bi bi-airplane-fill text-xl text-sky-500 drop-shadow-[0_0_8px_rgba(14,165,233,0.5)]"></i>
                                    ) : (
                                        <i className="bi bi-truck text-sm text-yellow-500 drop-shadow-[0_0_8px_rgba(234,179,8,0.5)]"></i>
                                    )}
                                </div>
                                <div className="mt-1 text-[8px] font-mono text-slate-400 bg-black/80 px-1 rounded">{a.id}</div>
                            </div>
                        </React.Fragment>
                    ))}

                    {/* Conflict Overlay (Center Screen) */}
                    {conflicts.map(c => (
                        <div key={c.id} className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50">
                            <div className="bg-red-950/90 border border-red-500 rounded-xl p-6 shadow-2xl flex flex-col items-center animate-in fade-in zoom-in duration-300 min-w-[300px]">
                                <div className="flex items-center gap-3 text-red-500 mb-4">
                                    <i className="bi bi-exclamation-octagon-fill text-3xl animate-pulse"></i>
                                    <div className="text-left">
                                        <div className="text-xs font-bold uppercase tracking-widest">Sentinel Alert</div>
                                        <div className="text-lg font-black uppercase">Conflict Detected</div>
                                    </div>
                                </div>
                                
                                <div className="w-full bg-black/40 rounded p-3 mb-4 text-center">
                                    <div className="text-sm text-white font-bold">{c.entityA} <span className="text-red-500 mx-2">vs</span> {c.entityB}</div>
                                    <div className="text-[10px] text-slate-400 font-mono mt-1">LOC: {c.location} | IMPACT: {c.timeToImpact.toFixed(1)}s</div>
                                </div>

                                <div className="w-full mb-4">
                                    <div className="text-[9px] text-red-300 uppercase font-bold mb-1">AI Recommendation</div>
                                    <div className="bg-white/10 text-white p-2 rounded text-sm font-bold text-center border border-white/20">
                                        {c.aiResolution}
                                    </div>
                                </div>

                                <button 
                                    onClick={() => resolveConflict(c.id)}
                                    className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded uppercase tracking-wider relative overflow-hidden"
                                >
                                    <div 
                                        className="absolute left-0 top-0 bottom-0 bg-black/20 transition-all duration-100 ease-linear"
                                        style={{ width: `${(c.autoExecuteTimer! / 10) * 100}%` }}
                                    ></div>
                                    <span className="relative z-10 flex items-center justify-center gap-2">
                                        Approve Resolution <span className="font-mono">({c.autoExecuteTimer?.toFixed(0)}s)</span>
                                    </span>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Right: AI Logic Feed */}
                <div className="w-72 bg-[#101012] border-l border-amber-900/20 z-10 flex flex-col">
                    <div className="p-3 border-b border-amber-900/20 bg-[#141417]">
                        <h3 className="text-xs font-bold text-amber-500 uppercase">Reasoning Stream</h3>
                    </div>
                    <div className="flex-1 overflow-y-auto p-3 space-y-3 font-mono text-[9px]">
                        <div className="text-slate-500 border-l-2 border-slate-700 pl-2">
                            <span className="text-amber-700">[SYS]</span> Ingesting ASDE-X @ 120Hz
                        </div>
                        <div className="text-slate-400 border-l-2 border-blue-500 pl-2">
                            <span className="text-blue-500">[PRED]</span> Calculating vectors for 142 objects...
                        </div>
                        <div className="text-white border-l-2 border-amber-500 pl-2 bg-amber-900/10 p-1 rounded-r">
                            <span className="text-amber-500">[AI]</span> Potential intersection UAL882/FUEL-4. Confidence 94%. Preparing mitigation.
                        </div>
                        <div className="text-slate-500 border-l-2 border-slate-700 pl-2">
                            <span className="text-amber-700">[SYS]</span> Runway 09L flow optimal. No adjustments.
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default ATMDisplay;