import React, { useState, useEffect, useRef } from 'react';

// --- Types ---
interface GrokRequest {
    id: string;
    priority: number; // 0-255
    query: string;
    status: 'PENDING' | 'PROCESSING' | 'COMPLETE';
    source: 'LOCAL_INT4' | 'LEO_RELAY' | 'CLOUD';
}

interface GrokLog {
    id: number;
    text: string;
    timestamp: string;
}

interface ReasoningStep {
    id: string;
    label: string;
    status: 'WAITING' | 'ACTIVE' | 'DONE';
    detail: string;
}

// --- Mock Data ---
const MOCK_QUERIES = [
    "Analyze trajectory for hypersonic intercept.",
    "Evaluate deception probability of Track 42.",
    "Optimize fuel consumption for return leg.",
    "Summarize tactical situation for Command.",
    "Correlate radar ghosting with jamming patterns.",
    "Predict mechanical failure on Actuator 7.",
    "Generate evasion path for incoming lock.",
];

const REASONING_TEMPLATES = [
    [
        { label: "Tokenization", detail: "Parsing input vectors..." },
        { label: "Context Retrieval", detail: "Querying RAG database (Vector Store A)..." },
        { label: "Inference", detail: "Running 70B parameter model..." },
        { label: "Validation", detail: "Checking constraints against safety guardrails..." },
        { label: "Output Generation", detail: "Formatting response..." }
    ],
    [
        { label: "Signal Analysis", detail: "Decomposing RF spectrum..." },
        { label: "Pattern Match", detail: "Comparing against threat library..." },
        { label: "Probability Calc", detail: "Bayesian update on threat model..." }
    ]
];

