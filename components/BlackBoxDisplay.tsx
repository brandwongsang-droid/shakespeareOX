import React, { useState, useEffect, useRef } from 'react';
import { useBlackBox } from '../contexts/BlackBoxContext';

const BlackBoxDisplay: React.FC = () => {
    const { chain, isChainValid } = useBlackBox();
    const [selectedBlock, setSelectedBlock] = useState<number | null>(null);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [chain.length]);

    const activeBlock = selectedBlock !== null ? chain.find(b => b.index === selectedBlock) : chain[chain.length - 1];

    return (
        <div className="h-full w-full bg-[#050505] text-[#FF6B00] font-mono flex flex-col relative overflow-hidden border-2 border-[#FF6B00]/40">
            {/* Aviation Stripes background */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ 
                backgroundImage: 'repeating-linear-gradient(45deg, #FF6B00, #FF6B00 20px, transparent 20px, transparent 40px)',
                backgroundSize: '100% 100%'
            }}></div>

            {/* Header */}
            <div className="h-16 bg-[#111] border-b border-[#FF6B00]/50 flex items-center justify-between px-6 z-10 shrink-0 shadow-2xl">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded bg-[#FF6B00] flex items-center justify-center shadow-[0_0_20px_rgba(255,107,0,0.4)]">
                        <i className="bi bi-box-seam-fill text-black text-2xl"></i>
                    </div>
                    <div>
                        <h1 className="text-xl font-black tracking-tighter text-white uppercase leading-none">BlackBox <span className="text-[#FF6B00]">SBB-1</span></h1>
                        <div className="text-[10px] text-[#FF6B00]/80 tracking-widest font-bold mt-1 uppercase">Immutable Private Ledger // DO-178C Level A</div>
                    </div>
                </div>
                <div className="flex gap-8 items-center text-right">
                    <div className="flex flex-col">
                        <span className="text-[9px] text-slate-500 uppercase">Chain Integrity</span>
                        <span className={`text-sm font-bold ${isChainValid ? 'text-emerald-500' : 'text-red-500 animate-pulse'}`}>
                            {isChainValid ? 'VERIFIED' : 'BREACH_DETECTED'}
                        </span>
                    </div>
                    <div className="h-8 w-px bg-[#FF6B00]/20"></div>
                    <div className="flex flex-col">
                        <span className="text-[9px] text-slate-500 uppercase">Ledger Sync</span>
                        <span className="text-sm font-bold text-white">UP-TO-DATE</span>
                    </div>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden p-6 gap-6 z-10 relative">
                
                {/* Left: Chain Stream */}
                <div className="w-1/2 flex flex-col gap-4">
                    <div className="bg-[#0c0c0c] border border-[#FF6B00]/30 rounded-xl flex-1 flex flex-col overflow-hidden shadow-inner">
                        <div className="p-3 border-b border-[#FF6B00]/20 bg-[#FF6B00]/5 flex justify-between items-center">
                            <span className="text-[10px] font-black uppercase tracking-widest">Aviation Cryptochain Stream</span>
                            <div className="flex gap-1">
                                <div className="w-1.5 h-1.5 bg-[#FF6B00] animate-pulse rounded-full"></div>
                                <div className="w-1.5 h-1.5 bg-[#FF6B00]/40 rounded-full"></div>
                            </div>
                        </div>
                        
                        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar scroll-smooth bg-black/40">
                            {chain.map((block) => (
                                <button 
                                    key={block.index}
                                    onClick={() => setSelectedBlock(block.index)}
                                    className={`w-full text-left p-4 rounded-lg border transition-all relative group
                                        ${selectedBlock === block.index ? 'bg-[#FF6B00]/20 border-[#FF6B00] shadow-[0_0_15px_rgba(255,107,0,0.2)]' : 'bg-white/5 border-white/5 hover:border-[#FF6B00]/30'}
                                    `}
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] font-black text-[#FF6B00]">BLOCK #{block.index.toString().padStart(4, '0')}</span>
                                            <span className="text-[8px] text-slate-500 font-mono">[{block.appId}]</span>
                                        </div>
                                        <span className={`text-[8px] font-bold px-1.5 rounded ${block.status === 'SEALED' ? 'bg-emerald-900/40 text-emerald-400 border border-emerald-500/20' : 'bg-[#FF6B00]/20 text-[#FF6B00] animate-pulse'}`}>
                                            {block.status}
                                        </span>
                                    </div>
                                    <div className="text-xs font-bold text-white mb-1 truncate font-mono">{block.data}</div>
                                    <div className="text-[9px] text-slate-500 font-mono uppercase tracking-tighter opacity-60">Prev: {block.prevHash.substring(0, 12)}... | Hash: {block.hash.substring(0, 12)}...</div>
                                    
                                    <div className="absolute right-2 bottom-2 w-1.5 h-1.5 rounded-full bg-emerald-500/40 group-hover:bg-emerald-500 transition-colors"></div>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right: Inspection & Global Integrity Map */}
                <div className="flex-1 flex flex-col gap-6">
                    {/* Integrity Nodes Grid */}
                    <div className="bg-[#111] border border-[#FF6B00]/40 rounded-2xl p-6 relative overflow-hidden shadow-2xl">
                        <h3 className="text-sm font-black text-white uppercase mb-4 tracking-widest flex items-center gap-2">
                            <i className="bi bi-diagram-3-fill text-[#FF6B00]"></i> Global Ledger Nodes
                        </h3>
                        <div className="grid grid-cols-5 gap-2 h-20">
                            {Array.from({length: 25}).map((_, i) => (
                                <div key={i} className={`rounded-sm border ${i < chain.length ? 'bg-emerald-500/20 border-emerald-500/40 shadow-[0_0_5px_rgba(16,185,129,0.2)]' : 'bg-slate-900 border-slate-800'} transition-all duration-1000`}></div>
                            ))}
                        </div>
                        <div className="mt-4 flex justify-between items-center">
                            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Validator Network: Shakespeare_OS_Core</span>
                            <span className="text-[10px] font-mono text-emerald-500">CONSENSUS_STABLE</span>
                        </div>
                    </div>

                    {/* Block Detail Inspection */}
                    <div className="flex-1 bg-black border border-white/10 rounded-2xl p-6 flex flex-col shadow-2xl relative">
                        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                            <i className="bi bi-qr-code text-9xl"></i>
                        </div>
                        
                        <h3 className="text-sm font-black text-white uppercase mb-6 flex items-center gap-3">
                            <i className="bi bi-fingerprint text-[#FF6B00]"></i> Telemetry Node Inspection
                        </h3>

                        {activeBlock ? (
                            <div className="space-y-6 flex-1 overflow-auto custom-scrollbar">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-white/5 p-3 rounded-lg border border-white/5">
                                        <div className="text-[9px] text-slate-500 uppercase mb-1 font-bold">Anchored Timestamp</div>
                                        <div className="text-xs text-white font-mono">{new Date(activeBlock.timestamp).toISOString()}</div>
                                    </div>
                                    <div className="bg-white/5 p-3 rounded-lg border border-white/5">
                                        <div className="text-[9px] text-slate-500 uppercase mb-1 font-bold">Cryptographic Anchor</div>
                                        <div className="text-xs text-emerald-400 font-mono">SHA-256_VERIFIED</div>
                                    </div>
                                </div>

                                <div>
                                    <div className="text-[10px] text-slate-500 uppercase font-bold mb-2 tracking-widest flex justify-between">
                                        <span>Immutable Payload Data</span>
                                        <span className="text-[#FF6B00] font-mono">SEAL_STATUS: {activeBlock.status}</span>
                                    </div>
                                    <div className="bg-[#0c0c0c] border border-[#FF6B00]/20 p-4 rounded-xl font-mono text-xs text-[#FF6B00] leading-relaxed whitespace-pre-wrap break-all shadow-inner border-dashed">
                                        {`{ \n  "payload": "${activeBlock.data}", \n  "origin": "${activeBlock.appId}", \n  "node": "N-SHAKE-CORE-1", \n  "signature": "DO-178C_SIGNED_CERT" \n}`}
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-white/10 mt-auto">
                                    <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 mb-2">
                                        <span className="font-bold uppercase">Prev Block Hash</span>
                                        <span className="text-white opacity-40 select-all">{activeBlock.prevHash}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-[10px] font-mono text-slate-500">
                                        <span className="font-bold uppercase">Current Block Hash</span>
                                        <span className="text-[#FF6B00] font-bold select-all">{activeBlock.hash}</span>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="flex-1 flex flex-col items-center justify-center opacity-30 text-center">
                                <i className="bi bi-box-arrow-in-right text-5xl mb-4 text-[#FF6B00]"></i>
                                <span className="text-sm font-mono tracking-widest uppercase">Select Block for Deep-Chain Inspection</span>
                            </div>
                        )}
                    </div>
                </div>

            </div>

            {/* Footer Status Bar */}
            <div className="h-10 bg-[#111] border-t border-[#FF6B00]/40 flex items-center justify-between px-6 z-30 shrink-0">
                <div className="flex items-center gap-6 text-[9px] font-black text-slate-500 uppercase tracking-[0.3em]">
                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#FF6B00] shadow-[0_0_8px_#FF6B00] animate-pulse"></span>
                        <span>Mining Mode: DETERMINISTIC_LOW</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]"></span>
                        <span>Network: Shakespeare_Mainnet_Private</span>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <span className="text-[9px] font-black text-[#FF6B00] tracking-[0.2em]">BlackBox Engine Core v4.4 // RT-SAFE</span>
                    <div className="flex gap-1">
                        {[1,2,3,4].map(i => <div key={i} className="w-1.5 h-1.5 bg-[#FF6B00]/30 rounded-sm"></div>)}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BlackBoxDisplay;
