import React, { useState, useEffect } from 'react';

const BootScreen = ({ onComplete }: { onComplete: () => void }) => {
    const [lines, setLines] = useState<string[]>([]);
    
    useEffect(() => {
        const sequence = [
            "ShakespeareXOS BIOS v2.8.0-FORTRESS",
            "Copyright (C) 2025 The Globe Corp. All rights reserved.",
            "CPU: Neural Quantum Core @ 128THz // Microcode Verified",
            "Memory: 1024 TB ECC DDR9 // Scrubbing Complete",
            "----------------------------------------------------------",
            "INITIATING ZERO-KEY ATTESTATION CHAIN...",
            "Querying Hardware Security Module (HSM)... [OK]",
            "Validating Silicon PUF signature variance... [MATCH]",
            "Hardware Enclave Attestation... PASSED",
            "Sealing Policy Check (DO-178C)... VERIFIED",
            "Mounting VFS (AES-XTS-512 Quantum-Resistant)...",
            "Keyless Decryption Handle Attached (0x7F...A2)...",
            "Kernel Integrity Proof verified. Integrity Hash: 0x99A...F12",
            "----------------------------------------------------------",
            "Initializing OS Sentinel Guardrails...",
            "Starting Secure Desktop Environment...",
            "ACCESS GRANTED."
        ];

        let delay = 0;
        sequence.forEach((line, i) => {
            const lineDelay = i > 5 && i < 12 ? Math.random() * 600 + 300 : Math.random() * 200 + 100;
            delay += lineDelay;
            setTimeout(() => {
                setLines(prev => [...prev, line]);
                if (i === sequence.length - 1) {
                    setTimeout(onComplete, 1200);
                }
            }, delay);
        });
    }, [onComplete]);

    return (
        <div className="h-full w-full bg-black text-green-500 font-mono p-12 flex flex-col justify-end relative overflow-hidden">
            {/* Background "Fortress" Symbol */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.03] scale-[4] pointer-events-none">
                <i className="bi bi-shield-lock-fill text-white"></i>
            </div>

            <div className="mb-12 relative z-10">
                <div className="flex items-center gap-6 mb-6">
                    <i className="bi bi-lock-fill text-7xl text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.2)]"></i>
                    <div className="h-16 w-px bg-white/10"></div>
                    <div>
                        <h1 className="text-5xl font-black text-white mb-2 tracking-tighter uppercase italic italic">Shakespeare<span className="text-[#d4af37]">XOS</span></h1>
                        <div className="text-xs text-slate-500 font-black tracking-[0.5em] uppercase">Secured by Mercutio Zero-Key Kernel</div>
                    </div>
                </div>
            </div>
            
            <div className="space-y-1 relative z-10 max-w-2xl">
                {lines.map((l, i) => (
                    <div key={i} className={`${l.includes('PASSED') || l.includes('GRANTED') ? 'text-emerald-400 font-black' : l.includes('FAIL') ? 'text-red-500' : 'text-slate-400'}`}>
                        {l.startsWith('---') ? <span className="opacity-20">{l}</span> : `> ${l}`}
                    </div>
                ))}
                <div className="animate-pulse inline-block w-2 h-4 bg-[#d4af37] ml-2"></div>
            </div>

            <div className="absolute bottom-12 right-12 text-right opacity-20">
                <div className="text-[10px] font-black uppercase tracking-widest text-white">DAL-A SAFETY CRITICAL</div>
                <div className="text-[8px] font-mono text-slate-400">BUILD ID: FORTRESS_A1-992</div>
            </div>
        </div>
    );
};

export default BootScreen;