const GrokDisplay: React.FC = () => {
    const [queue, setQueue] = useState<GrokRequest[]>([]);
    const [activeRequest, setActiveRequest] = useState<GrokRequest | null>(null);
    const [reasoningChain, setReasoningChain] = useState<ReasoningStep[]>([]);
    const [logs, setLogs] = useState<GrokLog[]>([]);
    const [tokensPerSec, setTokensPerSec] = useState(0);
    const [latency, setLatency] = useState(0);
    const [coreTemp, setCoreTemp] = useState(45);
    const [contextUsage, setContextUsage] = useState(0);
    const logContainerRef = useRef<HTMLDivElement>(null);

    // Generator Loop
    useEffect(() => {
        const interval = setInterval(() => {
            // Randomly add requests if queue is empty or low
            if (Math.random() > 0.8 && queue.length < 4) {
                const priority = Math.floor(Math.random() * 255);
                const source: 'LOCAL_INT4' | 'LEO_RELAY' | 'CLOUD' = priority > 200 ? 'LOCAL_INT4' : (Math.random() > 0.5 ? 'LEO_RELAY' : 'CLOUD');
                
                const newRequest: GrokRequest = {
                    id: Math.random().toString(36).substring(2, 8).toUpperCase(),
                    priority,
                    query: MOCK_QUERIES[Math.floor(Math.random() * MOCK_QUERIES.length)],
                    status: 'PENDING',
                    source
                };
                
                setQueue(prev => [...prev, newRequest].sort((a, b) => b.priority - a.priority));
            }

            // Process Queue
            if (!activeRequest && queue.length > 0) {
                const next = queue[0];
                setQueue(prev => prev.slice(1));
                setActiveRequest({ ...next, status: 'PROCESSING' });
                
                // Select a random reasoning template
                const template = REASONING_TEMPLATES[Math.floor(Math.random() * REASONING_TEMPLATES.length)];
                setReasoningChain(template.map((step, i) => ({
                    id: `step-${i}`,
                    label: step.label,
                    detail: step.detail,
                    status: i === 0 ? 'ACTIVE' : 'WAITING'
                })));

                setTokensPerSec(30 + Math.random() * 20);
                setLatency(next.source === 'LOCAL_INT4' ? 15 : 120);
            }
        }, 1000);
        return () => clearInterval(interval);
    }, [queue, activeRequest]);

    // Reasoning Chain Simulation
    useEffect(() => {
        if (!activeRequest || reasoningChain.length === 0) return;

        const interval = setInterval(() => {
            setReasoningChain(prev => {
                const activeIndex = prev.findIndex(s => s.status === 'ACTIVE');
                if (activeIndex === -1) return prev; // All done

                // Advance step
                if (Math.random() > 0.3) {
                    const next = [...prev];
                    next[activeIndex].status = 'DONE';
                    if (activeIndex + 1 < next.length) {
                        next[activeIndex + 1].status = 'ACTIVE';
                    } else {
                        // Request Complete
                        setTimeout(() => handleComplete(activeRequest), 500);
                    }
                    return next;
                }
                return prev;
            });
            
            // Fluctuate Context Usage
            setContextUsage(prev => Math.min(100, Math.max(10, prev + (Math.random() - 0.5) * 5)));

        }, 800);

        return () => clearInterval(interval);
    }, [activeRequest, reasoningChain]);

    const handleComplete = (req: GrokRequest) => {
        setLogs(prev => [{
            id: Date.now(),
            text: `[COMPLETE] ${req.id}: ${req.query}`,
            timestamp: new Date().toLocaleTimeString()
        }, ...prev].slice(0, 15));
        setActiveRequest(null);
        setReasoningChain([]);
        setTokensPerSec(0);
        setContextUsage(0);
    };

    const cancelRequest = (id: string) => {
        setQueue(prev => prev.filter(r => r.id !== id));
    };

    return (
        <div className="h-full w-full bg-[#030305] text-purple-100 font-sans flex flex-col relative overflow-hidden">
             {/* Background Effects */}
             <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(147,51,234,0.05),transparent_70%)] pointer-events-none"></div>
             <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'linear-gradient(0deg, transparent 24%, #2e1065 25%, #2e1065 26%, transparent 27%, transparent 74%, #2e1065 75%, #2e1065 76%, transparent 77%, transparent), linear-gradient(90deg, transparent 24%, #2e1065 25%, #2e1065 26%, transparent 27%, transparent 74%, #2e1065 75%, #2e1065 76%, transparent 77%, transparent)', backgroundSize: '50px 50px' }}></div>

            {/* Header */}
            <div className="h-16 border-b border-purple-900/50 bg-[#0a0510] flex items-center justify-between px-6 z-10 backdrop-blur-md">
                <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full border flex items-center justify-center relative transition-colors duration-500 ${activeRequest ? 'bg-purple-600/20 border-purple-500' : 'bg-slate-800/20 border-slate-700'}`}>
                        <i className={`bi bi-cpu-fill ${activeRequest ? 'text-purple-400' : 'text-slate-500'}`}></i>
                        {activeRequest && <div className="absolute inset-0 border border-purple-400/50 rounded-full animate-ping opacity-20"></div>}
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-white tracking-widest font-mono">GROK <span className="text-purple-500">HYBRID</span></h1>
                        <div className="text-[10px] text-purple-400/70 font-mono tracking-wider">70B-INT4 REASONING MODULE</div>
                    </div>
                </div>
                <div className="flex gap-6 font-mono text-xs">
                    <div className="flex flex-col items-end">
                        <span className="text-purple-500/70">TOKENS/S</span>
                        <span className="text-white font-bold text-lg leading-none">{tokensPerSec.toFixed(1)}</span>
                    </div>
                    <div className="flex flex-col items-end">
                        <span className="text-purple-500/70">CTX WIN</span>
                        <div className="w-16 h-2 bg-slate-800 rounded-full mt-1 overflow-hidden">
                            <div className="h-full bg-purple-500 transition-all duration-300" style={{ width: `${contextUsage}%` }}></div>
                        </div>
                    </div>
                     <div className="flex flex-col items-end">
                        <span className="text-purple-500/70">GPU TEMP</span>
                        <span className={`font-bold text-lg leading-none ${coreTemp > 80 ? 'text-red-400' : 'text-blue-400'}`}>{coreTemp.toFixed(0)}°C</span>
                    </div>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden z-10">
                
                {/* Left: Queue Management */}
                <div className="w-80 bg-[#050308]/80 border-r border-purple-900/30 flex flex-col backdrop-blur-sm">
                    <div className="p-4 border-b border-purple-900/30 bg-purple-900/10 flex justify-between items-center">
                        <h3 className="text-xs font-bold text-purple-400 uppercase tracking-wider">Inference Queue</h3>
                        <span className="text-[10px] bg-purple-900/50 text-white px-2 rounded-full">{queue.length}</span>
                    </div>
                    <div className="flex-1 overflow-y-auto p-3 space-y-3">
                        {queue.map((req, i) => (
                            <div key={req.id} className="p-3 bg-[#0f0a15] border border-purple-500/10 rounded-lg relative group hover:border-purple-500/40 transition-colors">
                                <div className={`absolute left-0 top-0 bottom-0 w-1 rounded-l-lg ${req.priority > 200 ? 'bg-red-500' : 'bg-purple-500'}`}></div>
                                <div className="flex justify-between items-start mb-1 pl-2">
                                    <span className="font-mono text-[10px] text-purple-300 opacity-70">#{i+1} • {req.id}</span>
                                    <span className={`text-[9px] px-1.5 rounded ${req.priority > 200 ? 'bg-red-900/50 text-red-300' : 'bg-purple-900/50 text-purple-300'}`}>PRI {req.priority}</span>
                                </div>
                                <div className="pl-2 text-xs text-gray-300 line-clamp-2 leading-relaxed">{req.query}</div>
                                
                                {/* Hover Action */}
                                <button 
                                    onClick={() => cancelRequest(req.id)}
                                    className="absolute right-2 bottom-2 text-[10px] text-red-400 opacity-0 group-hover:opacity-100 hover:text-red-300 transition-opacity"
                                >
                                    CANCEL
                                </button>
                            </div>
                        ))}
                        {queue.length === 0 && (
                            <div className="flex flex-col items-center justify-center py-10 text-purple-500/30 gap-2">
                                <i className="bi bi-inbox text-2xl"></i>
                                <div className="text-xs italic">Awaiting Inputs</div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Center: Chain of Thought Visualization */}
                <div className="flex-1 flex flex-col p-6 relative">
                    {/* Active Task Display */}
                    <div className="flex-1 bg-black/50 border border-purple-500/30 rounded-xl p-6 relative overflow-hidden shadow-[0_0_50px_rgba(107,33,168,0.1)] flex flex-col">
                        
                        {activeRequest ? (
                            <>
                                {/* Task Header */}
                                <div className="flex justify-between items-start mb-8 border-b border-purple-500/20 pb-4">
                                    <div>
                                        <div className="text-[10px] text-purple-400 mb-1 font-mono uppercase tracking-widest">Active Objective</div>
                                        <div className="text-lg font-bold text-white tracking-wide leading-tight">{activeRequest.query}</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-[10px] text-purple-400 mb-1 font-mono">SOURCE</div>
                                        <div className="text-xs font-mono text-white bg-purple-900/40 px-2 py-1 rounded border border-purple-500/40 inline-block">
                                            {activeRequest.source.replace('_', ' ')}
                                        </div>
                                    </div>
                                </div>

                                {/* Chain of Thought Steps */}
                                <div className="flex-1 overflow-y-auto pr-2 space-y-4">
                                    {reasoningChain.map((step, idx) => (
                                        <div key={step.id} className={`flex gap-4 transition-all duration-500 ${step.status === 'WAITING' ? 'opacity-30 blur-[1px]' : 'opacity-100'}`}>
                                            {/* Status Icon */}
                                            <div className="flex flex-col items-center">
                                                <div className={`w-6 h-6 rounded-full flex items-center justify-center border-2 z-10 bg-[#0a0510] 
                                                    ${step.status === 'DONE' ? 'border-green-500 text-green-500' : 
                                                      step.status === 'ACTIVE' ? 'border-purple-500 text-purple-500 animate-pulse' : 
                                                      'border-slate-700 text-slate-700'}`}>
                                                    {step.status === 'DONE' ? <i className="bi bi-check"></i> : 
                                                     step.status === 'ACTIVE' ? <div className="w-2 h-2 bg-purple-500 rounded-full"></div> : 
                                                     <span className="text-[10px]">{idx + 1}</span>}
                                                </div>
                                                {idx < reasoningChain.length - 1 && (
                                                    <div className={`w-0.5 flex-1 my-1 ${step.status === 'DONE' ? 'bg-green-500/50' : 'bg-slate-800'}`}></div>
                                                )}
                                            </div>
                                            
                                            {/* Content */}
                                            <div className={`pb-6 ${step.status === 'ACTIVE' ? 'scale-100' : 'scale-95'}`}>
                                                <div className={`text-sm font-bold ${step.status === 'ACTIVE' ? 'text-purple-300' : 'text-slate-400'}`}>
                                                    {step.label}
                                                </div>
                                                <div className="text-xs font-mono text-slate-500 mt-1">
                                                    {step.detail}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-purple-500/20">
                                <div className="relative">
                                    <div className="w-32 h-32 border-4 border-purple-500/20 rounded-full flex items-center justify-center animate-pulse"></div>
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <i className="bi bi-cpu text-6xl"></i>
                                    </div>
                                </div>
                                <div className="mt-6 font-mono text-sm tracking-widest opacity-50">REASONING CORE STANDBY</div>
                            </div>
                        )}
                    </div>

                    {/* Compact Log View */}
                    <div className="mt-4 h-32 bg-[#050308] border border-purple-900/30 rounded-lg overflow-hidden flex flex-col">
                        <div className="px-3 py-1 bg-purple-900/10 border-b border-purple-900/20 text-[10px] font-bold text-purple-400 uppercase">
                            Execution Log
                        </div>
                        <div className="flex-1 p-2 overflow-y-auto font-mono text-[10px] custom-scrollbar" ref={logContainerRef}>
                            {logs.map(log => (
                                <div key={log.id} className="flex gap-2 text-purple-300/60 hover:text-purple-200 transition-colors py-0.5 border-b border-purple-900/5">
                                    <span className="opacity-50 min-w-[60px]">[{log.timestamp}]</span>
                                    <span className="truncate">{log.text}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default GrokDisplay;