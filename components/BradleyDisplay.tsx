import React, { useState, useEffect } from 'react';

const SURFACES = [
    { id: 'FLAP_L', name: 'L Flap', angle: 15, temp: 42 },
    { id: 'FLAP_R', name: 'R Flap', angle: 15, temp: 43 },
    { id: 'AIL_L', name: 'L Aileron', angle: 0, temp: 38 },
    { id: 'AIL_R', name: 'R Aileron', angle: 0, temp: 39 },
    { id: 'RUD', name: 'Rudder', angle: 2, temp: 40 },
    { id: 'ELEV', name: 'Elevator', angle: -5, temp: 41 },
];

const BradleyDisplay: React.FC = () => {
    const [surfaces, setSurfaces] = useState(SURFACES);
    const [stability, setStability] = useState(100);

    useEffect(() => {
        const interval = setInterval(() => {
            setSurfaces(prev => prev.map(s => ({
                ...s,
                angle: s.name.includes('Aileron') ? Math.sin(Date.now()/500) * 10 : s.angle,
                temp: s.temp + (Math.random() - 0.5)
            })));
            setStability(98 + Math.random() * 2);
        }, 100);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="h-full w-full bg-[#1e1e24] text-slate-200 font-sans flex flex-col">
            {/* Header */}
            <div className="h-14 bg-[#25252d] border-b border-slate-600 flex items-center justify-between px-6 shadow-md">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded bg-slate-700 flex items-center justify-center">
                        <i className="bi bi-arrows-move text-white"></i>
                    </div>
                    <div>
                        <h1 className="text-sm font-bold text-white tracking-widest uppercase">Bradley</h1>
                        <div className="text-[9px] text-slate-400 uppercase">Surface Control Suite</div>
                    </div>
                </div>
                <div className="text-right">
                    <div className="text-[9px] text-slate-400 uppercase">Stability Index</div>
                    <div className="text-lg font-mono font-bold text-green-400">{stability.toFixed(1)}%</div>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 p-6 overflow-y-auto">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {surfaces.map(s => (
                        <div key={s.id} className="bg-[#2a2a35] rounded-lg p-4 border border-slate-700 shadow-lg relative overflow-hidden">
                            <div className="flex justify-between items-start mb-4">
                                <span className="text-xs font-bold text-slate-300 uppercase">{s.name}</span>
                                <span className="text-[10px] font-mono text-slate-500">{s.temp.toFixed(1)}°C</span>
                            </div>
                            
                            {/* Visualization */}
                            <div className="h-20 flex items-center justify-center relative bg-black/20 rounded mb-2">
                                <div className="w-full h-px bg-slate-600 absolute"></div>
                                <div 
                                    className="w-16 h-1 bg-blue-500 transition-transform duration-100 origin-center"
                                    style={{ transform: `rotate(${s.angle}deg)` }}
                                ></div>
                                <div className="absolute right-2 bottom-2 text-xs font-mono text-blue-300">{s.angle.toFixed(1)}°</div>
                            </div>

                            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                                <div className="h-full bg-blue-500" style={{ width: `${50 + (s.angle * 2)}%` }}></div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Stability Graph Placeholder */}
                <div className="mt-6 bg-[#2a2a35] rounded-lg p-4 border border-slate-700">
                    <h3 className="text-xs font-bold text-slate-400 uppercase mb-2">Longitudinal Stability History</h3>
                    <div className="h-24 flex items-end gap-1">
                        {Array.from({ length: 40 }).map((_, i) => (
                            <div key={i} className="flex-1 bg-green-500/20" style={{ height: `${80 + Math.random() * 20}%` }}></div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BradleyDisplay;