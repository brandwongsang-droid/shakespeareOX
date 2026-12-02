import React, { useState, useEffect } from 'react';

// --- Types ---
interface UasTrack {
    id: string;
    lat: number;
    long: number;
    alt: number; // ft AGL
    intent: 'DELIVERY' | 'SURVEY' | 'HOBBY' | 'SECURITY';
    priority: number; // 0-255
    velocity: number; // kts
}

const YeagerDisplay: React.FC = () => {
    const [tracks, setTracks] = useState<UasTrack[]>([]);
    const [conflictProb, setConflictProb] = useState(0.0);
    const [laancRequests, setLaancRequests] = useState(0);

    // Simulation Loop
    useEffect(() => {
        const interval = setInterval(() => {
            // Update Tracks
            setTracks(prev => {
                let current = prev.length > 0 ? prev : [
                    { id: 'UAS-A1', lat: 45, long: 50, alt: 200, intent: 'DELIVERY', priority: 10, velocity: 25 },
                    { id: 'UAS-B2', lat: 55, long: 40, alt: 350, intent: 'SURVEY', priority: 20, velocity: 15 },
                    { id: 'UAS-C3', lat: 30, long: 60, alt: 150, intent: 'HOBBY', priority: 5, velocity: 10 },
                ] as UasTrack[];

                return current.map(t => ({
                    ...t,
                    lat: t.lat + (Math.random() - 0.5) * 2,
                    long: t.long + (Math.random() - 0.5) * 2,
                    alt: Math.max(0, t.alt + (Math.random() - 0.5) * 10)
                }));
            });

            // Random Conflict Probability
            setConflictProb(Math.random() * 0.15);
            setLaancRequests(prev => prev + (Math.random() > 0.95 ? 1 : 0));
        }, 200);

        return () => clearInterval(interval);
    }, []);

    const getIntentColor = (intent: string) => {
        switch(intent) {
            case 'DELIVERY': return 'text-orange-400 border-orange-500';
            case 'SURVEY': return 'text-cyan-400 border-cyan-500';
            case 'SECURITY': return 'text-red-400 border-red-500';
            default: return 'text-green-400 border-green-500';
        }
    };

    return (
        <div className="h-full w-full bg-[#1c1917] text-orange-50 font-sans flex flex-col relative overflow-hidden">
             {/* Header */}
             <div className="h-14 bg-[#292524] border-b border-orange-900/50 flex items-center justify-between px-6 shrink-0">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded bg-orange-900/20 flex items-center justify-center border border-orange-500/30">
                        <i className="bi bi-airplane-engines text-orange-500"></i>
                    </div>
                    <div>
                        <h1 className="text-sm font-bold text-white tracking-widest uppercase">Yeager</h1>
                        <div className="text-[9px] text-orange-400 uppercase">UTM Drone Manager</div>
                    </div>
                </div>
                <div className="flex gap-4">
                    <div className="bg-[#1c1917] px-3 py-1 rounded border border-orange-900/30 flex items-center gap-2">
                        <span className="text-[9px] text-slate-400 uppercase">LAANC REQ</span>
                        <span className="text-sm font-mono font-bold text-orange-400">{laancRequests}</span>
                    </div>
                    <div className="bg-[#1c1917] px-3 py-1 rounded border border-orange-900/30 flex items-center gap-2">
                        <span className="text-[9px] text-slate-400 uppercase">Conflict Risk</span>
                        <span className={`text-sm font-mono font-bold ${conflictProb > 0.5 ? 'text-red-500 animate-pulse' : 'text-green-500'}`}>
                            {(conflictProb * 100).toFixed(1)}%
                        </span>
                    </div>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden">
                {/* Main UTM Map */}
                <div className="flex-1 relative bg-[#0c0a09]">
                    {/* Hex Grid */}
                    <div className="absolute inset-0 opacity-10" style={{ 
                        backgroundImage: 'radial-gradient(circle, #f97316 1px, transparent 1px)', 
                        backgroundSize: '30px 30px' 
                    }}></div>
                    
                    {/* Geofence Zones */}
                    <div className="absolute top-1/4 left-1/4 w-48 h-32 border-2 border-red-900/50 bg-red-900/10 rounded flex items-center justify-center">
                        <span className="text-[10px] text-red-700 font-bold uppercase tracking-widest">No Fly Zone</span>
                    </div>

                    {/* Drones */}
                    {tracks.map(t => {
                        const colorClass = getIntentColor(t.intent);
                        return (
                            <div key={t.id} 
                                 className="absolute transition-all duration-300 flex flex-col items-center"
                                 style={{ left: `${t.long}%`, top: `${t.lat}%` }}
                            >
                                <div className={`w-3 h-3 border-2 rotate-45 ${colorClass} bg-black/50`}></div>
                                <div className="absolute -top-5 bg-black/80 px-1 rounded text-[8px] font-mono whitespace-nowrap border border-slate-700">
                                    {t.id} <span className="text-slate-400">{t.alt}ft</span>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Right Panel: Tracks & Details */}
                <div className="w-80 bg-[#1c1917] border-l border-orange-900/30 flex flex-col">
                    <div className="p-3 border-b border-orange-900/20 bg-[#292524]">
                        <h3 className="text-xs font-bold text-orange-400 uppercase">Active UAS Tracks</h3>
                    </div>
                    <div className="flex-1 overflow-y-auto p-2 space-y-2">
                        {tracks.map(t => (
                            <div key={t.id} className="p-3 bg-[#292524] rounded border border-orange-900/20 hover:border-orange-500/50 transition-colors">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="font-bold text-sm text-slate-200">{t.id}</span>
                                    <span className={`text-[9px] px-1.5 rounded bg-black/40 border ${getIntentColor(t.intent)}`}>
                                        {t.intent}
                                    </span>
                                </div>
                                <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-400 font-mono">
                                    <div>ALT: <span className="text-slate-200">{t.alt.toFixed(0)}</span> AGL</div>
                                    <div>VEL: <span className="text-slate-200">{t.velocity}</span> KTS</div>
                                    <div>PRI: <span className="text-slate-200">{t.priority}</span></div>
                                    <div>LAANC: <span className="text-green-400">AUTH</span></div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="p-3 border-t border-orange-900/20 bg-[#0c0a09]">
                        <button className="w-full bg-orange-900/20 hover:bg-orange-900/40 text-orange-500 border border-orange-700/50 py-2 rounded text-xs font-bold uppercase transition-colors">
                            Broadcast Deconfliction
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default YeagerDisplay;
