import React, { useState, useEffect } from 'react';
import { useOS } from '../contexts/OSContext';
import { DomainType, PurposeType, RiskProfile } from '../types';

interface MissionClassification {
    domain: DomainType;
    purpose: PurposeType;
    regBasis: string;
    risk: RiskProfile;
    autonomyLevel: number; // 0-5
}

interface TransitionEvent {
    id: string;
    timestamp: string;
    from: string;
    to: string;
    reason: string;
    authority: string;
}

const ArmstrongMissionEngine: React.FC = () => {
    const { telemetry } = useOS();
    const [isLocked, setIsLocked] = useState(true);
    const [currentClass, setCurrentClass] = useState<MissionClassification>({
        domain: 'CIVILIAN',
        purpose: 'PASSENGER',
        regBasis: 'FAA Part 121',
        risk: 'STANDARD',
        autonomyLevel: 2
    });

    const [events, setEvents] = useState<TransitionEvent[]>([
        { id: '1', timestamp: '10:00:00', from: 'NULL', to: 'CIVILIAN/PAX', reason: 'Pre-flight Initialization', authority: 'DISPATCH-SYS' },
        { id: '2', timestamp: '10:15:22', from: 'CIVILIAN/PAX', to: 'LOCKED', reason: 'Dispatch Release Signed', authority: 'PIC-SHAKESPEARE' }
    ]);

    const [c2Input, setC2Input] = useState("");

    // Monitor for reclassification triggers (e.g. Speed/Altitude mismatch or Emergency)
    useEffect(() => {
        if (telemetry.velocity > 3500 && currentClass.domain === 'CIVILIAN') {
            // High velocity civilian flight might trigger an experimental/military warning
            console.warn("Telemetry contradiction: Civilian envelope exceeded.");
        }
    }, [telemetry.velocity, currentClass.domain]);

    const triggerEmergency = () => {
        setIsLocked(false);
        const newClass: MissionClassification = { ...currentClass, risk: 'CRITICAL' };
        setCurrentClass(newClass);
        setEvents(prev => [{
            id: Date.now().toString(),
            timestamp: new Date().toLocaleTimeString(),
            from: 'CIVILIAN/PAX',
            to: 'EMERGENCY_OVERRIDE',
            reason: 'Squawk 7700 Detected',
            authority: 'KERNEL_AUTO'
        }, ...prev]);
    };

    const getRiskColor = (risk: RiskProfile) => {
        switch (risk) {
            case 'LOW': return 'text-emerald-400';
            case 'STANDARD': return 'text-blue-400';
            case 'ELEVATED': return 'text-amber-400';
            case 'CRITICAL': return 'text-red-500 animate-pulse';
            default: return 'text-slate-400';
        }
    };

    return (
        <div className="h-full w-full bg-[#08090a] text-slate-200 font-sans flex flex-col relative overflow-hidden border-2 border-slate-800 rounded-lg">
            {/* HUD-style Grid Overlay */}
            <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(#3b82f6 1px, transparent 1px), linear-gradient(90deg, #3b82f6 1px, transparent 1px)', backgroundSize: '60px 60px' }}></div>

            {/* Header */}
            <div className="h-16 bg-[#0f1115] border-b border-blue-900/50 flex items-center justify-between px-6 z-10 shrink-0 shadow-lg">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded bg-blue-900/20 border border-blue-500/30 flex items-center justify-center relative">
                        <i className="bi bi-clipboard-check-fill text-blue-400 text-xl"></i>
                        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-[#0f1115] flex items-center justify-center">
                            <i className="bi bi-check text-[10px] text-black font-bold"></i>
                        </div>
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-white tracking-widest uppercase">Armstrong <span className="text-blue-500">Mission Engine</span></h1>
                        <div className="text-[10px] text-blue-400/70 font-mono tracking-wider">AUTHORITATIVE CLASSIFICATION CORE</div>
                    </div>
                </div>
                
                <div className="flex gap-4 items-center">
                    <div className={`px-4 py-2 rounded-lg border flex items-center gap-3 transition-all duration-500 ${isLocked ? 'bg-emerald-900/20 border-emerald-500/50' : 'bg-red-900/20 border-red-500/50'}`}>
                        <i className={`bi ${isLocked ? 'bi-lock-fill text-emerald-400' : 'bi-unlock-fill text-red-500 animate-pulse'}`}></i>
                        <span className={`text-xs font-bold tracking-widest uppercase ${isLocked ? 'text-emerald-400' : 'text-red-500'}`}>
                            {isLocked ? 'Authoritative Lock' : 'Dynamic Unlocked'}
                        </span>
                    </div>
                    <button onClick={triggerEmergency} className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded font-bold text-xs uppercase tracking-tighter shadow-lg shadow-red-900/20">
                        Signal 7700
                    </button>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden p-6 gap-6 z-10">
                
                {/* Left: Classification Matrix */}
                <div className="w-1/3 flex flex-col gap-4 shrink-0">
                    <div className="bg-[#111418] border border-blue-900/20 rounded-xl p-5 shadow-xl">
                        <h3 className="text-xs font-bold text-blue-500 uppercase mb-6 tracking-widest border-b border-blue-900/20 pb-2 flex justify-between">
                            <span>Mission DNA</span>
                            <span className="text-[10px] text-slate-600">ID: SHA-992-ALPHA</span>
                        </h3>
                        
                        <div className="space-y-6">
                            {[
                                { label: 'Domain', val: currentClass.domain, icon: 'bi-globe' },
                                { label: 'Purpose', val: currentClass.purpose, icon: 'bi-briefcase' },
                                { label: 'Reg. Basis', val: currentClass.regBasis, icon: 'bi-file-earmark-ruled' },
                                { label: 'Risk Profile', val: currentClass.risk, icon: 'bi-exclamation-triangle', color: getRiskColor(currentClass.risk) },
                                { label: 'Autonomy Level', val: `L${currentClass.autonomyLevel} - Supervised`, icon: 'bi-robot' },
                            ].map((item, i) => (
                                <div key={i} className="flex items-center gap-4 group">
                                    <div className="w-8 h-8 rounded bg-slate-800/50 flex items-center justify-center text-slate-500 group-hover:text-blue-400 transition-colors">
                                        <i className={`bi ${item.icon}`}></i>
                                    </div>
                                    <div className="flex-1">
                                        <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">{item.label}</div>
                                        <div className={`text-sm font-mono font-bold uppercase ${item.color || 'text-white'}`}>{item.val}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* C2 Command Integration */}
                    <div className="bg-black/50 border border-blue-900/30 p-4 rounded-xl">
                        <div className="text-[9px] text-blue-700 font-bold uppercase mb-2 tracking-[0.2em]">Reclassification PTT</div>
                        <div className="flex gap-2 items-center bg-blue-950/20 p-2 rounded border border-blue-500/10">
                            <i className="bi bi-mic-fill text-blue-500 text-xs"></i>
                            <input 
                              type="text" 
                              value={c2Input}
                              onChange={(e) => setC2Input(e.target.value)}
                              placeholder="Request ferry flight status..."
                              className="bg-transparent border-none outline-none text-[10px] font-mono text-blue-400 flex-1 placeholder:text-blue-900"
                              onKeyDown={(e) => {
                                  if (e.key === 'Enter') setC2Input("");
                              }}
                            />
                        </div>
                    </div>
                </div>

                {/* Right: Transition Engine & Log */}
                <div className="flex-1 flex flex-col gap-6">
                    {/* Visual Matrix Flow */}
                    <div className="bg-[#0c0e12] border border-blue-900/20 rounded-xl p-6 flex flex-col relative overflow-hidden h-48">
                         <div className="absolute top-0 right-0 p-4 opacity-10">
                             <i className="bi bi-diagram-3-fill text-9xl text-blue-500"></i>
                         </div>
                         <h3 className="text-xs font-bold text-slate-400 uppercase mb-4">Downstream Dependency Pulse</h3>
                         <div className="flex-1 flex items-center justify-around">
                             {[
                                 { name: 'GODDARD', label: 'Regulations', status: 'ACTIVE' },
                                 { name: 'EISENHOWER', label: 'Control Laws', status: 'LOCKED' },
                                 { name: 'SENTINEL', label: 'Guardrails', status: 'ACTIVE' },
                                 { name: 'HUGHES', label: 'Identity', status: 'VERIFIED' },
                             ].map((sys, i) => (
                                 <div key={i} className="flex flex-col items-center gap-2">
                                     <div className={`w-12 h-12 rounded-lg border-2 flex items-center justify-center text-xl transition-all ${isLocked ? 'border-blue-500/40 text-blue-400 bg-blue-900/10' : 'border-red-500/40 text-red-400 animate-pulse'}`}>
                                         <i className={`bi ${i === 0 ? 'bi-shield' : i === 1 ? 'bi-sliders' : i === 2 ? 'bi-shield-check' : 'bi-person-vcard'}`}></i>
                                     </div>
                                     <div className="text-center">
                                         <div className="text-[10px] font-bold text-white uppercase">{sys.name}</div>
                                         <div className="text-[8px] text-slate-600 font-mono">{sys.status}</div>
                                     </div>
                                 </div>
                             ))}
                         </div>
                    </div>

                    {/* Transition Log */}
                    <div className="flex-1 bg-[#0a0a0c] border border-slate-800 rounded-xl overflow-hidden flex flex-col shadow-2xl">
                        <div className="p-4 border-b border-slate-800 bg-[#11131a] flex justify-between items-center">
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <i className="bi bi-clock-history"></i>
                                Immutable Audit Ledger
                            </h3>
                            <div className="text-[10px] font-mono text-emerald-500">SIGNATURE: 0x88F2...B2</div>
                        </div>
                        <div className="flex-1 overflow-y-auto p-4 space-y-3">
                            {events.map(event => (
                                <div key={event.id} className="text-xs font-mono border-l-2 border-blue-900 pl-4 py-2 bg-blue-950/5 hover:bg-blue-950/10 transition-colors">
                                    <div className="flex justify-between text-slate-500 mb-1">
                                        <span className="font-bold text-blue-400">[{event.timestamp}]</span>
                                        <span>BY: {event.authority}</span>
                                    </div>
                                    <div className="flex gap-2 items-center">
                                        <span className="text-slate-400">{event.from}</span>
                                        <i className="bi bi-arrow-right text-blue-600"></i>
                                        <span className="text-white font-bold">{event.to}</span>
                                    </div>
                                    <div className="mt-1 text-slate-500 italic text-[10px]">Reason: {event.reason}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

            </div>

            {/* Status Footer */}
            <div className="h-8 bg-[#0a100c] border-t border-slate-800 flex items-center justify-between px-4 z-10 shrink-0">
                <div className="flex items-center gap-4 text-[9px] font-bold text-slate-600 uppercase tracking-[0.2em]">
                    <span>Contract Hash: SHA-M-2025-001</span>
                    <span className="w-1 h-1 bg-slate-800 rounded-full"></span>
                    <span>State: DETERMINISTIC_LOCK</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-[9px] text-blue-500 font-bold">ARMSTRONG_KERNEL_ACTIVE</span>
                    <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_5px_#3b82f6]"></div>
                </div>
            </div>
        </div>
    );
};

export default ArmstrongMissionEngine;
