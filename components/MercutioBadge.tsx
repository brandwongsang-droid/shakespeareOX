
import React from 'react';
import { useCrypto } from '../contexts/CryptoContext';

const MercutioBadge: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
    const { crypto } = useCrypto();

    if (compact) {
        return (
            <div className="flex items-center gap-2 px-2 py-1 bg-black/60 border border-[#d4af37]/30 rounded-md backdrop-blur-md">
                {/* Fixed: Replaced 'ROTATING' with valid 'ATTESTING' state */}
                <div className={`w-1.5 h-1.5 rounded-full ${crypto.vaultState === 'ATTESTING' ? 'bg-blue-400 animate-ping' : 'bg-[#d4af37] shadow-[0_0_5px_#d4af37]'}`}></div>
                <span className="text-[8px] font-black text-[#d4af37] tracking-widest uppercase">PUF SECURED</span>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-1 p-2 bg-[#050505]/80 border border-[#d4af37]/20 rounded-lg backdrop-blur-xl shadow-lg group hover:border-[#d4af37]/50 transition-all">
            <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                    {/* Fixed: Replaced 'ROTATING' with valid 'ATTESTING' state */}
                    <i className={`bi bi-key-fill text-[10px] ${crypto.vaultState === 'ATTESTING' ? 'text-blue-400 animate-spin' : 'text-[#d4af37]'}`}></i>
                    <span className="text-[9px] font-black text-white tracking-[0.2em] uppercase">Mercutio Vault</span>
                </div>
                <div className="flex gap-0.5 h-3 items-end">
                    {crypto.pufEntropy.slice(0, 8).map((val, i) => (
                        <div key={i} className="w-[2px] bg-[#d4af37]/40" style={{ height: `${val}%` }}></div>
                    ))}
                </div>
            </div>
            <div className="flex justify-between items-center mt-1">
                <span className="text-[7px] font-mono text-[#d4af37]/60 truncate w-24">{crypto.fingerprint}</span>
                {/* Fixed: Replaced 'ROTATING' with valid 'ATTESTING' state */}
                <span className={`text-[7px] font-bold px-1 rounded ${crypto.vaultState === 'ATTESTING' ? 'bg-blue-900/40 text-blue-300' : 'bg-[#d4af37]/10 text-[#d4af37]'}`}>
                    {crypto.vaultState}
                </span>
            </div>
        </div>
    );
};

export default MercutioBadge;
