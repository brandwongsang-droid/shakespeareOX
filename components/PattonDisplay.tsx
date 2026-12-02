import React, { useState, useEffect } from 'react';

// Mock Data for Surveillance
const FEEDS = [
    { id: 'CAM-01', name: 'Nose Optical', status: 'LIVE', targets: 2 },
    { id: 'CAM-02', name: 'Belly IR', status: 'LIVE', targets: 0 },
    { id: 'DRONE-A', name: 'Wingman Alpha', status: 'LINK-OK', targets: 5 },
    { id: 'SAT-V', name: 'LEO Downlink', status: 'BUFFERING', targets: 0 },
];

const EVENTS = [
    { time: '10:42:01', type: 'DETECT', msg: 'Vehicle convoy detected (Sector 4)' },
    { time: '10:42:15', type: 'TRACK', msg: 'Target lock engaged: ID-992' },
    { time: '10:43:00', type: 'INFO', msg: 'Patrol pattern delta initiated' },
];

const PattonDisplay: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'SURVEILLANCE' | 'TACTICAL'>('SURVEILLANCE');
    const [targets, setTargets] = useState<{x: number, y: number, id: string}[]>([]);

    useEffect(() => {
        const interval = setInterval(() => {
            // Simulate targets moving on tactical map
            setTargets([
                { x: 30 + Math.sin(Date.now()/1000)*10, y: 40 + Math.cos(Date.now()/1000)*10, id: 'TGT-1' },
                { x: 70 + Math.cos(Date.now()/2000)*15, y: 60 + Math.sin(Date.now()/2000)*15, id: 'TGT-2' },
            ]);
        }, 100);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="h-full w-full bg-[#0f1013] text-slate-200 font-sans flex flex-col relative overflow-hidden">
            {/* Header */}
            <div className="h-14 bg-[#14151a] border-b border-orange-500/30 flex items-center justify-between px-4 shrink-0">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-orange-900/20 border border-orange-500/50 rounded flex items-center justify-center">
                        <i className="bi bi-crosshair text-orange-500"></i>
                    </div>
                    <div>
                        <h1 className="text-sm font-bold text-white tracking-widest uppercase">Patton Suite</h1>
                        <div className="text-[9px] text-orange-400/70 uppercase">Command & Surveillance</div>
                    </div>
                </div>
                <div className="flex bg-[#0f1013] rounded border border-white/10 p-1">
                    <button 
                        onClick={() => setActiveTab('SURVEILLANCE')}
                        className={`px-3 py-1 text-[10px] uppercase font-bold rounded transition-colors ${activeTab === 'SURVEILLANCE' ? 'bg-orange-600 text-white' : 'text-slate-500 hover:text-white'}`}
                    >
                        Surveillance
                    </button>
                    <button 
                        onClick={() => setActiveTab('TACTICAL')}
                        className={`px-3 py-1 text-[10px] uppercase font-bold rounded transition-colors ${activeTab === 'TACTICAL' ? 'bg-orange-600 text-white' : 'text-slate-500 hover:text-white'}`}
                    >
                        Tactical
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-hidden relative">
                {activeTab === 'SURVEILLANCE' ? (
                    <div className="h-full grid grid-cols-2 grid-rows-2 gap-1 p-1">
                        {FEEDS.map((feed, i) => (
                            <div key={feed.id} className="relative bg-black border border-white/10 group overflow-hidden">
                                {/* Simulated Feed Content */}
                                <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:20px_20px]"></div>
                                {feed.status === 'LIVE' || feed.status === 'LINK-OK' ? (
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <div className="w-full h-full animate-pulse opacity-10 bg-gradient-to-t from-orange-900/20 to-transparent"></div>
                                        {/* Fake moving terrain */}
                                        <div className="absolute inset-0 border-[20px] border-black/20"></div>
                                    </div>
                                ) : (
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <span className="text-xs font-mono text-slate-600 animate-pulse">NO SIGNAL</span>
                                    </div>
                                )}
                                
                                {/* Overlay */}
                                <div className="absolute top-2 left-2 flex flex-col">
                                    <span className="text-xs font-bold text-orange-500 bg-black/50 px-1">{feed.name}</span>
                                    <span className={`text-[9px] font-mono ${feed.status === 'LIVE' ? 'text-red-500' : 'text-slate-400'}`}>REC ● {feed.status}</span>
                                </div>
                                
                                {/* ML Bounding Box Sim */}
                                {feed.targets > 0 && (
                                    <div className="absolute top-1/3 left-1/3 w-16 h-16 border border-orange-500/80 shadow-[0_0_10px_orange]">
                                        <div className="absolute -top-4 left-0 bg-orange-500 text-black text-[8px] font-bold px-1">VEHICLE 98%</div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="h-full flex">
                        {/* Tactical Map */}
                        <div className="flex-1 bg-[#050505] relative overflow-hidden">
                            {/* Grid */}
                            <div className="absolute inset-0 opacity-20" style={{backgroundImage: 'linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)', backgroundSize: '50px 50px'}}></div>
                            
                            {/* Targets */}
                            {targets.map(t => (
                                <div key={t.id} className="absolute w-4 h-4 -translate-x-1/2 -translate-y-1/2" style={{left: `${t.x}%`, top: `${t.y}%`}}>
                                    <div className="w-full h-full border-2 border-red-500 rotate-45 animate-pulse"></div>
                                    <div className="absolute top-5 left-1/2 -translate-x-1/2 text-[8px] text-red-400 whitespace-nowrap">{t.id}</div>
                                </div>
                            ))}

                            {/* Self */}
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-b-[10px] border-b-cyan-400"></div>
                        </div>

                        {/* Event Log */}
                        <div className="w-64 border-l border-white/10 bg-[#0c0d10] flex flex-col">
                            <div className="p-2 border-b border-white/10 text-xs font-bold text-slate-500 uppercase">Battle Management</div>
                            <div className="flex-1 overflow-y-auto p-2 space-y-2">
                                {EVENTS.map((e, i) => (
                                    <div key={i} className="text-[10px] font-mono border-l-2 border-orange-500/50 pl-2">
                                        <div className="text-orange-400">{e.time}</div>
                                        <div className="text-slate-300">{e.msg}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PattonDisplay;