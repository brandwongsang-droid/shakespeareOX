import React, { useState, useEffect } from 'react';

// --- Types ---
interface DetectedObject {
    track_id: string;
    class_id: 'PED' | 'VEH' | 'AIR' | 'UAV' | 'SHIP';
    pos: { x: number, y: number }; // Relative meters
    history: { x: number, y: number }[]; // Trail
    velocity: number; // m/s
    heading: number; // degrees
    confidence: number;
    sources: ('LIDAR' | 'RADAR' | 'EO' | 'IR')[];
}

interface VisionAnomaly {
    id: number;
    type: 'LASER_DAZZLE' | 'GHOST_TRACK' | 'SPOOFING' | 'CAMOUFLAGE';
    confidence: number;
    description: string;
    timestamp: string;
}

// --- Mock Data Generators ---
const generateObjects = (count: number): DetectedObject[] => {
    return Array.from({ length: count }).map((_, i) => ({
        track_id: `TRK-${Math.floor(Math.random() * 10000)}`,
        class_id: ['PED', 'VEH', 'AIR', 'UAV', 'SHIP'][Math.floor(Math.random() * 5)] as any,
        pos: { x: (Math.random() - 0.5) * 150, y: (Math.random() - 0.5) * 150 },
        history: [],
        velocity: Math.random() * 20,
        heading: Math.random() * 360,
        confidence: 0.8 + (Math.random() * 0.2),
        sources: ['LIDAR', Math.random() > 0.5 ? 'EO' : 'RADAR']
    }));
};

