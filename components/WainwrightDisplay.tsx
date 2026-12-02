import React, { useState, useEffect, useRef } from 'react';

// --- Types ---
interface Node {
    id: string;
    type: 'SAT' | 'GROUND' | 'EDGE' | 'CORE';
    label: string;
    x: number; // 0-100
    y: number; // 0-100
    status: 'ONLINE' | 'OFFLINE' | 'WARN';
    load: number;
}

interface Link {
    from: string;
    to: string;
    active: boolean;
}

interface Packet {
    id: string;
    from: string;
    to: string;
    progress: number; // 0-100
    type: 'DATA' | 'CMD' | 'TEL';
}

// --- Initial Topology ---
const NODES: Node[] = [
    { id: 'CORE', type: 'CORE', label: 'Wainwright Core', x: 50, y: 50, status: 'ONLINE', load: 45 },
    { id: 'SAT1', type: 'SAT', label: 'LEO-A', x: 20, y: 20, status: 'ONLINE', load: 30 },
    { id: 'SAT2', type: 'SAT', label: 'LEO-B', x: 80, y: 20, status: 'WARN', load: 85 },
    { id: 'GND1', type: 'GROUND', label: 'GND Station Alpha', x: 30, y: 80, status: 'ONLINE', load: 12 },
    { id: 'EDGE1', type: 'EDGE', label: 'NPU Cluster', x: 70, y: 80, status: 'ONLINE', load: 60 },
];

const LINKS: Link[] = [
    { from: 'SAT1', to: 'CORE', active: true },
    { from: 'SAT2', to: 'CORE', active: true },
    { from: 'GND1', to: 'CORE', active: true },
    { from: 'EDGE1', to: 'CORE', active: true },
    { from: 'SAT1', to: 'SAT2', active: true }, // ISL
    { from: 'GND1', to: 'SAT1', active: true },
];

