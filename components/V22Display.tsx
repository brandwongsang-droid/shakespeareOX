import React, { useState, useEffect } from 'react';
import MercutioBadge from './MercutioBadge';
import BlackBoxBadge from './BlackBoxBadge';
import { useBlackBox } from '../contexts/BlackBoxContext';

type FlightMode = 'HOVER' | 'TRANSITION' | 'CRUISE';

const V22Display: React.FC = () => {
    const { addBlock } = useBlackBox();
    const [flightMode, setFlightMode] = useState<FlightMode>('HOVER');
    const [nacelleAngle, setNacelleAngle] = useState(90);
    const [altitude, setAltitude] = useState(120);
    const [airspeed, setAirspeed] = useState(0);
    const [reasoning, setReasoning] = useState("V22-AOS: Monitoring tiltrotor stability. Ground effect compensation active.");

    useEffect(() => {
        const interval = setInterval(() => {
            let targetNacelle = flightMode === 'CRUISE' ? 0 : 90;
            if (Math.abs(targetNacelle - nacelleAngle) > 0.5) {
                setNacelleAngle(prev => prev + (targetNacelle > prev ? 1 : -1));
            }
            if (flightMode === 'CRUISE') {
                setAirspeed(prev => Math.min(280, prev + 2));
                setAltitude(prev => Math.min(5000, prev + 10));
            } else {
                setAirspeed(prev => Math.max(0, prev - 5));
            }
        }, 50);
        return () => clearInterval(interval);
    }, [flightMode, nacelleAngle]);

    return (
        <div className="h-full w-full bg-[#03080e] text-cyan-100 font-warfighter flex flex-col relative overflow-hidden">
            {/* Top Operational Bar */}
            <div className="h-16 bg-slate-950/90 backdrop-blur-3xl border-b border-white/5 flex items-center justify-between px-8 z-50">
                <div className="flex items-center gap-6">
                    <div className="flex flex-col">
                        <h1 className="text-xl font-black tracking-[0.4em] text-white uppercase italic">
                            Osprey <span className="text-emerald-500">V22-EX</span>
                        </h1>
                        <div className="text-[8px] text-slate-500 font-mono tracking-[0.3em] mt-1 uppercase">Tiltrotor Control Executive // Gen-7 Link</div>
                    </div>
                </div>
                <div className="flex items-center gap-6">
                    <BlackBoxBadge appId="V22" />
                    <div className="flex p-0.5 bg-black/50 border border-white/10 rounded-sm">
                        {(['HOVER', 'CRUISE'] as FlightMode[]).map(m => (
                            <button key={m} onClick={() => setFlightMode(m)} className={`px-4 py-1.5 text-[8px] font-black uppercase tracking-widest rounded-sm transition-all ${flightMode === m ? 'bg-cyan-600 text-white shadow-lg' : 'text-slate-600 hover:text-slate-400'}`}>
                                {m}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="flex-1 flex p-6 gap-6 relative z-10 overflow-hidden">
                {/* LEFT: Transition Intelligence */}
                <div className="w-80 flex flex-col gap-6 shrink-0">
                    <div className="flex-1 bg-slate-900/60 backdrop-blur-3xl border border-white/10 rounded-[2rem] p-6 shadow-2xl relative flex flex-col overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-emerald-400/20 to-transparent"></div>
                        <h3 className="text-[10px] font-black text-slate-500 uppercase mb-8 tracking-[0.4em]">Transition_Intel</h3>
                        
                        <div className="flex-1 flex flex-col gap-8 items-center justify-center">
                             {/* Nacelle Viz */}
                             <div className="relative w-40 h-40 flex items-center justify-center border-4 border-white/5 rounded-full">
                                 <div className="absolute inset-0 border-2 border-emerald-500/20 rounded-full border-dashed animate-[spin_20s_linear_infinite]"></div>
                                 <div className="text-center">
                                     <div className="text-4xl font-black text-white italic">{nacelleAngle}°</div>
                                     <div className="text-[9px] text-emerald-500 font-black uppercase tracking-widest">Nacelle_Pos</div>
                                 </div>
                                 {/* Needle */}
                                 <div className="absolute inset-0 transition-transform duration-500" style={{ transform: `rotate(${nacelleAngle - 90}deg)` }}>
                                     <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1 h-12 bg-emerald-500 shadow-[0_0_15px_#10b981]"></div>
                                 </div>
                             </div>

                             <div className="w-full space-y-4">
                                 {['Conversion_Law', 'Vortex_Ring_Guard', 'Proprotor_Bal'].map(s => (
                                     <div key={s} className="flex justify-between items-center text-[10px] font-black tracking-widest uppercase">
                                         <span className="text-slate-500">{s}</span>
                                         <span className="text-emerald-400">NOMINAL</span>
                                     </div>
                                 ))}
                             </div>
                        </div>

                        <div className="mt-6">
                            <MercutioBadge />
                        </div>
                    </div>
                </div>

                {/* CENTER: Virtual Vision */}
                <div className="flex-1 flex flex-col gap-6">
                    <div className="flex-1 bg-slate-950/80 border border-white/10 rounded-[3rem] shadow-[inset_0_0_150px_rgba(0,0,0,1)] relative overflow-hidden flex flex-col items-center justify-center">
                        
                        <div className="absolute inset-0 opacity-[0.05] pointer-events-none bg-[radial-gradient(circle,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:40px_40px]"></div>

                        {/* Flight Data HUD */}
                        <div className="flex gap-24 items-baseline z-10">
                            <div className="text-center">
                                <div className="text-7xl font-black text-white italic tracking-tighter">{airspeed}</div>
                                <div className="text-xs text-cyan-500 font-black uppercase tracking-widest">Knots_IAS</div>
                            </div>
                            <div className="text-center">
                                <div className="text-7xl font-black text-white italic tracking-tighter">{altitude}</div>
                                <div className="text-xs text-cyan-500 font-black uppercase tracking-widest">Feet_RALT</div>
                            </div>
                        </div>

                        {/* Reasoning Bus (Bottom) */}
                        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 w-[550px] z-50">
                            <div className="bg-slate-950/90 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden">
                                <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-cyan-500/40 to-transparent"></div>
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse"></div>
                                    <span className="text-[10px] font-black tracking-[0.5em] uppercase text-slate-500">V22_AOS_Core</span>
                                </div>
                                <div className="bg-black/40 rounded-2xl p-5 font-mono text-xs italic text-cyan-100/70 border border-white/5">
                                    "{reasoning}"
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer Quad-Redundant Feed */}
                    <div className="h-44 bg-slate-900/40 border border-white/10 rounded-[2.5rem] p-6 grid grid-cols-4 gap-6">
                        {['FCC_1', 'FCC_2', 'FCC_3', 'FCC_4'].map(ch => (
                            <div key={ch} className="bg-black/60 rounded-2xl border border-white/5 p-4 flex flex-col justify-center items-center gap-2 group hover:border-emerald-500/30 transition-all">
                                <span className="text-[8px] font-black text-slate-600 tracking-widest uppercase">{ch}</span>
                                <span className="text-lg font-mono font-bold text-white">SYNC_OK</span>
                                <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                                    <div className="h-full bg-emerald-500 shadow-[0_0_10px_#10b981]" style={{ width: '99%' }}></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default V22Display;
