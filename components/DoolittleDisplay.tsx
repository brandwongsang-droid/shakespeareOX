import React, { useState, useEffect } from 'react';

// --- Types based on Rust Structs ---

type IffMode = 'Mode 5 L1' | 'Mode 5 L2' | 'ADS-B' | 'AIS' | 'Link-16';

interface DoolittlePacket {
    beacon_id: string;
    callsign: string;
    platform: string;
    iff_mode: IffMode;
    pos: { x: number; y: number }; // Relative percentage for UI
    auth_valid: boolean;
    spoof_score: number; // 0.0 - 1.0
    leo_hop: boolean;
    crypto_period: number;
    last_ping: number;
}

// --- Mock Data Generator ---

const MOCK_CALLSIGNS = ['VIPER 1', 'VIPER 2', 'MAVERICK', 'GHOST 1', 'RAPTOR 01', 'SENTINEL', 'MERCHANT A', 'UNKNOWN'];

const generateBeacon = (id: number): DoolittlePacket => {
    const isSpoofer = Math.random() > 0.85;
    const isRelay = Math.random() > 0.6;
    
    return {
        beacon_id: `0x${Math.floor(Math.random()*16777215).toString(16).toUpperCase()}`,
        callsign: MOCK_CALLSIGNS[Math.floor(Math.random() * MOCK_CALLSIGNS.length)],
        platform: isRelay ? 'UAV (Relay)' : 'F-35C',
        iff_mode: Math.random() > 0.5 ? 'Mode 5 L2' : 'ADS-B',
        pos: { x: 20 + Math.random() * 60, y: 20 + Math.random() * 60 },
        auth_valid: !isSpoofer,
        spoof_score: isSpoofer ? 0.8 + (Math.random() * 0.2) : Math.random() * 0.1,
        leo_hop: isRelay || Math.random() > 0.7,
        crypto_period: 44921,
        last_ping: Date.now()
    };
};

