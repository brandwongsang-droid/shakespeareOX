import React, { useState, useEffect } from 'react';
import { useOS } from '../contexts/OSContext';

interface RegulatoryRule {
    id: string;
    source: 'FAA' | 'EASA' | 'ICAO' | 'TFR';
    title: string;
    status: 'PASS' | 'WARN' | 'BLOCK' | 'INACTIVE';
    logic: string;
    lastChecked: string;
}

const INITIAL_RULES: RegulatoryRule[] = [
    { id: '14-CFR-91.175', source: 'FAA', title: 'Takeoff Minimums', status: 'PASS', logic: 'Vis > 1/2 SM AND RVR > 2400', lastChecked: '50ms' },
    { id: 'ICAO-DOC-4444', source: 'ICAO', title: 'Horizontal Separation', status: 'PASS', logic: 'Dist > 5nm OR Wake-Turbulence-Limit', lastChecked: '50ms' },
    { id: 'AD-2025-04-01', source: 'FAA', title: 'Airworthiness Directive: Actuators', status: 'PASS', logic: 'Eisenhower-Service-Life < 4500h', lastChecked: '250ms' },
    { id: 'TFR-25-8821', source: 'TFR', title: 'VIP Airspace Movement', status: 'PASS', logic: 'Lat/Lon NOT IN GeoPoly(Sector_A)', lastChecked: '10ms' },
    { id: 'EASA-ORO-FTL', source: 'EASA', title: 'Crew Fatigue Limit', status: 'WARN', logic: 'Duty-Time < 12h AND Rest-Remaining > 8h', lastChecked: '1s' },
];

