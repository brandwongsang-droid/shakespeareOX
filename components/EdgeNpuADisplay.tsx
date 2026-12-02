import React, { useState, useEffect, useRef } from 'react';

// --- Types ---
interface SuiteStatus {
    id: string;
    name: string;
    status: 'ACTIVE' | 'IDLE' | 'WARN' | 'OFFLINE';
    load: number; // 0-100
    latency: number; // ms
}

// --- Mock Data ---
const SUITES: SuiteStatus[] = [
    { id: 'adv_head', name: 'ADVERSARY HEAD', status: 'ACTIVE', load: 15, latency: 2 },
    { id: 'earhart', name: 'EARHART AIM', status: 'ACTIVE', load: 25, latency: 5 }, // Added
    { id: 'yeager', name: 'YEAGER UTM', status: 'ACTIVE', load: 35, latency: 8 }, // Added
    { id: 'stilwell', name: 'STILWELL COMM', status: 'ACTIVE', load: 45, latency: 12 },
    { id: 'arnold', name: 'ARNOLD ROUTE', status: 'ACTIVE', load: 30, latency: 15 },
    { id: 'macarthur', name: 'MACARTHUR VIS', status: 'ACTIVE', load: 85, latency: 24 },
    { id: 'doolittle', name: 'DOOLITTLE IFF', status: 'WARN', load: 60, latency: 35 },
    { id: 'eisenhower', name: 'EISENHOWER CTRL', status: 'ACTIVE', load: 20, latency: 4 },
];