const WainwrightDisplay: React.FC = () => {
    const [nodes, setNodes] = useState<Node[]>(NODES);
    const [packets, setPackets] = useState<Packet[]>([]);
    const [selectedNode, setSelectedNode] = useState<Node | null>(null);
    const [totalThroughput, setTotalThroughput] = useState(0);

    // Network Simulation
    useEffect(() => {
        const interval = setInterval(() => {
            // 1. Generate Packets
            if (Math.random() > 0.7) {
                const link = LINKS[Math.floor(Math.random() * LINKS.length)];
                setPackets(prev => [...prev, {
                    id: Math.random().toString(36).substr(2, 5),
                    from: link.from,
                    to: link.to,
                    progress: 0,
                    type: Math.random() > 0.8 ? 'CMD' : 'DATA'
                }]);
            }

            // 2. Move Packets
            setPackets(prev => {
                const next: Packet[] = [];
                let finishedCount = 0;
                prev.forEach(p => {
                    if (p.progress < 100) {
                        next.push({ ...p, progress: p.progress + 2 }); // Speed
                    } else {
                        finishedCount++;
                    }
                });
                
                if (finishedCount > 0) {
                    setTotalThroughput(th => th + (finishedCount * 1.5)); // Fake MB add
                }
                return next;
            });

            // 3. Update Node Load
            setNodes(prev => prev.map(n => ({
                ...n,
                load: Math.min(100, Math.max(0, n.load + (Math.random() - 0.5) * 5))
            })));

        }, 50);

        return () => clearInterval(interval);
    }, []);

    const getNodeColor = (status: string) => {
        switch (status) {
            case 'ONLINE': return 'text-zinc-200 bg-zinc-800 border-zinc-600';
            case 'WARN': return 'text-yellow-200 bg-yellow-900/50 border-yellow-600';
            case 'OFFLINE': return 'text-red-200 bg-red-900/50 border-red-600';
            default: return 'text-zinc-500';
        }
    };

    return (
        <div className="h-full w-full bg-[#09090b] text-zinc-200 font-sans flex flex-col relative overflow-hidden">
            {/* Header */}
            <div className="h-14 bg-[#18181b] border-b border-zinc-800 flex items-center justify-between px-6 z-10 shrink-0">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded bg-zinc-800 flex items-center justify-center border border-zinc-600">
                        <i className="bi bi-diagram-2-fill text-zinc-400"></i>
                    </div>
                    <div>
                        <h1 className="text-sm font-bold text-white tracking-widest uppercase">Wainwright</h1>
                        <div className="text-[9px] text-zinc-500 uppercase">Network Ops Center</div>
                    </div>
                </div>
                <div className="flex gap-6">
                    <div className="flex flex-col items-end">
                        <span className="text-[9px] text-zinc-500 uppercase">Total Throughput</span>
                        <span className="text-xs font-mono font-bold text-green-400">{totalThroughput.toFixed(1)} GB</span>
                    </div>
                    <div className="flex flex-col items-end">
                        <span className="text-[9px] text-zinc-500 uppercase">Active Nodes</span>
                        <span className="text-xs font-mono font-bold text-white">{nodes.filter(n => n.status === 'ONLINE').length} / {nodes.length}</span>
                    </div>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden">
                
                {/* Main Graph Visualization */}
                <div className="flex-1 relative bg-[#09090b]" onClick={() => setSelectedNode(null)}>
                    {/* Background Grid */}
                    <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ 
                        backgroundImage: 'radial-gradient(#52525b 1px, transparent 1px)', 
                        backgroundSize: '20px 20px' 
                    }}></div>

                    {/* SVG Layer for Links & Packets */}
                    <svg className="absolute inset-0 w-full h-full pointer-events-none">
                        <defs>
                            <marker id="arrow" markerWidth="10" markerHeight="10" refX="20" refY="3" orient="auto" markerUnits="strokeWidth">
                                <path d="M0,0 L0,6 L9,3 z" fill="#52525b" />
                            </marker>
                        </defs>
                        
                        {/* Links */}
                        {LINKS.map((link, i) => {
                            const start = nodes.find(n => n.id === link.from);
                            const end = nodes.find(n => n.id === link.to);
                            if (!start || !end) return null;
                            
                            return (
                                <line 
                                    key={i}
                                    x1={`${start.x}%`} y1={`${start.y}%`}
                                    x2={`${end.x}%`} y2={`${end.y}%`}
                                    stroke="#27272a" strokeWidth="2"
                                />
                            );
                        })}

                        {/* Packets */}
                        {packets.map((pkt) => {
                            const start = nodes.find(n => n.id === pkt.from);
                            const end = nodes.find(n => n.id === pkt.to);
                            if (!start || !end) return null;

                            const x = start.x + (end.x - start.x) * (pkt.progress / 100);
                            const y = start.y + (end.y - start.y) * (pkt.progress / 100);

                            return (
                                <circle 
                                    key={pkt.id}
                                    cx={`${x}%`} cy={`${y}%`} r="3"
                                    fill={pkt.type === 'CMD' ? '#ef4444' : '#3b82f6'}
                                    className="animate-pulse"
                                />
                            );
                        })}
                    </svg>

                    {/* Interactive Nodes */}
                    {nodes.map(node => (
                        <div 
                            key={node.id}
                            className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer group z-10 transition-transform hover:scale-110`}
                            style={{ left: `${node.x}%`, top: `${node.y}%` }}
                            onClick={(e) => { e.stopPropagation(); setSelectedNode(node); }}
                        >
                            <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center shadow-xl ${getNodeColor(node.status)} ${selectedNode?.id === node.id ? 'ring-2 ring-white' : ''}`}>
                                <i className={`bi ${node.type === 'SAT' ? 'bi-hdd-network' : node.type === 'CORE' ? 'bi-server' : 'bi-cpu'} text-lg`}></i>
                            </div>
                            {/* Label */}
                            <div className="mt-2 bg-black/80 px-2 py-1 rounded text-[10px] text-zinc-300 font-bold border border-zinc-800 whitespace-nowrap">
                                {node.label}
                            </div>
                            {/* Load Bar */}
                            <div className="mt-1 w-12 h-1 bg-zinc-800 rounded-full overflow-hidden">
                                <div className={`h-full ${node.load > 80 ? 'bg-red-500' : 'bg-green-500'}`} style={{ width: `${node.load}%` }}></div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Right Panel: Detail View */}
                <div className={`w-72 bg-[#18181b] border-l border-zinc-800 transition-all duration-300 flex flex-col ${selectedNode ? 'translate-x-0' : 'translate-x-full'}`}>
                    {selectedNode && (
                        <>
                            <div className="p-6 border-b border-zinc-800 bg-[#27272a]">
                                <div className="text-xs text-zinc-500 font-bold uppercase mb-1">{selectedNode.type} NODE</div>
                                <h2 className="text-xl font-bold text-white">{selectedNode.label}</h2>
                                <div className="flex gap-2 mt-2">
                                    <span className={`text-[9px] px-2 py-0.5 rounded font-bold ${selectedNode.status === 'ONLINE' ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'}`}>
                                        {selectedNode.status}
                                    </span>
                                    <span className="text-[9px] px-2 py-0.5 rounded bg-zinc-700 text-zinc-300 font-mono">{selectedNode.id}</span>
                                </div>
                            </div>

                            <div className="p-6 space-y-6">
                                <div>
                                    <div className="flex justify-between text-xs text-zinc-400 mb-1">
                                        <span>CPU Load</span>
                                        <span>{selectedNode.load.toFixed(1)}%</span>
                                    </div>
                                    <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                                        <div className="h-full bg-blue-500 transition-all duration-300" style={{ width: `${selectedNode.load}%` }}></div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-[#09090b] p-3 rounded border border-zinc-700">
                                        <div className="text-[10px] text-zinc-500 uppercase">Latency</div>
                                        <div className="text-lg font-mono text-white">4ms</div>
                                    </div>
                                    <div className="bg-[#09090b] p-3 rounded border border-zinc-700">
                                        <div className="text-[10px] text-zinc-500 uppercase">Uptime</div>
                                        <div className="text-lg font-mono text-white">99.9%</div>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-zinc-800">
                                    <h3 className="text-xs font-bold text-zinc-500 uppercase mb-3">Diagnostic Tools</h3>
                                    <div className="space-y-2">
                                        <button className="w-full py-2 bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-300 rounded transition-colors">
                                            Ping Node
                                        </button>
                                        <button className="w-full py-2 bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-300 rounded transition-colors">
                                            Trace Route
                                        </button>
                                        <button className="w-full py-2 bg-red-900/20 hover:bg-red-900/40 border border-red-900/50 text-xs font-bold text-red-400 rounded transition-colors">
                                            Reboot
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </div>

            </div>
        </div>
    );
};

export default WainwrightDisplay;