import React, { useState, useEffect } from 'react';
import { useCrypto } from '../contexts/CryptoContext';

const MercutioVault: React.FC = () => {
    const { crypto, triggerSelfDestruct, performAttestation } = useCrypto();
    const [vaultRotation, setVaultRotation] = useState(0);
    const [statusLog, setStatusLog] = useState<{msg: string, time: string, type: 'INFO' | 'WARN' | 'CRIT'}[]>([]);

    useEffect(() => {
        const interval = setInterval(() => {
            setVaultRotation(r => (r + 0.4) % 360);
        }, 50);
        return () => clearInterval(interval);
    }, []);

    const addLog = (msg: string, type: 'INFO' | 'WARN' | 'CRIT' = 'INFO') => {
        setStatusLog(prev => [{ msg, time: new Date().toLocaleTimeString(), type }, ...prev].slice(0, 12));
    };

    const handleReAttest = () => {
        addLog("Hardware Enclave Rescan Initiated", "INFO");
        performAttestation();
    };

    return (
        <div className="h-full w-full bg-[#020305] text-[#d4af37] font-mono flex flex-col relative overflow-hidden border-2 border-[#d4af37]/30">
            {/* HUD Scanlines */}
            <div className="absolute inset-0 pointer-events-none opacity-20 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,3px_100%]"></div>
            
            {/* Cyber Grid Background */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ 
                backgroundImage: 'linear-gradient(#d4af37 1px, transparent 1px), linear-gradient(90deg, #d4af37 1px, transparent 1px)', 
                backgroundSize: '40px 40px' 
            }}></div>

            {/* Header */}
            <div className="h-16 bg-black/80 backdrop-blur-xl border-b border-[#d4af37]/20 flex items-center justify-between px-6 z-10 shadow-2xl">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-sm border-2 border-[#d4af37]/40 bg-[#d4af37]/5 flex items-center justify-center relative overflow-hidden group">
                        <i className={`bi ${crypto.vaultState === 'ENTROPY_COLLAPSE' ? 'bi-shield-slash-fill text-red-500' : 'bi-pentagon-half text-[#d4af37]'} text-xl z-10 transition-all`}></i>
                        <div className="absolute inset-0 bg-white/5 group-hover:bg-white/10 transition-colors"></div>
                    </div>
                    <div>
                        <h1 className="text-xl font-black tracking-[0.4em] text-white uppercase italic">Digital <span className="text-[#d4af37]">Fortress</span></h1>
                        <div className="text-[8px] text-[#d4af37]/50 tracking-[0.5em] font-bold">KEYLESS SILICON-BOUND ATTESTATION // FIPS 140-3 LEVEL 4</div>
                    </div>
                </div>
                <div className="flex gap-8 items-center text-right">
                    <div className="flex flex-col">
                        <span className="text-[8px] text-slate-500 uppercase tracking-widest font-black">Boot Chain</span>
                        <span className="text-[10px] font-bold text-emerald-500">VERIFIED_SEALED</span>
                    </div>
                    <div className="h-8 w-px bg-white/10"></div>
                    <div className="flex flex-col">
                        <span className="text-[8px] text-slate-500 uppercase tracking-widest font-black">Attestation Status</span>
                        <span className={`text-[10px] font-bold ${crypto.attestationStatus === 'SECURE' ? 'text-emerald-500' : 'text-red-500 animate-pulse'}`}>
                            {crypto.attestationStatus}
                        </span>
                    </div>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden p-6 gap-6 z-10 relative">
                
                {/* Left: Core Visual & Silicon Variance */}
                <div className="w-[55%] flex flex-col gap-6">
                    <div className="flex-1 bg-black/60 backdrop-blur-md border border-white/5 rounded-3xl relative overflow-hidden shadow-[inset_0_0_100px_rgba(0,0,0,0.8)] flex flex-col">
                        <div className="p-5 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
                            <div className="flex items-center gap-3">
                                <div className="w-2 h-2 rounded-full bg-[#d4af37] animate-pulse"></div>
                                <span className="text-[10px] font-black uppercase tracking-[0.3em]">Hardware Silicon PUF Envelope</span>
                            </div>
                            <span className="text-[9px] text-blue-400/60 font-mono">QUANTUM_ENTROPY_FLUX: {crypto.integrityScore.toFixed(2)}%</span>
                        </div>
                        
                        <div className="flex-1 flex flex-col p-8 items-center justify-center relative">
                            {/* Fortress Core Visual */}
                            <div className="relative w-80 h-80 flex items-center justify-center">
                                {/* Orbital Data Rings */}
                                <div className="absolute inset-0 border border-white/5 rounded-full animate-[spin_30s_linear_infinite]"></div>
                                <div className="absolute inset-8 border border-dashed border-[#d4af37]/20 rounded-full animate-[spin_20s_linear_infinite_reverse]"></div>
                                <div className="absolute inset-20 border border-blue-500/10 rounded-full"></div>
                                
                                {/* The Keyless Core */}
                                <div 
                                    className="w-48 h-48 relative transition-all duration-700 preserve-3d"
                                    style={{ transform: `rotateY(${vaultRotation}deg) rotateX(${vaultRotation/4}deg)` }}
                                >
                                    <div className={`absolute inset-0 border-[3px] rounded-2xl shadow-[0_0_60px_rgba(212,175,55,0.15)] bg-black/80 backdrop-blur-3xl transition-all
                                        ${crypto.vaultState === 'ENTROPY_COLLAPSE' ? 'border-red-600 grayscale' : 'border-[#d4af37]/40'}`}>
                                        
                                        {/* Internal Silicon Map Visual */}
                                        <div className="absolute inset-4 grid grid-cols-4 grid-rows-4 gap-1 opacity-40">
                                            {Array.from({length: 16}).map((_, i) => (
                                                <div key={i} className={`rounded-sm border ${crypto.vaultState === 'ENTROPY_COLLAPSE' ? 'bg-red-900 border-red-500 animate-ping' : 'bg-[#d4af37]/20 border-[#d4af37]/10'}`} 
                                                     style={{ animationDelay: `${i * 100}ms` }}></div>
                                            ))}
                                        </div>

                                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                                            <i className={`bi ${crypto.vaultState === 'ENTROPY_COLLAPSE' ? 'bi-x-octagon-fill' : 'bi-shield-lock-fill'} text-6xl text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.4)]`}></i>
                                            <span className="text-[8px] font-black tracking-widest uppercase mt-4 text-white/50">NO_KEY_PROTOCOL</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Attestation Details Overlay */}
                            <div className="absolute bottom-8 left-8 right-8 flex justify-between items-end">
                                <div className="bg-black/80 border border-white/5 p-4 rounded-2xl backdrop-blur-xl shadow-2xl">
                                    <div className="text-[8px] text-slate-500 uppercase font-black mb-2 tracking-widest italic">Attestation Handle (Hardware-Bound)</div>
                                    <div className="text-[10px] font-mono text-[#d4af37] break-all leading-tight w-64">
                                        {crypto.fingerprint}
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-[8px] text-slate-500 uppercase font-black mb-1">Decryption Mode</div>
                                    <div className="text-[10px] font-bold text-white tracking-tighter bg-[#d4af37]/20 px-2 py-1 rounded border border-[#d4af37]/30 inline-block">
                                        {crypto.mode}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Real-time Silicon Jitter Feed */}
                        <div className="h-20 border-t border-white/5 bg-black/40 flex items-end gap-[1px] px-6 overflow-hidden">
                            {crypto.pufEntropy.concat(crypto.pufEntropy).map((val, i) => (
                                <div 
                                    key={i} 
                                    className={`flex-1 transition-all duration-500 ${crypto.vaultState === 'ENTROPY_COLLAPSE' ? 'bg-red-600' : 'bg-gradient-to-t from-[#d4af37]/30 to-blue-500/10'}`}
                                    style={{ height: `${crypto.vaultState === 'ENTROPY_COLLAPSE' ? 2 : val}%` }}
                                ></div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right: Security Interlocks & Deniability */}
                <div className="flex-1 flex flex-col gap-6">
                    
                    {/* Tamper Interlock Panel */}
                    <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-6 shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#d4af37]/20 to-transparent"></div>
                        <h3 className="text-xs font-black text-white uppercase mb-6 tracking-widest flex items-center gap-3">
                            <i className="bi bi-shield-exclamation text-red-500"></i> Anti-Forensic Interlock
                        </h3>
                        
                        <div className="space-y-5">
                            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 flex flex-col gap-3">
                                <div className="flex justify-between items-center">
                                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Self-Destruct Sequence</span>
                                    <span className="text-[8px] bg-red-900/30 text-red-500 px-2 py-0.5 rounded border border-red-500/20 font-bold">ARMED</span>
                                </div>
                                <p className="text-[9px] text-slate-400 italic leading-relaxed">
                                    System will collapse entropy pool on excessive tamper detection (3 failed attestation cycles).
                                </p>
                                <button 
                                    onClick={() => triggerSelfDestruct()}
                                    className="w-full py-3 rounded-xl border border-red-900/50 bg-red-950/20 text-red-500 text-[10px] font-black uppercase tracking-[0.3em] hover:bg-red-600 hover:text-white transition-all duration-300 shadow-lg shadow-red-900/20"
                                >
                                    Force Entropy Collapse
                                </button>
                            </div>

                            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5">
                                <div className="flex justify-between items-center mb-3">
                                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Plausible Deniability</span>
                                    <span className="text-[9px] text-emerald-500 font-bold">GHOST_ACTIVE</span>
                                </div>
                                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                                    <div className="h-full bg-emerald-500 w-[100%] shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                                </div>
                                <p className="text-[8px] text-slate-500 mt-2 font-mono">ENCRYPTED PARTITION HIDDEN WITHIN PSEUDO-RANDOM NOISE BLOCK #492-F1</p>
                            </div>
                        </div>
                    </div>

                    {/* Attestation Controls */}
                    <div className="bg-[#0a0a0c] border border-blue-900/20 rounded-3xl p-6 shadow-xl">
                        <h3 className="text-[9px] font-black text-blue-400 uppercase mb-5 tracking-[0.4em] flex justify-between items-center">
                            <span>Attestation Rescan</span>
                            <i className="bi bi-cpu text-blue-500"></i>
                        </h3>
                        
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-black/60 p-3 rounded-2xl border border-white/5">
                                    <div className="text-[8px] text-slate-500 uppercase font-black mb-1">Firmware Check</div>
                                    <div className="text-[10px] font-bold text-white">HASH_OK</div>
                                </div>
                                <div className="bg-black/60 p-3 rounded-2xl border border-white/5">
                                    <div className="text-[8px] text-slate-500 uppercase font-black mb-1">TPM Enclave</div>
                                    <div className="text-[10px] font-bold text-white">SEALED</div>
                                </div>
                            </div>
                            
                            <button 
                                onClick={handleReAttest}
                                disabled={crypto.vaultState === 'ATTESTING' || crypto.vaultState === 'ENTROPY_COLLAPSE'}
                                className={`w-full py-4 rounded-2xl border border-blue-900/50 bg-blue-950/20 text-[10px] font-black text-blue-400 transition-all uppercase tracking-[0.4em] flex items-center justify-center gap-3 shadow-lg shadow-black
                                    ${crypto.vaultState === 'ATTESTING' ? 'opacity-50' : 'hover:bg-blue-600 hover:text-white'}`}
                            >
                                {crypto.vaultState === 'ATTESTING' ? <i className="bi bi-arrow-repeat animate-spin"></i> : <i className="bi bi-fingerprint"></i>}
                                Rescan Attestation Chain
                            </button>
                        </div>
                    </div>

                    {/* Non-Bypassable Audit Ledger */}
                    <div className="flex-1 bg-black border border-white/5 rounded-3xl flex flex-col overflow-hidden shadow-2xl">
                        <div className="p-4 bg-white/[0.03] border-b border-white/5 text-[9px] font-black text-slate-500 tracking-[0.4em] uppercase flex items-center gap-3">
                            <i className="bi bi-journal-code text-[#d4af37]"></i> Non-Bypassable Crypto Audit
                        </div>
                        <div className="flex-1 overflow-y-auto p-4 space-y-2 font-mono text-[9px] custom-scrollbar">
                            {statusLog.map((log, i) => (
                                <div key={i} className={`flex gap-3 border-b border-white/5 pb-2 last:border-0 opacity-80 hover:opacity-100 transition-opacity animate-in slide-in-from-left-2 duration-300`}>
                                    <span className="text-blue-500 opacity-40">[{log.time}]</span>
                                    <span className={`${log.type === 'CRIT' ? 'text-red-500' : 'text-slate-300'}`}>{log.msg}</span>
                                    <span className="ml-auto text-slate-700 font-black">HBZK_OK</span>
                                </div>
                            ))}
                            {statusLog.length === 0 && <div className="h-full flex items-center justify-center opacity-10 italic tracking-widest text-[10px]">Secure Enclave Silent...</div>}
                        </div>
                    </div>
                </div>

            </div>

            {/* System Status Footer */}
            <div className="h-10 bg-black border-t border-[#d4af37]/20 flex items-center justify-between px-8 z-30 shrink-0 shadow-[0_-10px_40px_rgba(0,0,0,0.8)]">
                <div className="flex items-center gap-8 text-[8px] font-black text-slate-500 uppercase tracking-[0.4em]">
                    <div className="flex items-center gap-2">
                        <span className={`w-1.5 h-1.5 rounded-full ${crypto.vaultState === 'ENTROPY_COLLAPSE' ? 'bg-red-600' : 'bg-[#d4af37] shadow-[0_0_8px_currentColor]'} transition-colors`}></span>
                        <span>Zero-Key Bus: Active</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_currentColor]"></span>
                        <span>Forward Secrecy: DAL-A Enforced</span>
                    </div>
                </div>
                <div className="flex items-center gap-6">
                    <span className="text-[9px] font-black text-slate-600 tracking-[0.3em] font-mono">DETERMINISTIC_ENVELOPE_v3.2</span>
                    <div className="flex gap-1.5">
                        {[1,2,3,4,5].map(i => <div key={i} className="w-1.5 h-1.5 bg-[#d4af37]/20 rounded-full border border-white/5"></div>)}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MercutioVault;
