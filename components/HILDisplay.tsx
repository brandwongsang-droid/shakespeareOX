import React, { useState, useEffect, useRef } from 'react';

interface IOChannel {
    id: string;
    label: string;
    type: 'ANALOG' | 'DIGITAL' | 'SERIAL';
    val: number;
    jitter: number;
    status: 'PASS' | 'DRIFT' | 'FAIL';
}

const HILDisplay: React.FC = () => {
    const [channels, setChannels] = useState<IOChannel[]>([
        { id: 'P01', label: 'L_ELEVATOR_CMD', type: 'ANALOG', val: 0, jitter: 0.1, status: 'PASS' },
        { id: 'P02', label: 'R_ELEVATOR_CMD', type: 'ANALOG', val: 0, jitter: 0.1, status: 'PASS' },
        { id: 'P03', label: 'RUDDER_FBK', type: 'ANALOG', val: 0, jitter: 0.4, status: 'PASS' },
        { id: 'P04', label: 'IMU_SYNC', type: 'DIGITAL', val: 1, jitter: 0.0, status: 'PASS' },
        { id: 'P05', label: 'GPS_PPS', type: 'DIGITAL', val: 0, jitter: 0.02, status: 'PASS' },
        { id: 'B01', label: '1553_BUS_A', type: 'SERIAL', val: 0, jitter: 1.2, status: 'PASS' },
    ]);

    const [faultJitter, setFaultJitter] = useState(0);
    const [loopHz, setLoopHz] = useState(1000);
    const [history, setHistory] = useState<{cmd: number, act: number}[]>(new Array(50).fill({cmd: 0, act: 0}));

    // Simulation Loop
    useEffect(() => {
        const interval = setInterval(() => {
            const t = Date.now() / 1000;
            const cmd = Math.sin(t * 2) * 40;
            const noise = (Math.random() - 0.5) * (2 + faultJitter * 20);
            const lag = 2 + (faultJitter * 5); // Simulated physical delay
            
            setHistory(prev => {
                const next = [...prev.slice(1)];
                next.push({ cmd: cmd, act: cmd + noise });
                return next;
            });

            setChannels(prev => prev.map(ch => ({
                ...ch,
                val: ch.type === 'DIGITAL' ? (Math.random() > 0.5 ? 1 : 0) : Math.sin(t + parseInt(ch.id[1])) * 100,
                status: faultJitter > 0.7 ? 'FAIL' : faultJitter > 0.3 ? 'DRIFT' : 'PASS'
            })));

            setLoopHz(998 + Math.random() * 4 - (faultJitter * 50));
        }, 50);
        return () => clearInterval(interval);
    }, [faultJitter]);

    return (
        <div className="h-full w-full bg-[#08090a] text-amber-500 font-mono flex flex-col relative overflow-hidden border-2 border-amber-900/30">
            {/* Header */}
            <div className="h-14 bg-[#0c0d10] border-b border-amber-900/50 flex items-center justify-between px-6 z-10 shrink-0">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-amber-900/20 border border-amber-500/30 flex items-center justify-center relative overflow-hidden">
                        <i className="bi bi-motherboard-fill text-amber-500 text-xl z-10"></i>
                        <div className="absolute inset-0 bg-amber-500/5 animate-pulse"></div>
                    </div>
                    <div>
                        <h1 className="text-lg font-bold tracking-[0.2em] text-white uppercase">LeMay <span className="text-amber-500">HIL Engine</span></h1>
                        <div className="text-[9px] text-amber-700 tracking-widest font-bold">HARDWARE-IN-THE-LOOP SIM // DAL A</div>
                    </div>
                </div>
                <div className="flex gap-8 items-center">
                    <div className="text-right">
                        <div className="text-[9px] text-slate-500 uppercase">Loop Stability</div>
                        <div className={`text-sm font-bold ${loopHz < 980 ? 'text-red-500' : 'text-amber-500'}`}>
                            {loopHz.toFixed(1)} Hz
                        </div>
                    </div>
                    <div className="h-8 w-px bg-amber-900/30"></div>
                    <div className="text-right">
                        <div className="text-[9px] text-slate-500 uppercase">HIL Status</div>
                        <div className="text-sm font-bold text-emerald-500">CLOSED_LOOP</div>
                    </div>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden p-4 gap-4 z-10">
                
                {/* Left: Oscilloscope View */}
                <div className="flex-1 flex flex-col gap-4">
                    <div className="flex-1 bg-black border border-amber-900/40 rounded-xl relative overflow-hidden shadow-[inset_0_0_50px_rgba(0,0,0,1)]">
                        <div className="absolute top-2 left-4 text-[10px] text-amber-700 font-bold z-20">CLOSED-LOOP FEEDBACK (CH-1: CMD, CH-2: ACT)</div>
                        
                        {/* Scope Grid */}
                        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ 
                            backgroundImage: 'linear-gradient(#f59e0b 1px, transparent 1px), linear-gradient(90deg, #f59e0b 1px, transparent 1px)', 
                            backgroundSize: '40px 40px' 
                        }}></div>

                        {/* Waveform Visualization */}
                        <svg className="w-full h-full p-10 overflow-visible">
                            <polyline 
                                fill="none"
                                stroke="#7c2d12"
                                strokeWidth="1.5"
                                strokeDasharray="4 2"
                                points={history.map((h, i) => `${(i / 49) * 100}%, ${50 - h.cmd}%`).join(' ')}
                            />
                            <polyline 
                                fill="none"
                                stroke="#f59e0b"
                                strokeWidth="2.5"
                                points={history.map((h, i) => `${(i / 49) * 100}%, ${50 - h.act}%`).join(' ')}
                                className="drop-shadow-[0_0_8px_#f59e0b]"
                            />
                        </svg>

                        <div className="absolute bottom-4 right-4 flex gap-4 text-[10px] bg-black/80 p-2 rounded border border-amber-900/30">
                            <div className="flex items-center gap-1"><div className="w-2 h-0.5 bg-amber-800 border-t border-dashed"></div> COMMAND</div>
                            <div className="flex items-center gap-1"><div className="w-2 h-0.5 bg-amber-500"></div> ACTUAL</div>
                        </div>
                    </div>

                    {/* Bus Traffic Feed */}
                    <div className="h-48 bg-[#0a0a0c] border border-slate-800 rounded-xl flex flex-col overflow-hidden">
                        <div className="p-2 border-b border-slate-800 bg-[#111] text-[10px] font-bold text-slate-500 tracking-widest uppercase">Avionics Bus Traffic (ARINC-429)</div>
                        <div className="flex-1 overflow-y-auto p-2 space-y-1 font-mono text-[9px] custom-scrollbar">
                            {Array.from({length: 12}).map((_, i) => (
                                <div key={i} className="flex justify-between border-b border-white/5 pb-1 opacity-70 hover:opacity-100 transition-opacity">
                                    <span className="text-amber-700">[{new Date().toLocaleTimeString()}]</span>
                                    <span className="text-slate-300">LBL: 0147</span>
                                    <span className="text-amber-500">DATA: 0x88A1F{Math.floor(Math.random()*255).toString(16).toUpperCase()}</span>
                                    <span className="text-emerald-900">CRC: OK</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right: I/O Matrix & Saboteur */}
                <div className="w-80 flex flex-col gap-4">
                    {/* Hardware Saboteur Panel */}
                    <div className="bg-[#111] border border-red-900/30 rounded-xl p-4 shadow-xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-2 opacity-5">
                            <i className="bi bi-radioactive text-6xl text-red-500"></i>
                        </div>
                        <h3 className="text-xs font-black text-red-500 uppercase mb-4 tracking-widest flex items-center gap-2">
                            <i className="bi bi-shield-slash-fill text-sm"></i> Hardware Saboteur
                        </h3>
                        
                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between text-[9px] text-slate-500 uppercase mb-2">Inject Signal Jitter</div>
                                <input 
                                    type="range" 
                                    min="0" max="1" step="0.01"
                                    value={faultJitter}
                                    onChange={(e) => setFaultJitter(parseFloat(e.target.value))}
                                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-red-600"
                                />
                                <div className="flex justify-between mt-1 font-mono text-[8px] text-red-900">
                                    <span>0ms</span>
                                    <span>{(faultJitter * 25).toFixed(1)}ms (CRITICAL)</span>
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-2">
                                <button className="py-2 rounded border border-red-900/40 bg-red-950/10 text-[9px] font-bold text-red-500 hover:bg-red-900/20 transition-all uppercase tracking-tighter">
                                    Drop Bus A
                                </button>
                                <button className="py-2 rounded border border-red-900/40 bg-red-950/10 text-[9px] font-bold text-red-500 hover:bg-red-900/20 transition-all uppercase tracking-tighter">
                                    Zero IMU
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* I/O Pin Matrix */}
                    <div className="flex-1 bg-[#0c0d10] border border-amber-900/20 rounded-xl flex flex-col overflow-hidden">
                        <div className="p-3 bg-amber-900/10 border-b border-amber-900/30 flex justify-between items-center">
                            <h3 className="text-xs font-bold text-amber-600 uppercase">Physical I/O Matrix</h3>
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                        </div>
                        <div className="flex-1 overflow-y-auto p-3 space-y-2">
                            {channels.map(ch => (
                                <div key={ch.id} className={`p-2 rounded border transition-all ${ch.status === 'FAIL' ? 'bg-red-900/20 border-red-500/50' : 'bg-black/40 border-white/5'}`}>
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-[10px] font-bold text-white tracking-tight">{ch.label}</span>
                                        <span className={`text-[8px] font-mono ${ch.status === 'PASS' ? 'text-emerald-500' : 'text-red-500'}`}>{ch.id}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="flex-1 h-1 bg-slate-800 rounded-full overflow-hidden">
                                            <div className={`h-full transition-all duration-300 ${ch.status === 'FAIL' ? 'bg-red-500' : 'bg-amber-500'}`} style={{ width: `${Math.abs(ch.val)}%` }}></div>
                                        </div>
                                        <span className="text-[9px] font-mono text-slate-500 w-12 text-right">{ch.val.toFixed(0)}V</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

            </div>

            {/* Footer Status Bar */}
            <div className="h-8 bg-[#0a0a0c] border-t border-amber-900/50 flex items-center justify-between px-4 shrink-0 z-10">
                <div className="flex items-center gap-4 text-[9px] font-bold text-amber-900 uppercase tracking-widest">
                    <span>HIL_HW_SIG: VERIFIED</span>
                    <span className="w-1 h-1 bg-amber-900 rounded-full"></span>
                    <span>Link-State: ACTIVE_EMU</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-[9px] text-emerald-600 font-bold uppercase tracking-widest">Digital Twin Synced</span>
                    <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_5px_#10b981]"></div>
                </div>
            </div>
        </div>
    );
};

export default HILDisplay;