const DoolittleDisplay: React.FC = () => {
    const [beacons, setBeacons] = useState<DoolittlePacket[]>([]);
    const [selectedBeacon, setSelectedBeacon] = useState<DoolittlePacket | null>(null);
    const [cryptoEpoch, setCryptoEpoch] = useState(44921);
    const [keyStatus, setKeyStatus] = useState<'VALID' | 'ROLLING'>('VALID');

    // Simulation Loop
    useEffect(() => {
        // Initial Population
        setBeacons(Array.from({ length: 6 }, (_, i) => generateBeacon(i)));

        const interval = setInterval(() => {
            // Update Beacons (Simulate movement and pings)
            setBeacons(prev => prev.map(b => ({
                ...b,
                pos: {
                    x: Math.max(5, Math.min(95, b.pos.x + (Math.random() - 0.5) * 2)),
                    y: Math.max(5, Math.min(95, b.pos.y + (Math.random() - 0.5) * 2))
                },
                last_ping: Date.now(),
                // Randomly spike spoof score on bad actors
                spoof_score: !b.auth_valid ? Math.min(0.99, b.spoof_score + 0.01) : Math.max(0, b.spoof_score - 0.01)
            })));

            // Randomly Add/Remove
            if (Math.random() > 0.95) {
                setBeacons(prev => {
                    const next = [...prev];
                    if (next.length > 8) next.shift();
                    else next.push(generateBeacon(Date.now()));
                    return next;
                });
            }

            // Simulate Key Roll
            if (Math.random() > 0.98) {
                setKeyStatus('ROLLING');
                setTimeout(() => {
                    setCryptoEpoch(prev => prev + 1);
                    setKeyStatus('VALID');
                }, 2000);
            }

        }, 1000);

        return () => clearInterval(interval);
    }, []);

    // Helper for Trust Color
    const getTrustColor = (b: DoolittlePacket) => {
        if (!b.auth_valid || b.spoof_score > 0.6) return 'text-red-500 border-red-500 shadow-red-500/50';
        if (b.spoof_score > 0.3) return 'text-yellow-500 border-yellow-500 shadow-yellow-500/50';
        return 'text-cyan-400 border-cyan-400 shadow-cyan-400/50';
    };

    return (
        <div className="h-full w-full bg-[#08080a] text-cyan-100 font-sans flex flex-col relative overflow-hidden">
            {/* Background Texture */}
            <div className="absolute inset-0 opacity-10" 
                 style={{ 
                     backgroundImage: 'radial-gradient(circle, #22d3ee 1px, transparent 1px)', 
                     backgroundSize: '20px 20px' 
                 }}>
            </div>

            {/* Top Bar: Crypto & System Status */}
            <div className="h-16 border-b border-cyan-900/30 bg-[#0c0c10] flex items-center justify-between px-6 z-10">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-cyan-900/20 border border-cyan-500/30 rounded flex items-center justify-center">
                        <i className="bi bi-shield-check text-xl text-cyan-400"></i>
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-white tracking-widest uppercase">Doolittle</h1>
                        <div className="text-[10px] text-cyan-600 font-mono tracking-wider">BEACON AUTHENTICATION SUITE</div>
                    </div>
                </div>

                <div className="flex gap-8">
                    <div className="flex flex-col items-end">
                        <span className="text-[9px] text-slate-500 uppercase tracking-widest">Crypto Period</span>
                        <div className="flex items-center gap-2">
                             <span className="font-mono text-lg text-cyan-400">{cryptoEpoch}</span>
                             {keyStatus === 'ROLLING' && <i className="bi bi-arrow-repeat animate-spin text-yellow-500"></i>}
                        </div>
                    </div>
                    <div className="flex flex-col items-end">
                        <span className="text-[9px] text-slate-500 uppercase tracking-widest">Key Status</span>
                        <span className={`font-bold font-mono ${keyStatus === 'VALID' ? 'text-green-400' : 'text-yellow-400'}`}>
                            {keyStatus === 'VALID' ? 'SECURE // ECDSA-P256' : 'REKEYING...'}
                        </span>
                    </div>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden">
                
                {/* Left Panel: Track List */}
                <div className="w-72 bg-[#0c0c10]/80 border-r border-cyan-900/30 flex flex-col backdrop-blur-sm z-10">
                    <div className="p-3 border-b border-cyan-900/30 bg-cyan-900/10">
                        <h3 className="text-xs font-bold text-cyan-500 uppercase">Active Emitters</h3>
                    </div>
                    <div className="flex-1 overflow-y-auto">
                        {beacons.map(b => (
                            <div 
                                key={b.beacon_id}
                                onClick={() => setSelectedBeacon(b)}
                                className={`p-3 border-b border-cyan-900/10 hover:bg-white/5 cursor-pointer transition-colors ${selectedBeacon?.beacon_id === b.beacon_id ? 'bg-cyan-900/20' : ''}`}
                            >
                                <div className="flex justify-between items-center mb-1">
                                    <span className={`font-mono font-bold text-sm ${!b.auth_valid ? 'text-red-400' : 'text-cyan-300'}`}>
                                        {b.callsign}
                                    </span>
                                    {b.leo_hop && <i className="bi bi-satellite text-xs text-slate-400" title="Satellite Relay"></i>}
                                </div>
                                <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
                                    <span>{b.beacon_id.substring(0,8)}</span>
                                    <span>{b.iff_mode}</span>
                                </div>
                                {/* Trust Bar */}
                                <div className="mt-2 h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                                    <div 
                                        className={`h-full ${b.auth_valid ? 'bg-green-500' : 'bg-red-500'}`} 
                                        style={{ width: `${(1 - b.spoof_score) * 100}%` }}
                                    ></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Center: Tactical Map */}
                <div className="flex-1 relative bg-black/50" onClick={() => setSelectedBeacon(null)}>
                    {/* Map Grid */}
                    <div className="absolute inset-0" style={{ 
                        backgroundImage: 'linear-gradient(rgba(34, 211, 238, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(34, 211, 238, 0.1) 1px, transparent 1px)', 
                        backgroundSize: '100px 100px' 
                    }}></div>

                    {/* Satellite Constellation (Visual Only) */}
                    <div className="absolute top-10 left-10 text-slate-600 animate-pulse">
                        <i className="bi bi-hdd-network text-4xl opacity-20"></i>
                    </div>

                    {/* Beacons */}
                    {beacons.map(b => {
                        const colorClass = getTrustColor(b);
                        const isSelected = selectedBeacon?.beacon_id === b.beacon_id;
                        
                        return (
                            <React.Fragment key={b.beacon_id}>
                                {/* Relay Line if LEO */}
                                {b.leo_hop && (
                                    <svg className="absolute inset-0 pointer-events-none w-full h-full">
                                        <line 
                                            x1={`${b.pos.x}%`} y1={`${b.pos.y}%`} 
                                            x2="50%" y2="0%" 
                                            stroke="#475569" strokeWidth="1" strokeDasharray="4 4" opacity="0.3" 
                                        />
                                    </svg>
                                )}

                                {/* Beacon Icon */}
                                <div 
                                    className={`absolute w-4 h-4 -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-300 group
                                        ${isSelected ? 'z-50 scale-125' : 'z-20 scale-100'}`}
                                    style={{ left: `${b.pos.x}%`, top: `${b.pos.y}%` }}
                                    onClick={(e) => { e.stopPropagation(); setSelectedBeacon(b); }}
                                >
                                    <div className={`w-full h-full border-2 rotate-45 bg-black ${colorClass} ${!b.auth_valid ? 'animate-pulse' : ''}`}></div>
                                    
                                    {/* Label */}
                                    <div className={`absolute left-6 top-1/2 -translate-y-1/2 whitespace-nowrap text-[9px] font-mono font-bold px-1 bg-black/80 border border-slate-700
                                        ${!b.auth_valid ? 'text-red-400' : 'text-cyan-400'}
                                        ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'} transition-opacity`}>
                                        {b.callsign}
                                    </div>
                                </div>
                            </React.Fragment>
                        );
                    })}
                </div>

                {/* Right Panel: Signal Analysis (Contextual) */}
                {selectedBeacon ? (
                    <div className="w-80 bg-[#0c0c10]/90 border-l border-cyan-900/30 flex flex-col backdrop-blur-md z-20">
                        <div className="p-4 border-b border-cyan-900/30">
                            <div className="flex justify-between items-start">
                                <h2 className="text-xl font-bold text-white font-mono">{selectedBeacon.callsign}</h2>
                                {selectedBeacon.auth_valid ? 
                                    <i className="bi bi-shield-check text-green-400 text-xl"></i> : 
                                    <i className="bi bi-exclamation-triangle-fill text-red-500 text-xl animate-pulse"></i>
                                }
                            </div>
                            <div className="text-xs text-slate-500 font-mono mt-1">{selectedBeacon.beacon_id}</div>
                        </div>

                        <div className="p-4 space-y-6 flex-1 overflow-y-auto">
                            {/* Spoof Score */}
                            <div>
                                <div className="flex justify-between text-xs mb-1 uppercase tracking-wider text-slate-400">
                                    <span>Spoof Probability</span>
                                    <span className={selectedBeacon.spoof_score > 0.5 ? 'text-red-400' : 'text-green-400'}>
                                        {(selectedBeacon.spoof_score * 100).toFixed(1)}%
                                    </span>
                                </div>
                                <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                                    <div 
                                        className={`h-full ${selectedBeacon.spoof_score > 0.5 ? 'bg-red-500' : 'bg-cyan-500'}`} 
                                        style={{ width: `${selectedBeacon.spoof_score * 100}%` }}
                                    ></div>
                                </div>
                            </div>

                            {/* RF Fingerprint */}
                            <div className="bg-black/40 border border-slate-800 p-3 rounded">
                                <h3 className="text-xs font-bold text-cyan-500 uppercase mb-3 border-b border-slate-800 pb-1">RF Signature</h3>
                                <div className="space-y-2 font-mono text-[10px]">
                                    <div className="flex justify-between">
                                        <span className="text-slate-400">Jitter</span>
                                        <span className="text-slate-200">{(Math.random()*10).toFixed(2)} ns</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-400">Freq Offset</span>
                                        <span className="text-slate-200">{(Math.random()*2 - 1).toFixed(3)} ppm</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-400">SNR</span>
                                        <span className="text-slate-200">{(15 + Math.random()*20).toFixed(1)} dB</span>
                                    </div>
                                </div>
                            </div>

                            {/* Crypto Detail */}
                            <div className="bg-black/40 border border-slate-800 p-3 rounded">
                                <h3 className="text-xs font-bold text-cyan-500 uppercase mb-3 border-b border-slate-800 pb-1">Crypto Layer</h3>
                                <div className="space-y-2 font-mono text-[10px]">
                                    <div className="flex justify-between">
                                        <span className="text-slate-400">Algorithm</span>
                                        <span className="text-green-400">ECDSA-P256</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-400">Key Epoch</span>
                                        <span className="text-slate-200">{selectedBeacon.crypto_period}</span>
                                    </div>
                                    <div className="mt-2 text-[8px] text-slate-500 break-all border-t border-slate-800 pt-2">
                                        SIG: {Array.from({length: 32}, () => Math.floor(Math.random()*16).toString(16)).join('')}...
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>
                ) : (
                    <div className="w-80 bg-[#0c0c10]/90 border-l border-cyan-900/30 flex items-center justify-center backdrop-blur-md z-20">
                        <div className="text-center opacity-30">
                            <i className="bi bi-radar text-4xl text-cyan-500"></i>
                            <div className="text-xs font-mono mt-2 text-cyan-300">SELECT EMITTER FOR ANALYSIS</div>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};

export default DoolittleDisplay;