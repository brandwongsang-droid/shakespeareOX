import React, { useState, useEffect } from 'react';
import MercutioBadge from './MercutioBadge';
import BlackBoxBadge from './BlackBoxBadge';
import { useBlackBox } from '../contexts/BlackBoxContext';

const CH47Display: React.FC = () => {
    const { addBlock } = useBlackBox();
    const [reasoning, setReasoning] = useState("CH47-AOS: Tandem rotor phasing optimal. GW: 33,000 LBS. Center of gravity within margin.");
    const [vibration, setVibration] = useState(0.08);

    useEffect(() => {
        const interval = setInterval(() => {
            setVibration(0.05 + Math.random() * 0.05);
            if (Math.random() > 0.98) {
                setReasoning("CH47-AOS: Detected minor harmonic resonance in AFT rotor. Compensating via Fly-By-Wire law B.");
            }
        }, 100);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="h-full w-full bg-[#050a06] text-emerald-100 font-warfighter flex flex-col relative overflow-hidden">
            {/* Top Integrated Bar */}
            <div className="h-16 bg-slate-950/90 backdrop-blur-3xl border-b border-white/5 flex items-center justify-between px-8 z-50">
                <div className="flex items-center gap-6">
                    <div className="flex flex-col">
                        <h1 className="text-xl font-black tracking-[0.4em] text-white uppercase italic">
                            Chinook <span className="text-emerald-500">CH-47F</span>
                        </h1>
                        <div className="text-[8px] text-slate-500 font-mono tracking-[0.3em] mt-1 uppercase">Tandem Rotor Flight Executive</div>
                    </div>
                </div>
                <div className="flex items-center gap-6">
                    <BlackBoxBadge appId="CH47" />
                    <div className="h-8 w-px bg-white/10"></div>
                    <div className="flex flex-col items-end">
                        <span className="text-[9px] text-slate-500 uppercase font-black tracking-widest">Maintenance_Mode</span>
                        <span className="text-xs font-bold text-emerald-500 uppercase tracking-tighter">PREDICTIVE_STBY</span>
                    </div>
                </div>
            </div>

            <div className="flex-1 flex p-6 gap-6 relative z-10 overflow-hidden">
                {/* LEFT: Structural Reasoning */}
                <div className="w-80 flex flex-col gap-6 shrink-0">
                    <div className="flex-1 bg-slate-900/60 backdrop-blur-3xl border border-white/10 rounded-[2rem] p-6 shadow-2xl relative flex flex-col overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-emerald-400/20 to-transparent"></div>
                        <h3 className="text-[10px] font-black text-slate-500 uppercase mb-8 tracking-[0.4em]">Health_Reasoning</h3>
                        
                        <div className="flex-1 flex flex-col gap-6">
                             <div className="bg-black/40 p-4 rounded-2xl border border-white/5">
                                 <div className="text-[8px] text-slate-500 uppercase font-bold mb-3 tracking-widest">Rotor Vibration Spectrum</div>
                                 <div className="flex items-end gap-1 h-20">
                                     {Array.from({length: 12}).map((_, i) => (
                                         <div key={i} className="flex-1 bg-emerald-500/20 rounded-t-sm" style={{ height: `${20 + Math.random() * 60}%` }}></div>
                                     ))}
                                 </div>
                             </div>

                             <div className="space-y-4">
                                 {['Drive_Train', 'Nacelle_Coupling', 'Inlet_Stability'].map(s => (
                                     <div key={s} className="bg-black/20 p-3 rounded-xl border border-white/5">
                                         <div className="flex justify-between items-center text-[10px] font-black tracking-widest uppercase mb-2">
                                             <span className="text-slate-500">{s}</span>
                                             <span className="text-emerald-400">99.8%</span>
                                         </div>
                                         <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                                             <div className="h-full bg-emerald-500" style={{ width: '99%' }}></div>
                                         </div>
                                     </div>
                                 ))}
                             </div>
                        </div>

                        <div className="mt-6">
                            <MercutioBadge />
                        </div>
                    </div>
                </div>

                {/* CENTER: Heavy Lift Hub */}
                <div className="flex-1 flex flex-col gap-6 relative">
                    <div className="flex-1 bg-slate-950/80 border border-white/10 rounded-[3rem] shadow-[inset_0_0_150px_rgba(0,0,0,1)] relative overflow-hidden flex flex-col items-center justify-center">
                        
                        <div className="absolute inset-0 opacity-[0.05] pointer-events-none bg-[radial-gradient(circle,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:50px_50px]"></div>

                        {/* Top-Down Aircraft Graphic (Simplified) */}
                        <div className="relative w-64 h-24 bg-white/5 border border-white/10 rounded-[3rem] z-10 flex flex-col items-center justify-center">
                            <div className="absolute -top-12 w-48 h-48 border border-white/5 rounded-full animate-[spin_0.8s_linear_infinite]"></div>
                            <div className="absolute -bottom-12 w-52 h-52 border border-white/5 rounded-full animate-[spin_0.7s_linear_infinite_reverse]"></div>
                            <span className="text-[10px] font-black tracking-[0.6em] text-white/20 uppercase">CH-47F</span>
                        </div>

                        {/* Reasoning Bus (Bottom) */}
                        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 w-[550px] z-50">
                            <div className="bg-slate-950/90 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden">
                                <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent"></div>
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                                    <span className="text-[10px] font-black tracking-[0.5em] uppercase text-slate-500">CH47_AOS_Executive</span>
                                </div>
                                <div className="bg-black/40 rounded-2xl p-5 font-mono text-xs italic text-emerald-100/70 border border-white/5 leading-relaxed">
                                    "{reasoning}"
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer Systems Grid */}
                    <div className="h-44 bg-slate-900/40 border border-white/10 rounded-[2.5rem] p-6 grid grid-cols-4 gap-6">
                        {[
                            { label: 'Torque_Fwd', val: '45%' },
                            { label: 'Torque_Aft', val: '46%' },
                            { label: 'Vibration', val: `${vibration.toFixed(2)} IPS` },
                            { label: 'GW_LBS', val: '33,000' }
                        ].map(stat => (
                            <div key={stat.label} className="bg-black/60 rounded-2xl border border-white/5 p-4 flex flex-col justify-center items-center gap-1 group hover:border-emerald-500/30 transition-all">
                                <span className="text-[8px] font-black text-slate-600 tracking-widest uppercase">{stat.label}</span>
                                <span className="text-lg font-mono font-bold text-white tracking-tighter">{stat.val}</span>
                                <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden mt-1 opacity-20">
                                    <div className="h-full bg-emerald-500" style={{ width: '80%' }}></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CH47Display;