const GoddardRegulationEngine: React.FC = () => {
    const { telemetry } = useOS();
    const [rules, setRules] = useState<RegulatoryRule[]>(INITIAL_RULES);
    const [activeTab, setActiveTab] = useState<'MONITOR' | 'REGISTRY' | 'AUDIT'>('MONITOR');
    const [shieldIntegrity, setShieldIntegrity] = useState(100);
    const [c2Input, setC2Input] = useState("");

    // Evaluation Simulation
    useEffect(() => {
        const interval = setInterval(() => {
            setRules(prev => prev.map(rule => {
                // Simulate dynamic changes based on "telemetry"
                if (rule.id === '14-CFR-91.175' && telemetry.velocity > 2000) {
                    return { ...rule, status: 'PASS', lastChecked: '4ms' };
                }
                // Random drift for demo
                if (Math.random() > 0.98) {
                    const statuses: RegulatoryRule['status'][] = ['PASS', 'PASS', 'WARN', 'BLOCK'];
                    return { ...rule, status: statuses[Math.floor(Math.random() * 4)], lastChecked: '12ms' };
                }
                return { ...rule, lastChecked: '4ms' };
            }));

            const passCount = rules.filter(r => r.status === 'PASS').length;
            setShieldIntegrity(Math.round((passCount / rules.length) * 100));
        }, 1000);
        return () => clearInterval(interval);
    }, [rules.length, telemetry.velocity]);

    return (
        <div className="h-full w-full bg-[#050505] text-emerald-50 font-sans flex flex-col relative overflow-hidden border-2 border-emerald-900/30 rounded-lg">
            {/* Tactical Grid Overlay */}
            <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'linear-gradient(#10b981 1px, transparent 1px), linear-gradient(90deg, #10b981 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>

            {/* Header */}
            <div className="h-16 bg-[#0a100c] border-b border-emerald-900/50 flex items-center justify-between px-6 z-10 shrink-0 shadow-lg">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded bg-emerald-900/20 border border-emerald-500/30 flex items-center justify-center relative overflow-hidden">
                        <i className="bi bi-shield-shaded text-emerald-400 text-xl relative z-10"></i>
                        <div className="absolute inset-0 bg-emerald-500/10 animate-pulse"></div>
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-white tracking-widest uppercase">Goddard <span className="text-emerald-500">Regulation Engine</span></h1>
                        <div className="text-[10px] text-emerald-600 font-mono tracking-wider">DO-178C COMPLIANCE KERNEL</div>
                    </div>
                </div>
                
                <div className="flex gap-4">
                    <div className="flex flex-col items-end">
                        <span className="text-[9px] text-slate-500 uppercase font-bold tracking-widest">Shield Integrity</span>
                        <div className="flex items-center gap-3">
                            <span className={`font-mono text-xl font-bold ${shieldIntegrity > 90 ? 'text-emerald-400' : 'text-amber-500'}`}>{shieldIntegrity}%</span>
                            <div className="w-24 h-2 bg-slate-800 rounded-full overflow-hidden">
                                <div className={`h-full transition-all duration-500 ${shieldIntegrity > 90 ? 'bg-emerald-500' : 'bg-amber-500'}`} style={{ width: `${shieldIntegrity}%` }}></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden p-4 gap-4 z-10">
                {/* Sidebar Navigation */}
                <div className="w-48 flex flex-col gap-2 shrink-0">
                    {['MONITOR', 'REGISTRY', 'AUDIT'].map(tab => (
                        <button 
                            key={tab}
                            onClick={() => setActiveTab(tab as any)}
                            className={`px-4 py-3 rounded-lg text-left text-xs font-bold transition-all border flex items-center gap-3
                                ${activeTab === tab 
                                    ? 'bg-emerald-900/30 border-emerald-500 text-emerald-400 shadow-lg shadow-emerald-900/20' 
                                    : 'bg-[#0f1110] border-emerald-900/20 text-emerald-800 hover:text-emerald-600'
                                }`}
                        >
                            <i className={`bi ${tab === 'MONITOR' ? 'bi-activity' : tab === 'REGISTRY' ? 'bi-journals' : 'bi-clock-history'}`}></i>
                            {tab}
                        </button>
                    ))}

                    {/* C2 Command Panel Integration */}
                    <div className="mt-auto bg-black/50 border border-emerald-900/30 p-3 rounded-lg">
                        <div className="text-[8px] text-emerald-700 font-bold uppercase mb-2 tracking-widest">Policy Update C2</div>
                        <div className="flex gap-2 items-center bg-emerald-950/20 p-2 rounded border border-emerald-500/10">
                            <input 
                              type="text" 
                              value={c2Input}
                              onChange={(e) => setC2Input(e.target.value)}
                              placeholder="Inject rule..."
                              className="bg-transparent border-none outline-none text-[10px] font-mono text-emerald-400 flex-1 placeholder:text-emerald-900"
                              onKeyDown={(e) => {
                                  if (e.key === 'Enter') setC2Input("");
                              }}
                            />
                        </div>
                    </div>
                </div>

                {/* Main View Area */}
                <div className="flex-1 bg-[#0a0a0c] border border-emerald-900/20 rounded-xl overflow-hidden flex flex-col relative shadow-2xl">
                    {activeTab === 'MONITOR' && (
                        <div className="flex-1 flex flex-col">
                            {/* Real-time Rule Stream */}
                            <div className="p-4 border-b border-emerald-900/10 bg-emerald-900/5 flex justify-between items-center">
                                <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Active Determinism Gate</h3>
                                <div className="flex items-center gap-2 text-[10px] font-mono">
                                    <span className="text-emerald-700">KERNEL_HEARTBEAT:</span>
                                    <span className="text-emerald-400 animate-pulse">50ms</span>
                                </div>
                            </div>
                            
                            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                {rules.map(rule => (
                                    <div key={rule.id} className={`group p-4 rounded border transition-all duration-300 relative overflow-hidden
                                        ${rule.status === 'PASS' ? 'bg-emerald-950/10 border-emerald-900/30' : 
                                          rule.status === 'BLOCK' ? 'bg-red-950/20 border-red-500/50' : 'bg-amber-950/20 border-amber-500/50'}`}>
                                        
                                        {/* Severity Stripe */}
                                        <div className={`absolute left-0 top-0 bottom-0 w-1 ${rule.status === 'PASS' ? 'bg-emerald-500' : rule.status === 'BLOCK' ? 'bg-red-500 animate-pulse' : 'bg-amber-500'}`}></div>

                                        <div className="flex justify-between items-start mb-2">
                                            <div className="flex items-center gap-3">
                                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${rule.source === 'TFR' ? 'bg-red-900/40 text-red-300' : 'bg-emerald-900/40 text-emerald-300'}`}>
                                                    {rule.source}
                                                </span>
                                                <span className="text-sm font-bold text-white tracking-tight">{rule.title}</span>
                                            </div>
                                            <span className="text-[10px] font-mono text-emerald-800">{rule.id}</span>
                                        </div>

                                        <div className="bg-black/40 p-2 rounded mb-3 flex items-center gap-3">
                                            <span className="text-[9px] text-emerald-600 font-mono">LOGIC:</span>
                                            <code className="text-[10px] text-emerald-300 font-mono flex-1">{rule.logic}</code>
                                        </div>

                                        <div className="flex justify-between items-center text-[9px] font-bold">
                                            <div className="flex items-center gap-2">
                                                <div className={`w-2 h-2 rounded-full ${rule.status === 'PASS' ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : rule.status === 'BLOCK' ? 'bg-red-500' : 'bg-amber-500'}`}></div>
                                                <span className={rule.status === 'BLOCK' ? 'text-red-400' : 'text-emerald-500'}>
                                                    {rule.status === 'PASS' ? 'SYSTEM_DETERMINISTIC' : rule.status === 'BLOCK' ? 'INTERLOCK_ENGAGED' : 'CAUTION_ADVISORY'}
                                                </span>
                                            </div>
                                            <span className="text-emerald-900 uppercase">EVAL_LATENCY: {rule.lastChecked}</span>
                                        </div>

                                        {rule.status === 'BLOCK' && (
                                            <div className="mt-3 py-2 px-3 bg-red-900/20 border border-red-500/30 text-red-200 text-[10px] italic">
                                                <i className="bi bi-exclamation-triangle-fill mr-2"></i>
                                                Compliance Kernel has locked flight control bus. Manual override unavailable.
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === 'REGISTRY' && (
                        <div className="flex-1 flex flex-col p-6 items-center justify-center opacity-40 italic text-emerald-800">
                            <i className="bi bi-journals text-4xl mb-4"></i>
                            <p className="text-sm">RDSL Central Registry Offline</p>
                            <p className="text-[10px] mt-2">Connecting to SWIM Secure Node...</p>
                        </div>
                    )}

                    {activeTab === 'AUDIT' && (
                        <div className="flex-1 flex flex-col p-4 font-mono text-[9px] text-emerald-600 space-y-1">
                            {[1,2,3,4,5,6,7,8].map(i => (
                                <div key={i} className="border-b border-emerald-900/10 py-1 hover:bg-emerald-900/5 transition-colors">
                                    <span className="text-emerald-900 mr-2">[{new Date().toLocaleTimeString()}]</span>
                                    <span className="text-white font-bold mr-2">VERIFIED:</span>
                                    Rule 14-CFR-91.175 (FAA) hashed @ 0x7F22...B1A. Match Success.
                                </div>
                            ))}
                            <div className="animate-pulse">_</div>
                        </div>
                    )}
                </div>
            </div>

            {/* Status Footer */}
            <div className="h-8 bg-[#0a100c] border-t border-emerald-900/50 flex items-center justify-between px-4 z-10 shrink-0">
                <div className="flex items-center gap-4 text-[9px] font-bold text-emerald-900 uppercase tracking-[0.2em]">
                    <span>Rules Loaded: {rules.length}</span>
                    <span className="w-1 h-1 bg-emerald-900 rounded-full"></span>
                    <span>Crypto: RSA-4096-AES-GCM</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-[9px] text-emerald-500 font-bold">SECURE ENCLAVE ACTIVE</span>
                    <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_5px_#10b981]"></div>
                </div>
            </div>
        </div>
    );
};

export default GoddardRegulationEngine;
