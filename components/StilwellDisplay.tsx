import React, { useState, useEffect } from 'react';

const FREQUENCIES = [
    { freq: '243.000', label: 'GUARD (UHF)', status: 'MONITOR' },
    { freq: '121.500', label: 'GUARD (VHF)', status: 'MONITOR' },
    { freq: '311.000', label: 'CMD NET A', status: 'ENCRYPTED' },
    { freq: '321.450', label: 'TAC 1', status: 'ACTIVE' },
    { freq: '40.50', label: 'FM HOP', status: 'SCANNING' },
];

const StilwellDisplay: React.FC = () => {
    const [spectrum, setSpectrum] = useState<number[]>(new Array(40).fill(0));
    const [encryptionKey, setEncryptionKey] = useState('AK-992-X1');
    const [signalStrength, setSignalStrength] = useState(85);

    useEffect(() => {
        const interval = setInterval(() => {
            setSpectrum(prev => prev.map(() => Math.random() * 100));
            setSignalStrength(prev => Math.min(100, Math.max(0, prev + (Math.random() - 0.5) * 10)));
        }, 100);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="h-full w-full bg-[#050505] text-emerald-400 font-mono flex flex-col relative overflow-hidden">
            {/* Header */}
            <div className="h-14 border-b border-emerald-900/50 bg-[#0a0a0a] flex items-center justify-between px-6 shrink-0">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded border border-emerald-500/30 flex items-center justify-center">
                        <i className="bi bi-mic-fill"></i>
                    </div>
                    <div>
                        <h1 className="text-lg font-bold tracking-widest text-white">STILWELL</h1>
                        <div className="text-[10px] text-emerald-600">Secure Comms Matrix</div>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <div className="text-right">
                        <div className="text-[9px] text-slate-500">COMSEC</div>
                        <div className="text-xs font-bold text-white">{encryptionKey}</div>
                    </div>
                    <div className="w-px h-8 bg-emerald-900/50"></div>
                    <div className="text-right">
                        <div className="text-[9px] text-slate-500">SIGNAL</div>
                        <div className="text-xs font-bold text-white">{Math.round(signalStrength)}%</div>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 flex flex-col p-4 gap-4">
                {/* Spectrum Analyzer */}
                <div className="h-32 bg-[#0a0a0a] border border-emerald-900/30 rounded p-2 flex items-end gap-1">
                    {spectrum.map((val, i) => (
                        <div key={i} className="flex-1 bg-emerald-500/20 relative group">
                            <div 
                                className="absolute bottom-0 w-full bg-emerald-500/50 transition-all duration-100" 
                                style={{ height: `${val}%` }}
                            ></div>
                        </div>
                    ))}
                </div>

                {/* Frequency List */}
                <div className="flex-1 bg-[#0a0a0a] border border-emerald-900/30 rounded overflow-hidden flex flex-col">
                    <div className="p-2 border-b border-emerald-900/30 bg-emerald-900/10 text-xs font-bold">ACTIVE CHANNELS</div>
                    <div className="flex-1 overflow-y-auto p-2 space-y-2">
                        {FREQUENCIES.map((f, i) => (
                            <div key={i} className="flex justify-between items-center p-2 border border-emerald-900/20 rounded hover:bg-emerald-900/10 transition-colors">
                                <div>
                                    <div className="text-sm font-bold text-white">{f.freq}</div>
                                    <div className="text-[10px] text-slate-500">{f.label}</div>
                                </div>
                                <div className={`text-[10px] px-2 py-1 rounded border ${f.status === 'ENCRYPTED' ? 'border-emerald-500 text-emerald-400' : 'border-slate-700 text-slate-500'}`}>
                                    {f.status}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StilwellDisplay;
