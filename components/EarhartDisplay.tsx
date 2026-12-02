import React, { useState, useEffect } from 'react';

// --- Types ---
interface Notam {
    id: string;
    text: string;
    type: 'OBST' | 'NAV' | 'AIRSPACE' | 'GPS';
    active: boolean;
}

interface Obstruction {
    id: string;
    lat: number;
    long: number;
    height: number; // meters
    type: 'TOWER' | 'CRANE' | 'BUILDING';
}

// --- Mock Data ---
const INITIAL_NOTAMS: Notam[] = [
    { id: 'N001/25', text: 'RWY 04L CLSD DUE MAINT 0800-1600Z', type: 'AIRSPACE', active: true },
    { id: 'N002/25', text: 'OBST TOWER 400FT AGL UNLIT 2NM S OF ARPT', type: 'OBST', active: true },
    { id: 'N003/25', text: 'GPS SIGNAL UNRELIABLE SECTOR 4', type: 'GPS', active: true },
    { id: 'N004/25', text: 'TWY B CLSD BTWN B1 AND B2', type: 'NAV', active: true },
];

const EarhartDisplay: React.FC = () => {
    const [notams, setNotams] = useState<Notam[]>(INITIAL_NOTAMS);
    const [obstructions, setObstructions] = useState<Obstruction[]>([]);
    const [tamperProb, setTamperProb] = useState(0.01);
    const [swimLatency, setSwimLatency] = useState(12);
    const [integrityStatus, setIntegrityStatus] = useState<'SECURE' | 'VERIFYING' | 'TAMPERED'>('SECURE');

    // Simulation Loop
    useEffect(() => {
        const interval = setInterval(() => {
            // Simulate Obstruction Data
            setObstructions(Array.from({ length: 6 }).map((_, i) => ({
                id: `OBS-${100 + i}`,
                lat: 40.7 + (Math.random() - 0.5) * 0.1,
                long: -74.0 + (Math.random() - 0.5) * 0.1,
                height: 50 + Math.random() * 200,
                type: Math.random() > 0.6 ? 'TOWER' : 'BUILDING'
            })));

            // Simulate EvoShield Logic
            const check = Math.random();
            if (check > 0.95) {
                setTamperProb(0.6 + Math.random() * 0.2);
                setIntegrityStatus('TAMPERED');
            } else if (check > 0.8) {
                setTamperProb(0.05 + Math.random() * 0.1);
                setIntegrityStatus('VERIFYING');
            } else {
                setTamperProb(Math.max(0, tamperProb * 0.9));
                setIntegrityStatus('SECURE');
            }

            setSwimLatency(10 + Math.floor(Math.random() * 5));
        }, 1000);

        return () => clearInterval(interval);
    }, [tamperProb]);

    return (
        <div className="h-full w-full bg-[#0c121c] text-slate-200 font-sans flex flex-col relative overflow-hidden">
             {/* Header */}
             <div className="h-14 bg-[#151b26] border-b border-indigo-900/50 flex items-center justify-between px-6 shrink-0">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded bg-indigo-900/30 flex items-center justify-center border border-indigo-500/30">
                        <i className="bi bi-database-fill-check text-indigo-400"></i>
                    </div>
                    <div>
                        <h1 className="text-sm font-bold text-white tracking-widest uppercase">Earhart</h1>
                        <div className="text-[9px] text-indigo-400 uppercase">AIM Oracle // EvoShield Secured</div>
                    </div>
                </div>
                <div className="flex items-center gap-6">
                    <div className="flex flex-col items-end">
                        <span className="text-[9px] text-slate-500 uppercase">SWIM Feed Latency</span>
                        <span className="text-xs font-mono text-green-400">{swimLatency}ms</span>
                    </div>
                    <div className="flex flex-col items-end">
                        <span className="text-[9px] text-slate-500 uppercase">Data Integrity</span>
                        <div className={`text-xs font-bold px-2 py-0.5 rounded ${integrityStatus === 'SECURE' ? 'bg-green-900/30 text-green-400' : integrityStatus === 'TAMPERED' ? 'bg-red-900/30 text-red-400 animate-pulse' : 'bg-yellow-900/30 text-yellow-400'}`}>
                            {integrityStatus}
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden">
                {/* Left: NOTAM Feed */}
                <div className="w-80 bg-[#0f141f] border-r border-indigo-900/20 flex flex-col">
                    <div className="p-3 border-b border-indigo-900/20 bg-[#151b26]">
                        <h3 className="text-xs font-bold text-slate-400 uppercase">Active NOTAMs</h3>
                    </div>
                    <div className="flex-1 overflow-y-auto p-2 space-y-2">
                        {notams.map(n => (
                            <div key={n.id} className="p-3 bg-[#1a202c] border-l-2 border-indigo-500 rounded-r text-xs">
                                <div className="flex justify-between mb-1">
                                    <span className="font-bold text-indigo-300">{n.id}</span>
                                    <span className="text-[9px] text-slate-500">{n.type}</span>
                                </div>
                                <div className="text-slate-300 font-mono leading-relaxed">{n.text}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Center: Obstruction Map */}
                <div className="flex-1 relative bg-black">
                     {/* Map Grid */}
                     <div className="absolute inset-0 opacity-20" style={{ 
                        backgroundImage: 'linear-gradient(#4f46e5 1px, transparent 1px), linear-gradient(90deg, #4f46e5 1px, transparent 1px)', 
                        backgroundSize: '40px 40px' 
                    }}></div>
                    
                    {/* Obstructions */}
                    {obstructions.map(obs => (
                        <div key={obs.id} 
                             className="absolute flex flex-col items-center transform -translate-x-1/2 -translate-y-1/2"
                             style={{ left: `${50 + (obs.long + 74.0) * 400}%`, top: `${50 - (obs.lat - 40.7) * 400}%` }}
                        >
                            <div className="group relative">
                                <i className={`bi bi-triangle-fill text-xl ${obs.height > 150 ? 'text-red-500' : 'text-yellow-500'}`}></i>
                                <div className="absolute top-full mt-1 left-1/2 -translate-x-1/2 bg-black/80 text-[9px] text-white px-2 py-1 rounded whitespace-nowrap hidden group-hover:block z-10 border border-slate-700">
                                    {obs.type}<br/>
                                    {obs.height.toFixed(0)}M AGL
                                </div>
                            </div>
                            <div className="w-px h-8 bg-slate-700"></div>
                        </div>
                    ))}
                    
                    {/* Center Reference */}
                    <div className="absolute top-1/2 left-1/2 w-4 h-4 bg-indigo-500/20 border border-indigo-500 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
                </div>

                {/* Right: EvoShield Monitor */}
                <div className="w-64 bg-[#0f141f] border-l border-indigo-900/20 p-4 flex flex-col gap-6">
                    <div className="bg-[#151b26] border border-indigo-900/30 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-3 border-b border-indigo-900/30 pb-2">
                            <i className="bi bi-shield-lock text-indigo-400"></i>
                            <span className="text-xs font-bold text-slate-300 uppercase">Integrity Check</span>
                        </div>
                        
                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                                    <span>Tamper Probability</span>
                                    <span className={tamperProb > 0.5 ? 'text-red-400' : 'text-green-400'}>{(tamperProb * 100).toFixed(1)}%</span>
                                </div>
                                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                    <div className={`h-full transition-all duration-300 ${tamperProb > 0.5 ? 'bg-red-500' : 'bg-green-500'}`} style={{ width: `${tamperProb * 100}%` }}></div>
                                </div>
                            </div>
                            
                            <div className="text-[10px] font-mono text-slate-500">
                                MODEL: AIM-NET-INT8<br/>
                                SIZE: 2.1 MB<br/>
                                HASH: A7B2...99C1
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 bg-[#151b26] border border-indigo-900/30 rounded-lg p-3">
                         <div className="text-xs font-bold text-slate-400 uppercase mb-2">Feed Sources</div>
                         <div className="space-y-2">
                             <div className="flex justify-between items-center text-[10px]">
                                 <span className="text-slate-300">SWIM (FAA)</span>
                                 <span className="text-green-400">CONN</span>
                             </div>
                             <div className="flex justify-between items-center text-[10px]">
                                 <span className="text-slate-300">OEAAA</span>
                                 <span className="text-green-400">CONN</span>
                             </div>
                             <div className="flex justify-between items-center text-[10px]">
                                 <span className="text-slate-300">DIGITAL-NOTAM</span>
                                 <span className="text-yellow-400">LAG</span>
                             </div>
                         </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EarhartDisplay;
