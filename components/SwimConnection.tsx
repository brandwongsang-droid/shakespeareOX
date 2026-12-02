import React, { useState, useEffect } from 'react';

// FAA System Wide Information Management (SWIM) Visualizer
const CHANNELS = [
    { id: 'STDDS', name: 'Surface Movement (STDDS)', rate: 1240, status: 'NOMINAL' },
    { id: 'ITWS', name: 'Terminal Weather (ITWS)', rate: 450, status: 'NOMINAL' },
    { id: 'SFDPS', name: 'Flight Data (SFDPS)', rate: 890, status: 'NOMINAL' },
    { id: 'TFMS', name: 'Traffic Flow (TFMS)', rate: 210, status: 'BURST' },
    { id: 'NOTAM', name: 'Digital NOTAM', rate: 15, status: 'IDLE' },
];

const SwimConnection: React.FC = () => {
    const [packets, setPackets] = useState<number[]>(new Array(20).fill(10));
    const [connectionTime, setConnectionTime] = useState(0);
    const [messagesSec, setMessagesSec] = useState(2805);

    useEffect(() => {
        const interval = setInterval(() => {
            setConnectionTime(prev => prev + 1);
            setMessagesSec(prev => Math.max(1000, prev + (Math.random() - 0.5) * 500));
            setPackets(prev => [...prev.slice(1), Math.random() * 100]);
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    const formatTime = (sec: number) => {
        const h = Math.floor(sec / 3600);
        const m = Math.floor((sec % 3600) / 60);
        const s = sec % 60;
        return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    return (
        <div className="h-full w-full bg-[#0f172a] text-blue-100 font-sans flex flex-col relative overflow-hidden border-2 border-blue-900/30 rounded-lg">
            {/* Header */}
            <div className="h-16 bg-[#1e293b] border-b border-blue-800/50 flex items-center justify-between px-6 shrink-0">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center shadow-[0_0_15px_#2563eb]">
                        <i className="bi bi-clouds-fill text-white"></i>
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-white tracking-widest">SWIM GATEWAY</h1>
                        <div className="text-[9px] text-blue-400 font-mono tracking-wider">FAA NAS DATA BACKBONE</div>
                    </div>
                </div>
                <div className="flex flex-col items-end">
                    <div className="text-[10px] text-slate-400 uppercase tracking-widest">Uptime</div>
                    <div className="font-mono text-xl text-green-400 font-bold">{formatTime(connectionTime)}</div>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden">
                {/* Channel List */}
                <div className="w-1/3 bg-[#0f172a] border-r border-blue-900/30 p-4 overflow-y-auto">
                    <h3 className="text-xs font-bold text-slate-500 uppercase mb-4">Subscription Topics</h3>
                    <div className="space-y-3">
                        {CHANNELS.map(ch => (
                            <div key={ch.id} className="bg-[#1e293b] p-3 rounded border border-blue-900/20 flex justify-between items-center">
                                <div>
                                    <div className="text-xs font-bold text-blue-200">{ch.name}</div>
                                    <div className="text-[9px] text-slate-500 font-mono">ID: {ch.id}</div>
                                </div>
                                <div className="text-right">
                                    <div className="text-xs font-mono text-white">{ch.rate} <span className="text-[8px] text-slate-500">MPS</span></div>
                                    <div className={`text-[8px] font-bold ${ch.status === 'NOMINAL' ? 'text-green-500' : 'text-yellow-500'}`}>{ch.status}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Graph Area */}
                <div className="flex-1 flex flex-col relative bg-[#020617]">
                    <div className="absolute inset-0 opacity-10" style={{ 
                        backgroundImage: 'radial-gradient(circle, #3b82f6 1px, transparent 1px)', 
                        backgroundSize: '20px 20px' 
                    }}></div>
                    
                    <div className="flex-1 flex items-end gap-1 p-4 pb-0">
                        {packets.map((val, i) => (
                            <div key={i} className="flex-1 bg-blue-500/20 border-t border-blue-500 relative group" style={{ height: `${val}%` }}>
                                <div className="absolute top-0 w-full h-1 bg-blue-400 shadow-[0_0_10px_#60a5fa]"></div>
                            </div>
                        ))}
                    </div>
                    
                    <div className="h-16 bg-[#0f172a] border-t border-blue-900/30 p-4 flex justify-between items-center z-10">
                        <div>
                            <div className="text-[10px] text-slate-500 uppercase">Total Throughput</div>
                            <div className="text-lg font-mono text-white">{Math.round(messagesSec)} <span className="text-sm text-slate-500">msg/sec</span></div>
                        </div>
                        <div>
                            <div className="text-[10px] text-slate-500 uppercase">Latency</div>
                            <div className="text-lg font-mono text-green-400">12ms</div>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                            <span className="text-xs font-bold text-blue-300">TLS 1.3 SECURE</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SwimConnection;