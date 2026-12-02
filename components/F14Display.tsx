import React, { useState, useEffect, useRef } from 'react';
import MercutioBadge from './MercutioBadge';
import BlackBoxBadge from './BlackBoxBadge';
import { useBlackBox } from '../contexts/BlackBoxContext';

// --- Sub-Components for Modern Glass Cockpit ---

const HUD = ({ pitch, roll, speed, altitude, heading, warning, maneuver, flareOut }: { pitch: number, roll: number, speed: number, altitude: number, heading: number, warning: string | null, maneuver: string | null, flareOut: boolean }) => {
  return (
    <div className={`relative w-full h-full overflow-hidden border border-white/10 rounded-3xl bg-slate-950/20 backdrop-blur-sm shadow-[inset_0_0_100px_rgba(6,182,212,0.05)] transition-all duration-500 ${warning ? 'ring-4 ring-red-500/50 bg-red-950/20 shadow-[inset_0_0_120px_rgba(239,68,68,0.2)]' : 'ring-1 ring-cyan-500/20'}`}>
        
        {/* Synthetic Vision & Grid */}
        <div 
          className="absolute inset-0 transition-transform duration-100 ease-linear origin-center opacity-40"
          style={{ transform: `rotate(${-roll}deg) translateY(${pitch * 4}px)` }}
        >
            <div className="absolute inset-[-100%] bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:50px_50px]"></div>
            <div className="absolute inset-x-0 bottom-1/2 h-[200%] border-b border-cyan-500/40 bg-cyan-900/5"></div>
            
            {/* Pitch Ladder */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-16 opacity-60">
                {[30, 15, 0, -15, -30].map((deg) => (
                    <div key={deg} className="flex items-center gap-4">
                         <div className="text-[10px] font-mono text-cyan-400 font-black">{Math.abs(deg)}</div>
                         <div className={`h-[1px] bg-cyan-400/50 ${deg === 0 ? 'w-80' : 'w-32'}`}></div>
                         <div className="text-[10px] font-mono text-cyan-400 font-black">{Math.abs(deg)}</div>
                    </div>
                ))}
            </div>
        </div>

        {/* Flight Path Marker (Velocity Vector) */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
            <svg width="60" height="60" viewBox="0 0 60 60" className="stroke-cyan-300 stroke-2 fill-none drop-shadow-[0_0_10px_#06b6d4]">
                <circle cx="30" cy="30" r="12" className="opacity-50" />
                <path d="M30 18 V10 M18 30 H10 M42 30 H50" strokeLinecap="round" />
                <circle cx="30" cy="30" r="2" fill="#06b6d4" />
            </svg>
        </div>

        {/* Warning Overlays */}
        {warning && (
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 text-center z-30 animate-in fade-in zoom-in duration-300">
                <div className="bg-red-600/95 text-white font-black px-10 py-4 text-4xl tracking-[0.4em] uppercase rounded-sm shadow-[0_0_50px_rgba(239,68,68,0.6)] border-2 border-red-400">
                    {warning}
                </div>
                {maneuver && (
                    <div className="mt-6 inline-block bg-black/90 backdrop-blur-xl px-6 py-2 rounded border-2 border-yellow-500/50 text-yellow-400 font-mono text-2xl font-black shadow-2xl">
                        PILOT ACTION: {maneuver}
                    </div>
                )}
            </div>
        )}

        {/* CM Counter */}
        {flareOut && (
            <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 flex flex-col items-center z-30 animate-bounce">
                <div className="text-white font-black text-2xl tracking-widest bg-orange-600 px-8 py-3 rounded-sm shadow-[0_0_30px_rgba(249,115,22,0.5)] border border-orange-400">FLARE DEPLOYED</div>
            </div>
        )}

        {/* Dynamic HUD Tapes */}
        <div className="absolute inset-x-12 top-1/2 -translate-y-1/2 h-[60%] flex justify-between pointer-events-none z-20">
            {/* Airspeed */}
            <div className="w-20 bg-black/60 border border-white/10 rounded-sm relative overflow-hidden backdrop-blur-md flex flex-col items-center">
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-500/10 to-transparent"></div>
                <div className="mt-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">KTS</div>
                <div className="flex-1 flex items-center justify-center font-mono text-3xl font-black text-white italic">
                    {Math.round(speed)}
                </div>
                <div className="mb-4 h-1.5 w-10 bg-cyan-500 shadow-[0_0_15px_#06b6d4]"></div>
            </div>

            {/* Altitude */}
            <div className="w-24 bg-black/60 border border-white/10 rounded-sm relative overflow-hidden backdrop-blur-md flex flex-col items-center">
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-500/10 to-transparent"></div>
                <div className="mt-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">FEET</div>
                <div className="flex-1 flex items-center justify-center font-mono text-2xl font-black text-white">
                    {Math.round(altitude).toLocaleString()}
                </div>
                <div className="mb-4 text-[10px] text-cyan-400 font-bold uppercase tracking-tighter">Radar_Alt</div>
            </div>
        </div>

        {/* Heading Indicator (Top) */}
        <div className="absolute top-8 left-1/2 -translate-x-1/2 w-96 h-12 bg-black/60 border border-white/10 rounded-full flex items-center justify-center backdrop-blur-2xl overflow-hidden shadow-2xl">
             <div className="flex gap-12 text-white font-mono text-sm font-bold transition-transform duration-100" style={{ transform: `translateX(${-heading % 360}px)` }}>
                 {[...Array(36)].map((_, i) => <span key={i} className="opacity-60">{(i * 10).toString().padStart(3, '0')}</span>)}
             </div>
             <div className="absolute top-0 w-[3px] h-full bg-cyan-400 shadow-[0_0_15px_#06b6d4]"></div>
        </div>
    </div>
  );
};

const MFD = ({ title, content, mode = "TAC" }: { title: string, content: React.ReactNode, mode?: string }) => (
    <div className="flex flex-col h-full bg-slate-900 border-[6px] border-[#1e293b] rounded-[2.5rem] relative shadow-2xl overflow-hidden group">
        {/* Modern Bezel Layout */}
        <div className="absolute inset-0 pointer-events-none border border-white/10 rounded-[2.3rem] z-30 shadow-[inset_0_0_50px_rgba(0,0,0,0.9)]"></div>

        {/* Screen Content */}
        <div className="absolute inset-[12px] bg-[#02040a] rounded-[1.8rem] border border-white/5 shadow-[inset_0_0_40px_rgba(0,0,0,1)] p-5 flex flex-col">
            <div className="flex justify-between items-center text-[10px] font-black text-slate-500 mb-5 border-b border-white/5 pb-3">
                <div className="flex items-center gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse"></div>
                    <span className="tracking-[0.4em] uppercase text-cyan-500/80">{title}</span>
                </div>
                <span className="tracking-widest opacity-40 font-mono">MODE: {mode} // OS_7.2</span>
            </div>
            <div className="flex-1 relative overflow-hidden">
                {content}
            </div>
        </div>

        {/* Bezel Interactions (Visual Only) */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 flex gap-6">
             {[1,2].map(i => <div key={i} className="w-10 h-1.5 bg-slate-800 rounded-full shadow-inner"></div>)}
        </div>
    </div>
);

const RadarScreen = ({ targets }: { targets: any[] }) => (
    <div className="w-full h-full relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(6,182,212,0.08)_1px,transparent_1px)] bg-[size:35px_35px] opacity-30"></div>
        
        {/* Sweep */}
        <div className="absolute inset-0 bg-[conic-gradient(from_0deg,transparent_270deg,rgba(6,182,212,0.15)_360deg)] animate-[spin_5s_linear_infinite]"></div>
        
        {/* Concentric Rings */}
        {[20, 40, 60, 80].map(r => (
            <div key={r} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border border-cyan-500/10 rounded-full" style={{ width: `${r}%`, height: `${r}%` }}></div>
        ))}
        
        {/* Targets */}
        {targets.map((t, i) => (
            <div key={i} className={`absolute w-3.5 h-3.5 rotate-45 border-2 animate-pulse transition-all duration-500
                ${t.dist < 30 ? 'border-red-500 bg-red-950/60 shadow-[0_0_20px_red]' : 'border-cyan-400 bg-cyan-950/60'}`} 
                style={{ left: `${50 + (t.x / 2)}%`, top: `${50 - (t.y / 2)}%` }}>
                <div className={`absolute left-5 top-1/2 -translate-y-1/2 whitespace-nowrap text-[10px] font-black tracking-widest
                    ${t.dist < 30 ? 'text-red-400' : 'text-cyan-400/80'}`}>
                    0x{t.dist.toFixed(0).padStart(2, '0')} NM
                </div>
            </div>
        ))}

        <div className="absolute bottom-0 left-0 bg-black/60 p-3 rounded-tr-2xl border-t border-r border-white/10 font-mono text-[9px] text-slate-400 uppercase tracking-widest backdrop-blur-md">
            SCAN_RANGE: 120 NM<br/>
            IFF_MODE: AUTH_GATED<br/>
            SOURCE: AN/APG-71
        </div>
    </div>
);

const JesterAI = ({ logs, threatLevel, autoEvade, onToggleAuto, flares, chaff }: any) => {
    return (
        <div className="w-full h-full flex flex-col gap-5">
             {/* AI Avatar / Status */}
             <div className="bg-cyan-950/20 border border-cyan-500/30 rounded-2xl p-4 flex items-center gap-5 shadow-inner">
                <div className="w-14 h-14 rounded-full border-2 border-cyan-400/40 flex items-center justify-center relative overflow-hidden bg-black/40">
                    <i className="bi bi-robot text-2xl text-cyan-400 z-10"></i>
                    <div className="absolute inset-0 bg-cyan-400/10 animate-pulse"></div>
                </div>
                <div className="flex-1">
                    <div className="flex justify-between items-center mb-1">
                        <span className="text-xs font-black text-white uppercase tracking-[0.2em]">Jester AI 2.5</span>
                        <span className={`text-[8px] font-black px-2 py-1 rounded uppercase ${autoEvade ? 'bg-emerald-500 text-black shadow-[0_0_10px_#10b981]' : 'bg-slate-800 text-slate-400'}`}>
                            {autoEvade ? 'Command_Auth' : 'Advisory_Stby'}
                        </span>
                    </div>
                    <div className="flex gap-1.5 h-1.5">
                        {[1,2,3,4,5].map(i => <div key={i} className={`flex-1 rounded-full ${i <= 4 ? 'bg-cyan-500 shadow-[0_0_8px_#06b6d4]' : 'bg-slate-800'}`}></div>)}
                    </div>
                </div>
             </div>

             {/* Reasoning Log */}
             <div className="flex-1 bg-black/60 border border-white/5 rounded-2xl p-5 overflow-hidden flex flex-col shadow-inner">
                <div className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] mb-4 flex items-center gap-2">
                    <i className="bi bi-activity"></i> AI_REASONING_BUS
                </div>
                <div className="flex-1 overflow-y-auto font-mono text-[10px] space-y-3 custom-scrollbar pr-2">
                    {logs.map((log: string, i: number) => (
                        <div key={i} className="opacity-80 hover:opacity-100 transition-opacity border-l-2 border-cyan-500/40 pl-4 py-0.5 text-cyan-50 italic leading-relaxed animate-in slide-in-from-left-2 duration-300">
                            {log}
                        </div>
                    ))}
                </div>
             </div>

             {/* Countermeasures & Stats */}
             <div className="grid grid-cols-2 gap-4">
                <div className="bg-[#1e293b]/40 border border-white/10 rounded-2xl p-4 flex flex-col items-center shadow-lg">
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Threat_Prob</span>
                    <span className={`text-3xl font-black font-mono tracking-tighter ${threatLevel > 70 ? 'text-red-500 animate-pulse' : 'text-white'}`}>{threatLevel}%</span>
                </div>
                <div className="bg-[#1e293b]/40 border border-white/10 rounded-2xl p-4 flex flex-col items-center shadow-lg">
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Expendables</span>
                    <div className="flex gap-4 items-baseline">
                        <div className="flex flex-col items-center">
                            <span className="text-xl font-bold text-orange-400 font-mono">{flares}</span>
                            <span className="text-[7px] text-slate-600 font-black">FLR</span>
                        </div>
                        <div className="w-px h-6 bg-white/5"></div>
                        <div className="flex flex-col items-center">
                            <span className="text-xl font-bold text-cyan-400 font-mono">{chaff}</span>
                            <span className="text-[7px] text-slate-600 font-black">CHF</span>
                        </div>
                    </div>
                </div>
             </div>

             <button 
                onClick={onToggleAuto}
                className={`w-full py-4 rounded-2xl border-2 font-black text-[11px] tracking-[0.4em] uppercase transition-all duration-500
                    ${autoEvade ? 'bg-red-600 border-red-400 text-white shadow-[0_0_30px_rgba(220,38,38,0.4)]' : 'bg-cyan-600/10 border-cyan-500/30 text-cyan-400 hover:bg-cyan-600 hover:text-white shadow-xl'}`}
             >
                {autoEvade ? 'Terminate AI Auth' : 'Initialize Command Link'}
             </button>
        </div>
    );
};

// --- Main F14 Component ---

const F14Display: React.FC = () => {
  const { addBlock } = useBlackBox();
  
  // Flight State
  const [pitch, setPitch] = useState(0);
  const [roll, setRoll] = useState(0);
  const [speed, setSpeed] = useState(480);
  const [altitude, setAltitude] = useState(35000);
  const [heading, setHeading] = useState(120);
  const [targets, setTargets] = useState([{x: 10, y: 40, dist: 42}, {x: -30, y: 15, dist: 78}]);
  
  // AI Defense State
  const [autoEvade, setAutoEvade] = useState(false);
  const [activeManeuver, setActiveManeuver] = useState<string | null>(null);
  const [maneuverTimer, setManeuverTimer] = useState(0);
  const [threatLevel, setThreatLevel] = useState(12);
  const [flares, setFlares] = useState(64);
  const [chaff, setChaff] = useState(42);
  const [isDeployingCM, setIsDeployingCM] = useState(false);
  const [logs, setLogs] = useState<string[]>([
      "Jester: Ready for combat deployment, Captain.",
      "Systems check complete. LINK-16 synchronized.",
      "Awaiting tactical designation or mission intent."
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
        const time = Date.now() / 1000;
        
        // Simulating target tracking and threat spikes
        setTargets(prev => prev.map(t => ({
            ...t,
            x: t.x + (Math.random() - 0.5) * 1.2,
            y: t.y + (Math.random() - 0.5) * 1.2,
            dist: Math.max(5, t.dist + (Math.random() - 0.5) * 2)
        })));

        const closest = targets.reduce((p, c) => p.dist < c.dist ? p : c);
        const currentThreat = Math.max(10, Math.round((100 - closest.dist) * 1.5));
        setThreatLevel(currentThreat);

        if (currentThreat > 80 && !activeManeuver) {
            const maneuver = "BREAK_LEFT_HIGH_G";
            setActiveManeuver(maneuver);
            setManeuverTimer(30);
            addBlock('F14', `AI_MANEUVER_INIT: ${maneuver}`);
            setLogs(prev => [`Jester: SPIKE! Executing ${maneuver}!`, ...prev].slice(0, 10));
        }

        if (activeManeuver) {
            setRoll(r => r - 6);
            setPitch(p => p + 2.5);
            setManeuverTimer(prev => prev - 1);
            
            if (maneuverTimer % 4 === 0) {
                if (flares > 0) setFlares(f => f - 1);
                if (chaff > 0) setChaff(c => c - 1);
                setIsDeployingCM(true);
                setTimeout(() => setIsDeployingCM(false), 200);
            }

            if (maneuverTimer <= 0) {
                setActiveManeuver(null);
                setLogs(prev => ["Jester: Clear of hostile intercept. Normalizing flight law.", ...prev].slice(0, 10));
            }
        } else {
            setPitch(Math.sin(time * 0.4) * 4);
            setRoll(Math.cos(time * 0.2) * 6);
            setHeading(h => (h + 0.08) % 360);
            setAltitude(a => a + (Math.random() - 0.5) * 15);
            setSpeed(s => s + (Math.random() - 0.5) * 0.5);
        }

    }, 50);
    return () => clearInterval(interval);
  }, [activeManeuver, maneuverTimer, flares, targets, chaff]);

  return (
    <div className="h-full w-full bg-[#02040a] text-cyan-100 font-warfighter flex flex-col relative overflow-hidden">
        {/* Top Section: Full Glass HUD Canopy */}
        <div className="flex-1 relative border-b border-white/5 bg-black">
             {/* Background Atmosphere Sim */}
             <div className="absolute inset-0 opacity-30">
                <div className="absolute inset-0 bg-gradient-to-t from-blue-900/20 via-transparent to-transparent"></div>
                <div className="absolute top-1/2 left-0 w-full h-[2px] bg-cyan-500/20 shadow-[0_0_25px_rgba(6,182,212,0.3)]"></div>
             </div>

             <div className="absolute top-10 left-10 z-50 flex gap-6">
                <MercutioBadge compact />
                <BlackBoxBadge appId="F14" />
             </div>

             {/* HUD Overlay */}
             <div className="absolute inset-0 z-10 p-16">
                 <div className="w-full h-full max-w-6xl mx-auto">
                     <HUD 
                        pitch={pitch} 
                        roll={roll} 
                        speed={speed} 
                        altitude={altitude} 
                        heading={heading} 
                        warning={activeManeuver ? "MISSILE_ALERT" : null}
                        maneuver={activeManeuver}
                        flareOut={isDeployingCM}
                     />
                 </div>
             </div>
        </div>

        {/* Bottom Section: Modern Triple-MFD Console */}
        <div className="h-[400px] bg-slate-950 p-8 flex gap-8 items-center justify-center shadow-[inset_0_15px_80px_rgba(0,0,0,1)] border-t border-white/10">
             <div className="w-1/3 h-full">
                 <MFD title="Tactical_Scope" mode="RADAR" content={<RadarScreen targets={targets} />} />
             </div>
             
             <div className="w-[30%] h-full">
                 <MFD title="RIO_Interface" mode="AI_LNK" content={
                    <JesterAI 
                        logs={logs} 
                        threatLevel={threatLevel} 
                        autoEvade={autoEvade} 
                        onToggleAuto={() => setAutoEvade(!autoEvade)}
                        flares={flares}
                        chaff={chaff}
                    />
                 } />
             </div>

             <div className="w-1/3 h-full">
                 <MFD title="Systems_Health" mode="STAT" content={
                    <div className="flex flex-col gap-8 p-4">
                        <div className="space-y-5">
                            {[
                                { label: 'Fuel_Internal', val: 94.2, color: 'cyan' },
                                { label: 'Hydraulics_Primary', val: 98.8, color: 'cyan' },
                                { label: 'Hydraulics_Aux', val: 97.4, color: 'cyan' },
                                { label: 'Oil_Pressure', val: 95.1, color: 'cyan' },
                                { label: 'Inlet_Stability', val: 100, color: 'emerald' },
                            ].map(sys => (
                                <div key={sys.label} className="space-y-2">
                                    <div className="flex justify-between text-[9px] font-black text-slate-500 uppercase tracking-[0.2em]">
                                        <span>{sys.label}</span>
                                        <span className="text-white font-mono">{sys.val.toFixed(1)}%</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-white/5">
                                        <div className={`h-full bg-${sys.color}-500/60 shadow-[0_0_10px_#06b6d4] transition-all duration-700`} style={{ width: `${sys.val}%` }}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="mt-auto flex justify-between items-center text-[10px] font-black text-slate-700 uppercase tracking-[0.5em] border-t border-white/5 pt-4">
                            <span className="flex items-center gap-2">
                                <i className="bi bi-shield-lock-fill"></i> Pegasus_Core
                            </span>
                            <span className="text-emerald-500 animate-pulse italic">DETERMINISTIC_ACTIVE</span>
                        </div>
                    </div>
                 } />
             </div>
        </div>
        
        <style>{`
            .custom-scrollbar::-webkit-scrollbar {
                width: 6px;
            }
            .custom-scrollbar::-webkit-scrollbar-track {
                background: rgba(255, 255, 255, 0.02);
                border-radius: 10px;
            }
            .custom-scrollbar::-webkit-scrollbar-thumb {
                background: rgba(6, 182, 212, 0.3);
                border-radius: 10px;
            }
            .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                background: rgba(6, 182, 212, 0.5);
            }
        `}</style>
    </div>
  );
};

export default F14Display;