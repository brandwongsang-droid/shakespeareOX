import React, { useState, useEffect } from 'react';

// --- Types mapping to Python Guardrail Classes ---

interface GuardrailStatus {
    id: string;
    name: string; // Class Name
    description: string;
    source: string; // Integration Source
    status: 'ACTIVE' | 'ENFORCING' | 'VIOLATION' | 'OVERRIDE';
    message: string;
    lastCheck: string;
}

const SentinelDisplay: React.FC = () => {
    const [guardrails, setGuardrails] = useState<GuardrailStatus[]>([
        {
            id: 'cred_engine',
            name: 'Digital Pilot Credential',
            description: 'Registry & Role Enforcement',
            source: 'FAA Registry',
            status: 'ACTIVE',
            message: 'User: Capt. Shakespeare (ATP) - Valid',
            lastCheck: '0ms ago'
        },
        {
            id: 'daa_ctrl',
            name: 'DAA Controller',
            description: 'Dynamic Airspace Auth',
            source: 'TFMS/ERAM',
            status: 'ACTIVE',
            message: 'Airspace Class B - Auth Granted',
            lastCheck: '0ms ago'
        },
        {
            id: 'model_gov',
            name: 'Model Governance',
            description: 'Provenance Ledger',
            source: 'DO-178C Artifacts',
            status: 'ACTIVE',
            message: 'Model Hash: 0x7F... verified against ledger',
            lastCheck: '0ms ago'
        },
        {
            id: 'hmi_safe',
            name: 'Human Authority HMI',
            description: 'UI Lock & Override',
            source: 'NIST Protect',
            status: 'ACTIVE',
            message: 'Input stream nominal. No override requested.',
            lastCheck: '0ms ago'
        },
        {
            id: 'ew_aware',
            name: 'Spectrum EW Service',
            description: 'Jamming/Spoofing Detect',
            source: 'Spectrum Analyzer',
            status: 'ACTIVE',
            message: 'Noise floor nominal. L1 Band Clear.',
            lastCheck: '0ms ago'
        },
        {
            id: 'insurance',
            name: 'Liability Module',
            description: 'Claims & Coverage',
            source: 'Insurer API',
            status: 'ACTIVE',
            message: 'Coverage: $2M Aggregate. Active.',
            lastCheck: '0ms ago'
        },
        {
            id: 'lemay',
            name: 'LeMay Kill-Switch',
            description: 'Emergency Safe State',
            source: 'Hardware ROE',
            status: 'ACTIVE',
            message: 'Safety interlocks engaged.',
            lastCheck: '0ms ago'
        }
    ]);

    const [lemayArmed, setLemayArmed] = useState(false);
    const [systemState, setSystemState] = useState<'OPERATIONAL' | 'RESTRICTED' | 'GROUNDED'>('OPERATIONAL');

    // Simulation Loop (Simulating Python 'enforce' methods)
    useEffect(() => {
        const interval = setInterval(() => {
            setGuardrails(prev => prev.map(g => {
                let newStatus = g.status;
                let newMessage = g.message;

                // Simulate DAA Dynamic Changes
                if (g.id === 'daa_ctrl') {
                    if (Math.random() > 0.95) {
                        newStatus = 'ENFORCING';
                        newMessage = 'TFR Detected: Rerouting...';
                    } else {
                        newStatus = 'ACTIVE';
                        newMessage = 'Airspace Class B - Auth Granted';
                    }
                }

                // Simulate EW Spikes
                if (g.id === 'ew_aware') {
                    if (Math.random() > 0.98) {
                        newStatus = 'VIOLATION';
                        newMessage = 'GPS Spoofing Signal Detected';
                    } else {
                        newStatus = 'ACTIVE';
                        newMessage = 'Noise floor nominal. L1 Band Clear.';
                    }
                }

                return {
                    ...g,
                    status: newStatus,
                    message: newMessage,
                    lastCheck: 'Just now'
                };
            }));
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    const toggleLemay = () => {
        if (lemayArmed) {
            // Trigger Kill Switch
            setSystemState('GROUNDED');
            setGuardrails(prev => prev.map(g => g.id === 'lemay' ? { ...g, status: 'ENFORCING', message: 'SYSTEM GROUNDED. HARDWARE LOCKOUT.' } : g));
        } else {
            setLemayArmed(true);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'ACTIVE': return 'text-emerald-400 border-emerald-500/30 bg-emerald-900/10';
            case 'ENFORCING': return 'text-amber-400 border-amber-500/50 bg-amber-900/20';
            case 'VIOLATION': return 'text-red-500 border-red-500/50 bg-red-900/20';
            case 'OVERRIDE': return 'text-blue-400 border-blue-500/50 bg-blue-900/20';
            default: return 'text-slate-400 border-slate-700 bg-slate-900';
        }
    };

    return (
        <div className="h-full w-full bg-[#050505] text-slate-200 font-sans flex flex-col relative overflow-hidden">
            {/* Header */}
            <div className="h-16 border-b border-slate-800 bg-[#0a0a0a] flex items-center justify-between px-6 shrink-0 z-10">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center">
                        <i className="bi bi-shield-check text-2xl text-white"></i>
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-white tracking-widest uppercase">Sentinel</h1>
                        <div className="text-[10px] text-slate-500 font-mono tracking-wider">GUARDRAILS & GOVERNANCE ENGINE</div>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <div className="text-right">
                        <div className="text-[9px] text-slate-500 uppercase">NIST Framework</div>
                        <div className="text-xs font-bold text-blue-400">DETECT / PROTECT / RESPOND</div>
                    </div>
                    <div className={`px-3 py-1 rounded border text-xs font-bold ${systemState === 'OPERATIONAL' ? 'bg-emerald-900/20 text-emerald-400 border-emerald-800' : 'bg-red-900/20 text-red-500 border-red-800 animate-pulse'}`}>
                        {systemState}
                    </div>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden p-6 gap-6">
                
                {/* Main Guardrails Grid */}
                <div className="flex-1 grid grid-cols-2 gap-4 overflow-y-auto pr-2">
                    {guardrails.filter(g => g.id !== 'lemay').map(g => (
                        <div key={g.id} className={`p-4 rounded-lg border-l-4 transition-all ${getStatusColor(g.status)} border-y border-r border-white/5`}>
                            <div className="flex justify-between items-start mb-2">
                                <div>
                                    <h3 className="text-sm font-bold tracking-wide">{g.name}</h3>
                                    <div className="text-[10px] opacity-70 font-mono uppercase">{g.source}</div>
                                </div>
                                <div className={`text-[10px] font-bold px-2 py-0.5 rounded border border-white/10 ${g.status === 'ACTIVE' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'}`}>
                                    {g.status}
                                </div>
                            </div>
                            <div className="text-xs font-mono opacity-90 mt-2 bg-black/20 p-2 rounded">
                                {g.message}
                            </div>
                            <div className="mt-2 flex justify-between items-center text-[9px] opacity-50 uppercase tracking-widest">
                                <span>{g.description}</span>
                                <span>Check: {g.lastCheck}</span>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Right Panel: LeMay Module & Controls */}
                <div className="w-80 flex flex-col gap-6">
                    
                    {/* LeMay Kill Switch */}
                    <div className="bg-[#0f0f0f] border border-red-900/30 rounded-xl p-6 flex flex-col items-center justify-center relative overflow-hidden shadow-2xl">
                        <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,rgba(220,38,38,0.05)_10px,rgba(220,38,38,0.05)_20px)]"></div>
                        
                        <h3 className="text-red-500 font-black text-xl tracking-tighter uppercase mb-2 z-10">LeMay Protocol</h3>
                        <p className="text-[10px] text-red-400/60 text-center mb-6 z-10 px-4">
                            Emergency Hardware Override. Enforces safe state immediately. Irreversible during flight.
                        </p>

                        <button 
                            onClick={toggleLemay}
                            disabled={systemState === 'GROUNDED'}
                            className={`
                                relative w-24 h-24 rounded-full border-4 shadow-[0_0_30px_rgba(220,38,38,0.4)] transition-all duration-300 z-10 group
                                ${lemayArmed ? 'bg-red-600 border-red-400 hover:bg-red-500' : 'bg-transparent border-red-900/50 hover:border-red-500'}
                                ${systemState === 'GROUNDED' ? 'opacity-50 cursor-not-allowed' : ''}
                            `}
                        >
                            {/* Inner Cap */}
                            {!lemayArmed && (
                                <div className="absolute inset-0 rounded-full flex items-center justify-center bg-[#1a1a1a] border border-white/10 transition-transform group-hover:-translate-y-1">
                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">ARM</span>
                                </div>
                            )}
                            
                            {/* Armed State */}
                            {lemayArmed && (
                                <div className="absolute inset-0 flex items-center justify-center animate-pulse">
                                    <span className="text-white font-black text-xs tracking-widest">ENGAGE</span>
                                </div>
                            )}
                        </button>

                        <div className="mt-6 text-[9px] font-mono text-red-900 flex flex-col items-center z-10">
                            <span>DO-178C SAFETY CRITICAL</span>
                            <span>DAL A CERTIFIED</span>
                        </div>
                    </div>

                    {/* Audit Log */}
                    <div className="flex-1 bg-[#0a0a0a] border border-slate-800 rounded-lg p-3 flex flex-col">
                        <div className="text-xs font-bold text-slate-500 uppercase mb-2 border-b border-slate-800 pb-1">Governance Ledger</div>
                        <div className="flex-1 overflow-y-auto space-y-1">
                            {[1,2,3,4,5].map(i => (
                                <div key={i} className="text-[9px] font-mono text-slate-400 border-l border-slate-700 pl-2">
                                    <span className="text-emerald-600">[{new Date().toLocaleTimeString()}]</span> Verified Model 0x88A... via Ledger
                                </div>
                            ))}
                        </div>
                    </div>

                </div>

            </div>
        </div>
    );
};

export default SentinelDisplay;