const EdgeNpuADisplay: React.FC = () => {
    const [suites, setSuites] = useState(SUITES);
    const [tensorGrid, setTensorGrid] = useState<number[]>(new Array(64).fill(0));
    const [cycleCount, setCycleCount] = useState(0);
    const [grokProb, setGrokProb] = useState(0.1);
    const [processedFrames, setProcessedFrames] = useState(0);

    // Simulation Loop
    useEffect(() => {
        const interval = setInterval(() => {
            // Update Suites
            setSuites(prev => prev.map(s => ({
                ...s,
                load: s.status === 'OFFLINE' ? 0 : Math.min(100, Math.max(0, s.load + (Math.random() - 0.5) * 20)),
                status: Math.random() > 0.98 ? (s.status === 'ACTIVE' ? 'WARN' : 'ACTIVE') : s.status
            })));

            // Update Tensor Visual (Heatmap simulation)
            setTensorGrid(prev => prev.map(() => Math.random()));

            // Update Global Stats
            setCycleCount(c => c + 1);
            setProcessedFrames(f => f + 1);
            
            // Random Grok Trigger
            const newProb = Math.random();
            setGrokProb(prev => (prev * 0.9) + (newProb * 0.1));

        }, 100); // 10Hz visual update (simulating much faster real rate)

        return () => clearInterval(interval);
    }, []);

    const canvasRef = useRef<HTMLCanvasElement>(null);

    // Render Tensor Fabric
    useEffect(() => {
        if (!canvasRef.current) return;
        const ctx = canvasRef.current.getContext('2d');
        if (!ctx) return;

        const w = canvasRef.current.width;
        const h = canvasRef.current.height;
        const cellW = w / 8;
        const cellH = h / 8;

        ctx.clearRect(0, 0, w, h);

        tensorGrid.forEach((val, i) => {
            const x = (i % 8) * cellW;
            const y = Math.floor(i / 8) * cellH;
            
            // Heatmap color: Blue -> Purple -> Red
            const r = val * 255;
            const b = (1 - val) * 255;
            
            ctx.fillStyle = `rgba(${r}, 20, ${b}, ${0.2 + val * 0.8})`;
            ctx.fillRect(x, y, cellW - 1, cellH - 1);
        });

    }, [tensorGrid]);

    return (
        <div className="h-full w-full bg-[#050505] text-slate-200 font-sans flex flex-col relative overflow-hidden">
             {/* Background Tech Lines */}
             <div className="absolute inset-0 opacity-10" style={{ 
                backgroundImage: 'linear-gradient(45deg, #3b82f6 1px, transparent 1px), linear-gradient(-45deg, #3b82f6 1px, transparent 1px)', 
                backgroundSize: '30px 30px' 
            }}></div>

            {/* Header */}
            <div className="h-14 border-b border-blue-900/30 bg-[#080a0f] flex items-center justify-between px-6 z-10 backdrop-blur">
                <div className="flex items-center gap-4">
                    <div className="w-8 h-8 bg-blue-900/30 border border-blue-500/50 rounded flex items-center justify-center">
                        <i className="bi bi-layers-fill text-blue-400"></i>
                    </div>
                    <div>
                        <h1 className="text-lg font-bold tracking-widest text-white">EDGE NPU <span className="text-blue-500">A</span></h1>
                        <div className="text-[10px] text-blue-400/70 font-mono tracking-wider">SENSOR FUSION PRE-PROCESSOR</div>
                    </div>
                </div>
                <div className="font-mono text-xs flex gap-6">
                    <div className="flex flex-col items-end">
                        <span className="text-slate-500">CYCLE</span>
                        <span className="text-white">{cycleCount.toString(16).toUpperCase().padStart(8, '0')}</span>
                    </div>
                    <div className="flex flex-col items-end">
                        <span className="text-slate-500">FRAMES</span>
                        <span className="text-green-400">{processedFrames}</span>
                    </div>
                </div>
            </div>

            <div className="flex-1 flex p-6 gap-6 relative z-10 overflow-hidden">
                
                {/* Left Column: Input Suites */}
                <div className="w-64 flex flex-col gap-3 overflow-y-auto">
                    {suites.map(s => (
                        <div key={s.id} className={`bg-slate-900/50 border rounded p-2 flex items-center gap-3 transition-all ${s.id === 'adv_head' ? 'border-purple-500/50 shadow-[0_0_10px_rgba(168,85,247,0.1)]' : 'border-slate-800'}`}>
                            <div className={`w-1 h-8 rounded-full ${s.status === 'ACTIVE' ? 'bg-green-500' : s.status === 'WARN' ? 'bg-yellow-500' : 'bg-slate-700'}`}></div>
                            <div className="flex-1">
                                <div className="flex justify-between items-center mb-1">
                                    <span className={`text-[10px] font-bold tracking-wider ${s.id === 'adv_head' ? 'text-purple-300' : 'text-slate-300'}`}>{s.name}</span>
                                    <span className={`text-[8px] px-1 rounded ${s.status === 'ACTIVE' ? 'bg-green-900/30 text-green-400' : s.status === 'WARN' ? 'bg-yellow-900/30 text-yellow-400' : 'bg-slate-800 text-slate-500'}`}>
                                        {s.status}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="flex-1 h-1 bg-slate-800 rounded-full overflow-hidden">
                                        <div className={`h-full transition-all duration-300 ${s.id === 'adv_head' ? 'bg-purple-500' : 'bg-blue-500'}`} style={{ width: `${s.load}%` }}></div>
                                    </div>
                                    <span className="text-[9px] font-mono text-slate-500 w-8 text-right">{s.latency}ms</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Center: Unified Tensor Visualization */}
                <div className="flex-1 flex flex-col relative">
                    {/* Connection Lines (Visual Flair) */}
                    <div className="absolute left-0 top-0 bottom-0 w-8 border-l border-dashed border-slate-700"></div>
                    <div className="absolute left-0 top-1/2 w-8 h-px bg-blue-500/50"></div>
                    
                    <div className="flex-1 bg-black/80 border border-blue-500/30 rounded-xl p-4 flex flex-col relative shadow-[0_0_50px_rgba(59,130,246,0.1)]">
                         <div className="flex justify-between items-center mb-4">
                             <div className="text-xs text-blue-400 font-bold uppercase tracking-widest">Unified Tensor [128x1024x1] FP16</div>
                             <div className="text-[10px] font-mono text-slate-500">512 KB/Frame</div>
                         </div>
                         
                         <div className="flex-1 relative rounded border border-slate-800 overflow-hidden bg-[#020205]">
                             <canvas ref={canvasRef} width={300} height={300} className="w-full h-full object-cover blur-[2px] opacity-80" />
                             {/* Overlay Grid */}
                             <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.5)_1px,transparent_1px)] bg-[size:10%_10%]"></div>
                             
                             {/* Scanning Bar */}
                             <div className="absolute top-0 left-0 right-0 h-1 bg-blue-400 shadow-[0_0_15px_#60a5fa] animate-[scan_2s_linear_infinite]"></div>
                         </div>
                    </div>

                    {/* Output Stats */}
                    <div className="h-24 mt-4 grid grid-cols-2 gap-4">
                        <div className="bg-slate-900/50 border border-slate-800 rounded p-3 flex flex-col justify-center items-center">
                             <span className="text-[10px] text-slate-500 uppercase font-bold mb-1">Tensor Throughput</span>
                             <span className="text-2xl text-white font-mono font-bold">1.2 <span className="text-sm text-slate-400">GB/s</span></span>
                        </div>
                        <div className="bg-slate-900/50 border border-slate-800 rounded p-3 flex flex-col justify-center items-center relative overflow-hidden">
                             {/* Progress bg for probability */}
                             <div className="absolute bottom-0 left-0 h-1 bg-purple-500 transition-all duration-300" style={{ width: `${grokProb * 100}%` }}></div>
                             
                             <span className="text-[10px] text-slate-500 uppercase font-bold mb-1">Grok Trigger Prob.</span>
                             <span className={`text-2xl font-mono font-bold ${grokProb > 0.72 ? 'text-purple-400 animate-pulse' : 'text-slate-300'}`}>
                                 {(grokProb * 100).toFixed(1)}%
                             </span>
                             {grokProb > 0.72 && <span className="text-[9px] text-purple-500 font-bold uppercase mt-1">REASONING REQUIRED</span>}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default EdgeNpuADisplay;