const MacArthurDisplay: React.FC = () => {
    const [objects, setObjects] = useState<DetectedObject[]>([]);
    const [selectedObject, setSelectedObject] = useState<string | null>(null);
    const [anomalies, setAnomalies] = useState<VisionAnomaly[]>([]);
    const [filters, setFilters] = useState({ AIR: true, GND: true, MAR: true });
    const [scanLine, setScanLine] = useState(0);

    // Simulation Loop
    useEffect(() => {
        // Init
        setObjects(generateObjects(8));

        const interval = setInterval(() => {
            // Update Objects (Movement & Trails)
            setObjects(prev => prev.map(obj => {
                const speedFactor = 0.5;
                const rad = obj.heading * (Math.PI / 180);
                const dx = Math.sin(rad) * speedFactor;
                const dy = -Math.cos(rad) * speedFactor; // Up is negative Y in screen coords typically, but let's keep cartesian simple
                
                const newX = obj.pos.x + dx;
                const newY = obj.pos.y + dy;

                // Boundary check (wrap around)
                if (Math.abs(newX) > 100 || Math.abs(newY) > 100) {
                    return { ...obj, pos: { x: 0, y: 0 }, history: [] };
                }

                // Update History (keep last 20 points)
                const newHistory = [...obj.history, { x: obj.pos.x, y: obj.pos.y }].slice(-20);

                return {
                    ...obj,
                    pos: { x: newX, y: newY },
                    history: newHistory,
                    confidence: Math.min(0.99, Math.max(0.4, obj.confidence + (Math.random() - 0.5) * 0.02))
                };
            }));

            // Scan Line
            setScanLine(prev => (prev + 1) % 100);

            // Occasional Anomaly
            if (Math.random() > 0.99) {
                setAnomalies(prev => [{
                    id: Date.now(),
                    type: 'GHOST_TRACK',
                    confidence: 0.88,
                    description: 'Uncorrelated Radar/Lidar return',
                    timestamp: new Date().toLocaleTimeString()
                } as VisionAnomaly, ...prev].slice(0, 3));
            }

        }, 50);

        return () => clearInterval(interval);
    }, []);

    const activeObj = objects.find(o => o.track_id === selectedObject);

    const toggleFilter = (key: 'AIR' | 'GND' | 'MAR') => {
        setFilters(prev => ({ ...prev, [key]: !prev[key] }));
    };

    // Filter Logic
    const visibleObjects = objects.filter(o => {
        if (o.class_id === 'AIR' || o.class_id === 'UAV') return filters.AIR;
        if (o.class_id === 'VEH' || o.class_id === 'PED') return filters.GND;
        if (o.class_id === 'SHIP') return filters.MAR;
        return true;
    });

    return (
        <div className="h-full w-full bg-[#050505] text-slate-200 font-sans flex flex-col overflow-hidden relative">
            {/* Header */}
            <div className="h-14 border-b border-slate-800 bg-[#080a0f] flex items-center justify-between px-6 z-10 shrink-0">
                <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded bg-purple-900/30 flex items-center justify-center border border-purple-500/30">
                        <i className="bi bi-eye-fill text-purple-400"></i>
                    </div>
                    <div>
                        <h1 className="text-lg font-bold tracking-widest text-white">MACARTHUR</h1>
                        <div className="text-[10px] text-purple-400 uppercase tracking-wider">Vision Suite // Sensor Fusion</div>
                    </div>
                </div>
                
                {/* Filter Controls */}
                <div className="flex gap-2">
                    <button onClick={() => toggleFilter('AIR')} className={`px-3 py-1 rounded text-[10px] font-bold border ${filters.AIR ? 'bg-purple-900/40 border-purple-500 text-purple-300' : 'bg-transparent border-slate-700 text-slate-500'}`}>
                        AIR
                    </button>
                    <button onClick={() => toggleFilter('GND')} className={`px-3 py-1 rounded text-[10px] font-bold border ${filters.GND ? 'bg-blue-900/40 border-blue-500 text-blue-300' : 'bg-transparent border-slate-700 text-slate-500'}`}>
                        GND
                    </button>
                    <button onClick={() => toggleFilter('MAR')} className={`px-3 py-1 rounded text-[10px] font-bold border ${filters.MAR ? 'bg-teal-900/40 border-teal-500 text-teal-300' : 'bg-transparent border-slate-700 text-slate-500'}`}>
                        MAR
                    </button>
                </div>
            </div>

            <div className="flex-1 flex min-h-0">
                
                {/* Main Visualization (BEV) */}
                <div className="flex-1 relative bg-black overflow-hidden flex items-center justify-center" onClick={() => setSelectedObject(null)}>
                    {/* Grid */}
                    <div className="absolute inset-0" style={{ 
                        backgroundImage: 'linear-gradient(#1e293b 1px, transparent 1px), linear-gradient(90deg, #1e293b 1px, transparent 1px)', 
                        backgroundSize: '50px 50px',
                        opacity: 0.2
                    }}></div>
                    
                    {/* Range Rings */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-30">
                        <div className="w-[500px] h-[500px] border border-slate-600 rounded-full absolute"></div>
                        <div className="w-[300px] h-[300px] border border-slate-600 rounded-full absolute"></div>
                        <div className="w-[100px] h-[100px] border border-slate-600 rounded-full absolute"></div>
                    </div>

                    {/* Scan Line */}
                    <div className="absolute w-full h-1 bg-gradient-to-r from-transparent via-purple-500/30 to-transparent pointer-events-none" style={{ top: `${scanLine}%` }}></div>

                    {/* Ego Vehicle */}
                    <div className="absolute z-20 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-b-[12px] border-b-purple-500 filter drop-shadow-[0_0_8px_rgba(168,85,247,0.8)]"></div>

                    {/* Objects */}
                    {visibleObjects.map(obj => {
                        // Normalize coords: assume range -100 to 100 meters maps to 50% +/- 40% of screen
                        const x = 50 + (obj.pos.x / 100) * 40;
                        const y = 50 - (obj.pos.y / 100) * 40;
                        const isSelected = selectedObject === obj.track_id;

                        return (
                            <React.Fragment key={obj.track_id}>
                                {/* Trail */}
                                <svg className="absolute inset-0 w-full h-full pointer-events-none">
                                    <polyline 
                                        points={obj.history.map(p => `${50 + (p.x/100)*40}% ${50 - (p.y/100)*40}%`).join(', ')}
                                        fill="none"
                                        stroke={isSelected ? '#a855f7' : '#475569'}
                                        strokeWidth="1"
                                        opacity={0.5}
                                    />
                                </svg>

                                {/* Icon */}
                                <div 
                                    className={`absolute w-4 h-4 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center cursor-pointer transition-all duration-200 z-10
                                        ${isSelected ? 'scale-125 z-30' : 'hover:scale-110'}`}
                                    style={{ left: `${x}%`, top: `${y}%` }}
                                    onClick={(e) => { e.stopPropagation(); setSelectedObject(obj.track_id); }}
                                >
                                    <div className={`w-3 h-3 rotate-45 border-2 ${isSelected ? 'border-purple-400 bg-purple-500/20' : 'border-slate-500 bg-slate-900/50'}`}></div>
                                    
                                    {/* Label on Hover/Select */}
                                    <div className={`absolute left-4 top-0 bg-black/80 border border-slate-700 px-2 py-1 rounded text-[9px] whitespace-nowrap backdrop-blur-sm pointer-events-none
                                        ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'} transition-opacity`}>
                                        <div className="font-bold text-white">{obj.class_id}</div>
                                        <div className="font-mono text-purple-300">{obj.velocity.toFixed(1)} m/s</div>
                                    </div>
                                </div>
                            </React.Fragment>
                        );
                    })}
                </div>

                {/* Right Panel: Detail View */}
                <div className="w-80 border-l border-slate-800 bg-[#0c0e14] flex flex-col z-20">
                    {activeObj ? (
                        <div className="flex-1 flex flex-col">
                            {/* Object Header */}
                            <div className="p-4 border-b border-slate-800 bg-[#11131a]">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h2 className="text-xl font-bold text-white">{activeObj.track_id}</h2>
                                        <div className="text-xs text-purple-400 font-mono mt-1">{activeObj.class_id} CLASS</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-[10px] text-slate-500 uppercase">Confidence</div>
                                        <div className={`text-lg font-mono font-bold ${activeObj.confidence > 0.8 ? 'text-green-400' : 'text-yellow-400'}`}>
                                            {(activeObj.confidence * 100).toFixed(1)}%
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Sensor Contribution */}
                            <div className="p-4 space-y-4">
                                <h3 className="text-xs font-bold text-slate-500 uppercase">Sensor Fusion Sources</h3>
                                <div className="space-y-2">
                                    {['LIDAR', 'RADAR', 'EO', 'IR'].map(src => {
                                        const isActive = activeObj.sources.includes(src as any);
                                        return (
                                            <div key={src} className="flex items-center gap-3">
                                                <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-purple-500 shadow-[0_0_5px_#a855f7]' : 'bg-slate-700'}`}></div>
                                                <div className="flex-1 text-xs font-mono text-slate-300">{src}</div>
                                                {isActive && <span className="text-[9px] text-slate-500">CONTRIBUTING</span>}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Telemetry Grid */}
                            <div className="p-4 border-t border-slate-800 bg-black/20 flex-1">
                                <h3 className="text-xs font-bold text-slate-500 uppercase mb-3">Telemetry Vector</h3>
                                <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                                    <div className="bg-[#1a1d26] p-2 rounded border border-slate-700">
                                        <div className="text-slate-500 text-[9px]">POS X</div>
                                        <div className="text-white">{activeObj.pos.x.toFixed(2)}m</div>
                                    </div>
                                    <div className="bg-[#1a1d26] p-2 rounded border border-slate-700">
                                        <div className="text-slate-500 text-[9px]">POS Y</div>
                                        <div className="text-white">{activeObj.pos.y.toFixed(2)}m</div>
                                    </div>
                                    <div className="bg-[#1a1d26] p-2 rounded border border-slate-700">
                                        <div className="text-slate-500 text-[9px]">VELOCITY</div>
                                        <div className="text-white">{activeObj.velocity.toFixed(1)} m/s</div>
                                    </div>
                                    <div className="bg-[#1a1d26] p-2 rounded border border-slate-700">
                                        <div className="text-slate-500 text-[9px]">HEADING</div>
                                        <div className="text-white">{activeObj.heading.toFixed(0)}°</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center opacity-30 text-center p-4">
                            <i className="bi bi-crosshair text-4xl mb-2 text-purple-500"></i>
                            <div className="text-sm font-bold text-slate-400">NO TARGET SELECTED</div>
                            <div className="text-xs text-slate-600 mt-1">Click an object on the map for fusion detail.</div>
                        </div>
                    )}

                    {/* Anomaly Feed (Bottom) */}
                    <div className="h-40 border-t border-slate-800 bg-[#080a0f] flex flex-col">
                        <div className="p-2 border-b border-slate-800 text-[10px] font-bold text-slate-500 uppercase">
                            Anomaly Feed
                        </div>
                        <div className="flex-1 overflow-y-auto p-2 space-y-2">
                            {anomalies.map(a => (
                                <div key={a.id} className="text-[10px] p-2 bg-red-900/10 border-l-2 border-red-500 rounded">
                                    <div className="flex justify-between text-red-300 font-bold">
                                        <span>{a.type}</span>
                                        <span>{(a.confidence * 100).toFixed(0)}%</span>
                                    </div>
                                    <div className="text-slate-400 mt-1">{a.description}</div>
                                </div>
                            ))}
                            {anomalies.length === 0 && <div className="text-[10px] text-slate-600 text-center py-2">System Nominal</div>}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default MacArthurDisplay;