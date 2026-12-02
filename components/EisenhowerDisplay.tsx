import React, { useState, useEffect } from 'react';

// --- Types based on Rust Structs ---

type ControlLaw = 'DIRECT' | 'FBW NORMAL' | 'FBW DEGRADED' | 'REVERSIONARY' | 'LIMP HOME';
type FailureType = 'JAM' | 'RUNAWAY' | 'OSCILLATORY' | 'HYDRAULIC LEAK' | 'OVERHEAT' | 'SENSOR DRIFT';

interface ActuatorState {
    id: number;
    name: string;
    cmd_pos: number; // -1.0 to 1.0
    fbk_pos: number; // -1.0 to 1.0
    current: number; // Amps
    temp: number; // Celsius
    lag: number; // ms
    healthy: boolean;
}

interface PredictedFailure {
    actuator_id: number;
    type: FailureType;
    confidence: number; // 0.0 - 1.0
    ttf: number; // seconds
}

// --- Mock Data ---

const ACTUATOR_NAMES = ['L_AILERON', 'R_AILERON', 'L_ELEVATOR', 'R_ELEVATOR', 'RUDDER', 'L_FLAP', 'R_FLAP', 'SPEEDBRAKE'];

const EisenhowerDisplay: React.FC = () => {
    const [controlLaw, setControlLaw] = useState<ControlLaw>('FBW NORMAL');
    const [hydraulicPsi, setHydraulicPsi] = useState(3000);
    const [healthScore, setHealthScore] = useState(1.0);
    const [actuators, setActuators] = useState<ActuatorState[]>([]);
    const [prediction, setPrediction] = useState<PredictedFailure | null>(null);
    const [historyCurrent, setHistoryCurrent] = useState<number[]>(new Array(20).fill(2.5));

    // Simulation Loop
    useEffect(() => {
        // Init Actuators
        setActuators(ACTUATOR_NAMES.map((name, i) => ({
            id: i,
            name,
            cmd_pos: 0,
            fbk_pos: 0,
            current: 2.0,
            temp: 45,
            lag: 4,
            healthy: true
        })));

        const interval = setInterval(() => {
            const time = Date.now() / 1000;

            // Simulate Actuator Physics
            setActuators(prev => prev.map(act => {
                // Generate command signal (sine waves + pilot input sim)
                const target = Math.sin(time + act.id) * 0.8;
                
                // Simulate physical lag/response
                const err = target - act.fbk_pos;
                const movement = err * 0.6; // P-controller-ish
                const newFbk = act.fbk_pos + movement;

                // Random noise
                const currentNoise = (Math.random() - 0.5) * 0.5;
                
                return {
                    ...act,
                    cmd_pos: target,
                    fbk_pos: act.id === 4 && prediction ? act.fbk_pos : newFbk, // Jam rudder if failure predicted
                    current: Math.abs(movement * 10) + 2.0 + currentNoise,
                    temp: Math.min(90, Math.max(30, act.temp + (Math.abs(movement) > 0.1 ? 0.1 : -0.05))),
                    lag: Math.abs(target - newFbk) * 100 // simplistic lag calc
                };
            }));

            // Environment
            setHydraulicPsi(prev => 2950 + Math.random() * 100);
            
            // Random Failure Injection
            if (Math.random() > 0.99 && !prediction) {
                setPrediction({
                    actuator_id: 4, // Rudder
                    type: 'JAM',
                    confidence: 0.89,
                    ttf: 5.4
                });
                setHealthScore(0.75);
                setControlLaw('FBW DEGRADED');
            }

            // Recovery
            if (prediction && Math.random() > 0.98) {
                setPrediction(null);
                setHealthScore(1.0);
                setControlLaw('FBW NORMAL');
            }

            // Graph Data
            setHistoryCurrent(prev => [...prev.slice(1), 2.5 + Math.random()]);

        }, 100);

        return () => clearInterval(interval);
    }, [prediction]);

    return (
        <div className="h-full w-full bg-[#0a0b10] text-slate-200 font-sans flex flex-col relative overflow-hidden">
             {/* Background Grid */}
             <div className="absolute inset-0 opacity-5" style={{ 
                backgroundImage: 'linear-gradient(#64748b 1px, transparent 1px), linear-gradient(90deg, #64748b 1px, transparent 1px)', 
                backgroundSize: '20px 20px' 
            }}></div>

            {/* Header: System Health */}
            <div className="h-16 bg-[#0f1118] border-b border-slate-800 flex items-center justify-between px-6 z-10 shadow-md">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded bg-orange-900/20 border border-orange-500/30 flex items-center justify-center">
                        <i className="bi bi-sliders text-orange-400 text-xl"></i>
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-white tracking-widest uppercase">Eisenhower</h1>
                        <div className="text-[10px] text-orange-400/80 font-mono tracking-wider">ACTUATOR CONTROL SUITE</div>
                    </div>
                </div>

                <div className="flex gap-8">
                     <div className="flex flex-col items-end">
                        <span className="text-[9px] text-slate-500 uppercase font-bold">Control Law</span>
                        <span className={`font-mono text-sm font-bold px-2 py-0.5 rounded ${controlLaw === 'FBW NORMAL' ? 'bg-green-900/20 text-green-400' : 'bg-red-900/20 text-red-400 animate-pulse'}`}>
                            {controlLaw}
                        </span>
                     </div>
                     <div className="flex flex-col items-end">
                        <span className="text-[9px] text-slate-500 uppercase font-bold">Hydraulics</span>
                        <div className="flex items-end gap-1">
                             <span className="font-mono text-xl text-white leading-none">{Math.round(hydraulicPsi)}</span>
                             <span className="text-[10px] text-slate-400 mb-0.5">PSI</span>
                        </div>
                     </div>
                     <div className="flex flex-col items-end w-24">
                        <span className="text-[9px] text-slate-500 uppercase font-bold">Health Score</span>
                        <div className="w-full h-2 bg-slate-800 rounded-full mt-1 overflow-hidden">
                            <div 
                                className={`h-full transition-all duration-300 ${healthScore > 0.9 ? 'bg-green-500' : 'bg-red-500'}`} 
                                style={{ width: `${healthScore * 100}%` }}
                            ></div>
                        </div>
                     </div>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden p-4 gap-4 z-10">
                
                {/* Left Panel: Analytics & Prediction */}
                <div className="w-64 flex flex-col gap-4">
                    
                    {/* Failure Predictor Card */}
                    <div className={`p-4 rounded-lg border-2 flex flex-col gap-2 relative overflow-hidden transition-colors duration-300
                        ${prediction ? 'bg-red-950/30 border-red-500/50 shadow-[0_0_20px_rgba(239,68,68,0.2)]' : 'bg-slate-900/50 border-slate-800'}`}>
                        
                        <div className="flex justify-between items-center border-b border-white/10 pb-2 mb-2">
                             <h3 className={`text-xs font-bold uppercase ${prediction ? 'text-red-400' : 'text-slate-400'}`}>AI Failure Prediction</h3>
                             {prediction && <i className="bi bi-exclamation-diamond-fill text-red-500 animate-ping"></i>}
                        </div>

                        {prediction ? (
                            <div className="space-y-3">
                                <div className="text-center">
                                    <div className="text-2xl font-black text-white tracking-tighter">{prediction.type}</div>
                                    <div className="text-[10px] text-red-300 uppercase tracking-widest mt-1">
                                        {ACTUATOR_NAMES[prediction.actuator_id]}
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-2 text-center">
                                    <div className="bg-black/30 p-2 rounded">
                                        <div className="text-[9px] text-slate-400">CONFIDENCE</div>
                                        <div className="text-lg font-mono text-red-400">{(prediction.confidence * 100).toFixed(0)}%</div>
                                    </div>
                                    <div className="bg-black/30 p-2 rounded">
                                        <div className="text-[9px] text-slate-400">TTF</div>
                                        <div className="text-lg font-mono text-white">{prediction.ttf.toFixed(1)}s</div>
                                    </div>
                                </div>
                                <div className="text-[9px] text-center text-red-400/80 animate-pulse font-mono">
                                    /// REVERSIONARY LAW ADVISED ///
                                </div>
                            </div>
                        ) : (
                            <div className="flex-1 flex flex-col items-center justify-center text-slate-600 gap-2 py-8">
                                <i className="bi bi-shield-check text-4xl opacity-20"></i>
                                <span className="text-[10px] uppercase">All Systems Nominal</span>
                            </div>
                        )}
                    </div>

                    {/* Telemetry Sparklines */}
                    <div className="flex-1 bg-slate-900/50 border border-slate-800 rounded-lg p-4 flex flex-col">
                        <h3 className="text-xs font-bold text-slate-500 uppercase mb-4">Servo Current Draw (Avg)</h3>
                        <div className="flex-1 flex items-end gap-1">
                            {historyCurrent.map((val, i) => (
                                <div key={i} className="flex-1 bg-orange-500/20 rounded-t-sm relative group" style={{ height: `${(val / 10) * 100}%` }}>
                                    <div className="absolute inset-0 bg-orange-500/50 group-hover:bg-orange-400 transition-colors"></div>
                                </div>
                            ))}
                        </div>
                        <div className="flex justify-between mt-2 text-[10px] text-slate-500 font-mono">
                            <span>-10s</span>
                            <span>NOW</span>
                        </div>
                    </div>
                </div>

                {/* Right Grid: Actuator Matrix */}
                <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-4 overflow-y-auto">
                    {actuators.map(act => (
                        <div key={act.id} className="bg-slate-900/80 border border-slate-700 rounded-lg p-3 flex flex-col gap-3 relative shadow-sm">
                            <div className="flex justify-between items-start">
                                <span className="text-[10px] font-bold text-slate-400 tracking-wider">{act.name}</span>
                                <span className={`w-2 h-2 rounded-full ${act.healthy ? 'bg-green-500' : 'bg-red-500 animate-pulse'}`}></span>
                            </div>

                            {/* Position Visualizer */}
                            <div className="flex-1 flex items-center justify-center py-2 relative">
                                {/* Center Line */}
                                <div className="absolute w-px h-full bg-slate-700"></div>
                                {/* Range Bar */}
                                <div className="w-full h-8 bg-black/50 rounded relative overflow-hidden border border-slate-800">
                                    {/* CMD (Ghost) */}
                                    <div className="absolute top-0 bottom-0 w-1 bg-blue-500/50 z-10 transition-all duration-100"
                                         style={{ left: `${(act.cmd_pos + 1) / 2 * 100}%` }}></div>
                                    {/* FBK (Solid) */}
                                    <div className={`absolute top-2 bottom-2 w-1.5 z-20 transition-all duration-100 ${Math.abs(act.cmd_pos - act.fbk_pos) > 0.2 ? 'bg-red-500 w-2 shadow-[0_0_10px_red]' : 'bg-green-500'}`}
                                         style={{ left: `${(act.fbk_pos + 1) / 2 * 100}%` }}></div>
                                </div>
                            </div>

                            {/* Stats */}
                            <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                                <div>
                                    <div className="text-slate-500">CUR</div>
                                    <div className="text-white">{act.current.toFixed(1)}A</div>
                                </div>
                                <div className="text-right">
                                    <div className="text-slate-500">TMP</div>
                                    <div className={`${act.temp > 80 ? 'text-red-400' : 'text-white'}`}>{act.temp.toFixed(0)}°C</div>
                                </div>
                                <div className="col-span-2 flex justify-between border-t border-slate-800 pt-1 mt-1">
                                    <span className="text-slate-500">LAG</span>
                                    <span className={act.lag > 20 ? 'text-yellow-400' : 'text-slate-400'}>{act.lag.toFixed(0)}ms</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default EisenhowerDisplay;