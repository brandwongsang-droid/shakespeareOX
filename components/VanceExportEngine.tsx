import React, { useState, useEffect } from 'react';
import { useOS } from '../contexts/OSContext';
import { ControlledAsset } from '../types';

const ASSETS: ControlledAsset[] = [
    { id: 'MOD-821', name: 'Hypersonic Flight Control Laws', category: 'USML VIII(h)', releasability: 'NOFORN', status: 'GATED' },
    { id: 'MOD-992', name: 'Signal Intelligence Fusion Kernel', category: 'USML XI(a)', releasability: 'ALLIED', status: 'OPEN' },
    { id: 'DATA-001', name: 'Hyperspectral Sensor Stream', category: 'USML XV(e)', releasability: 'NOFORN', status: 'GATED' },
    { id: 'AUTO-L5', name: 'Full Autonomy Executive (L5)', category: 'ECCN 9A515', releasability: 'NOFORN', status: 'GATED' },
    { id: 'CRYP-X', name: 'Quantum Resistant AES Block', category: 'USML XIII(b)', releasability: 'FV', status: 'OPEN' },
];

const VanceExportEngine: React.FC = () => {
    const [assets, setAssets] = useState<ControlledAsset[]>(ASSETS);
    const [userNationality, setUserNationality] = useState<'US' | 'UK' | 'FR'>('US');
    const [activeTab, setActiveTab] = useState<'MATRIX' | 'POLICIES' | 'AUDIT'>('MATRIX');
    const [c2Input, setC2Input] = useState("");

    const [logs, setLogs] = useState<{ id: string, msg: string, time: string, type: 'ALLOW' | 'DENY' | 'GATED' }[]>([
        { id: '1', msg: 'System Boot: Export Kernel Verified', time: '10:00:00', type: 'ALLOW' },
        { id: '2', msg: 'Access Request: F16-FBW by Pilot-Alpha', time: '10:01:22', type: 'ALLOW' }
    ]);

    // Simulation: Evaluate Assets based on Identity
    useEffect(() => {
        setAssets(prev => prev.map(asset => {
            let status: ControlledAsset['status'] = 'OPEN';
            if (asset.releasability === 'NOFORN' && userNationality !== 'US') status = 'BLOCKED';
            else if (asset.releasability === 'ALLIED' && (userNationality !== 'US' && userNationality !== 'UK')) status = 'BLOCKED';
            else if (asset.releasability === 'NOFORN' || asset.releasability === 'ALLIED') status = 'GATED';

            return { ...asset, status };
        }));

        // Log the change
        // Fix: Added type assertion to the 'type' property to prevent it from being inferred as a generic string
        setLogs(prev => [{
            id: Date.now().toString(),
            msg: `Identity Switch: Nationality set to ${userNationality}. Re-evaluating Gates.`,
            time: new Date().toLocaleTimeString(),
            type: 'GATED' as 'ALLOW' | 'DENY' | 'GATED'
        }, ...prev].slice(0, 15));

    }, [userNationality]);

    return (
        <div className="h-full w-full bg-[#050505] text-slate-200 font-sans flex flex-col relative overflow-hidden border-2 border-red-900/30 rounded-lg">
            {/* High-Security Warning Overlay (Background) */}
            <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'repeating-linear-gradient(45deg, #ef4444, #ef4444 10px, transparent 10px, transparent 20px)', backgroundSize: '100% 100%' }}></div>

            {/* Header */}
            <div className="h-16 bg-[#0a0a0a] border-b border-red-900/50 flex items-center justify-between px-6 z-10 shrink-0 shadow-lg">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded border border-red-500/30 bg-red-950/20 flex items-center justify-center relative group">
                        <i className="bi bi-lock-fill text-red-500 text-xl group-hover:scale-110 transition-transform"></i>
                        <div className="absolute inset-0 bg-red-500/10 animate-pulse rounded"></div>
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-white tracking-widest uppercase">Vance <span className="text-red-600">Export Engine</span></h1>
                        <div className="text-[10px] text-red-700 font-mono tracking-wider italic">NON-BYPASSABLE ITAR GATE // 22 CFR 120-130</div>
                    </div>
                </div>
                
                <div className="flex gap-4 items-center">
                    <div className="flex flex-col items-end">
                        <span className="text-[9px] text-slate-500 uppercase font-bold tracking-widest">Active Identity</span>
                        <div className="flex gap-2">
                            {['US', 'UK', 'FR'].map(nat => (
                                <button 
                                    key={nat}
                                    onClick={() => setUserNationality(nat as any)}
                                    className={`px-3 py-1 text-[10px] font-bold rounded border transition-all ${userNationality === nat ? 'bg-red-600 border-red-400 text-white' : 'bg-slate-900 border-slate-700 text-slate-500 hover:text-slate-300'}`}
                                >
                                    {nat}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="h-8 w-px bg-red-900/30 mx-2"></div>
                    <div className="flex flex-col items-end">
                        <span className="text-[9px] text-slate-500 uppercase font-bold tracking-widest">Safety State</span>
                        <div className="flex items-center gap-2">
                             <span className="text-xs font-bold text-red-500 uppercase">ITAR_LOCKED</span>
                             <div className="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_8px_#ef4444]"></div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden p-6 gap-6 z-10">
                
                {/* Left: Controlled Asset Matrix */}
                <div className="w-1/2 flex flex-col gap-4">
                    <div className="flex justify-between items-end mb-2">
                        <h3 className="text-xs font-bold text-red-500 uppercase tracking-widest">Controlled Software Matrix</h3>
                        <span className="text-[10px] text-slate-600 font-mono">Total Assets: {assets.length}</span>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
                        {assets.map(asset => (
                            <div key={asset.id} className={`p-4 rounded-lg border transition-all duration-500 relative overflow-hidden group
                                ${asset.status === 'BLOCKED' ? 'bg-red-950/20 border-red-600/50 grayscale opacity-60' : 
                                  asset.status === 'GATED' ? 'bg-slate-900/50 border-red-900/30' : 
                                  'bg-emerald-950/10 border-emerald-900/30'}`}>
                                
                                {asset.status === 'BLOCKED' && (
                                    <div className="absolute inset-0 flex items-center justify-center z-10 bg-black/60 backdrop-blur-sm">
                                        <div className="flex items-center gap-2 text-red-500 font-bold uppercase text-[10px] tracking-[0.3em]">
                                            <i className="bi bi-shield-slash-fill"></i> Access Denied
                                        </div>
                                    </div>
                                )}

                                <div className="flex justify-between items-start mb-2">
                                    <div>
                                        <div className="text-sm font-bold text-white tracking-tight">{asset.name}</div>
                                        <div className="text-[10px] text-slate-500 font-mono mt-0.5">{asset.category}</div>
                                    </div>
                                    <div className={`px-2 py-0.5 rounded text-[10px] font-bold border ${asset.releasability === 'NOFORN' ? 'border-red-500 text-red-400 bg-red-950/30' : 'border-blue-500 text-blue-400 bg-blue-950/30'}`}>
                                        {asset.releasability}
                                    </div>
                                </div>

                                <div className="flex justify-between items-center mt-4">
                                    <div className="flex items-center gap-4 text-[9px] font-bold text-slate-600 uppercase">
                                        <span>ID: {asset.id}</span>
                                        <span className="w-1 h-1 bg-slate-700 rounded-full"></span>
                                        <span>Sign: 0x7F...A2</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className={`w-2 h-2 rounded-full ${asset.status === 'OPEN' ? 'bg-emerald-500' : asset.status === 'BLOCKED' ? 'bg-red-600' : 'bg-red-500 animate-pulse'}`}></div>
                                        <span className={`text-[10px] font-bold uppercase ${asset.status === 'OPEN' ? 'text-emerald-500' : 'text-red-500'}`}>
                                            {asset.status}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right: Policy & Real-time Audit */}
                <div className="flex-1 flex flex-col gap-6">
                    {/* Active Constraints / Warnings */}
                    <div className="bg-[#0f0a0a] border border-red-900/40 rounded-xl p-6 relative overflow-hidden h-40 shrink-0">
                         <div className="absolute top-0 right-0 p-4 opacity-5">
                             <i className="bi bi-shield-exclamation text-9xl text-red-500"></i>
                         </div>
                         <h3 className="text-xs font-bold text-red-400 uppercase mb-4 tracking-widest flex items-center gap-2">
                             <i className="bi bi-exclamation-triangle-fill"></i> Active Enforcement
                         </h3>
                         <div className="space-y-2">
                             {userNationality !== 'US' ? (
                                 <div className="text-xs text-red-200 bg-red-900/20 p-2 rounded border border-red-500/30 flex items-center gap-3">
                                     <i className="bi bi-eye-slash-fill"></i>
                                     <span>Deemed Export Risk: Telemetry blurring active for Non-US Person.</span>
                                 </div>
                             ) : (
                                 <div className="text-xs text-emerald-200 bg-emerald-900/20 p-2 rounded border border-emerald-500/30 flex items-center gap-3">
                                     <i className="bi bi-check-circle-fill"></i>
                                     <span>Full Visibility Mode: Identity verified as US National.</span>
                                 </div>
                             )}
                         </div>
                    </div>

                    {/* Audit Ledger */}
                    <div className="flex-1 bg-[#0a0a0c] border border-slate-800 rounded-xl overflow-hidden flex flex-col shadow-2xl">
                        <div className="p-4 border-b border-slate-800 bg-[#11131a] flex justify-between items-center">
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <i className="bi bi-journal-code text-red-500"></i>
                                Non-Bypassable Audit Log
                            </h3>
                            <div className="text-[9px] font-mono text-red-700">HASH_CHAIN: 0x88A...F12</div>
                        </div>
                        <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
                            {logs.map(log => (
                                <div key={log.id} className={`text-[10px] font-mono border-l-2 pl-4 py-1 hover:bg-white/5 transition-colors
                                    ${log.type === 'DENY' ? 'border-red-600 bg-red-900/5' : 'border-slate-800'}`}>
                                    <div className="flex justify-between text-slate-500 mb-0.5">
                                        <span className={`font-bold ${log.type === 'ALLOW' ? 'text-emerald-500' : 'text-red-500'}`}>[{log.type}]</span>
                                        <span>{log.time}</span>
                                    </div>
                                    <div className="text-slate-300 leading-tight italic">"{log.msg}"</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Policy Input C2 */}
                    <div className="bg-black border border-red-900/30 p-4 rounded-xl shrink-0">
                        <div className="text-[9px] text-red-700 font-bold uppercase mb-2 tracking-[0.2em]">Compliance Override Console</div>
                        <div className="flex gap-2 items-center bg-red-950/10 p-2 rounded border border-red-500/10">
                            <i className="bi bi-key-fill text-red-500 text-xs"></i>
                            <input 
                              type="text" 
                              value={c2Input}
                              onChange={(e) => setC2Input(e.target.value)}
                              placeholder="Inject DSP-5 License ID..."
                              className="bg-transparent border-none outline-none text-[10px] font-mono text-red-400 flex-1 placeholder:text-red-900/50"
                              onKeyDown={(e) => {
                                  if (e.key === 'Enter') setC2Input("");
                              }}
                            />
                        </div>
                    </div>
                </div>

            </div>

            {/* Footer Status */}
            <div className="h-8 bg-[#0a0a0a] border-t border-slate-800 flex items-center justify-between px-4 z-10 shrink-0">
                <div className="flex items-center gap-4 text-[9px] font-bold text-slate-700 uppercase tracking-[0.2em]">
                    <span>Policy Hash: V-2025-04A</span>
                    <span className="w-1 h-1 bg-slate-800 rounded-full"></span>
                    <span>Signers: 4/4 (FAA/DoD/State/Kernel)</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-[9px] text-red-600 font-bold uppercase">Root Policy Layer Active</span>
                    <div className="w-2 h-2 rounded-full bg-red-600 shadow-[0_0_5px_#ef4444]"></div>
                </div>
            </div>
        </div>
    );
};

export default VanceExportEngine;
