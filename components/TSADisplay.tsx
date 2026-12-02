import React, { useState, useEffect } from 'react';

// --- Mock Data ---
const PASSENGERS = [
    { id: 'P-9921', name: 'John Doe', status: 'VERIFIED', risk: 'LOW', flight: 'UAL234', avatar: 'bi-person-fill' },
    { id: 'P-9922', name: 'Jane Smith', status: 'FLAGGED', risk: 'HIGH', flight: 'DAL456', avatar: 'bi-person-exclamation' },
    { id: 'P-9923', name: 'Robert Johnson', status: 'VERIFIED', risk: 'LOW', flight: 'SWA789', avatar: 'bi-person-fill' },
    { id: 'P-9924', name: 'Emily Davis', status: 'SCANNING', risk: 'PENDING', flight: 'AAL992', avatar: 'bi-person-bounding-box' },
    { id: 'P-9925', name: 'Michael Brown', status: 'VERIFIED', risk: 'LOW', flight: 'JBU123', avatar: 'bi-person-fill' },
];

const LUGGAGE = [
    { id: 'BAG-01', owner: 'P-9921', type: 'CARRY-ON', status: 'CLEAR', content: 'Clothing, Laptop', img: 'bi-briefcase' },
    { id: 'BAG-02', owner: 'P-9922', type: 'CHECKED', status: 'ALERT', content: 'Organic Mass Detected', img: 'bi-backpack' },
    { id: 'BAG-03', owner: 'P-9923', type: 'CARRY-ON', status: 'CLEAR', content: 'Personal Items', img: 'bi-handbag' },
];

const CHECKPOINTS = [
    { id: 'CP-A', name: 'Terminal A Main', wait: 12, status: 'NOMINAL', lanes: 4, throughput: 450 },
    { id: 'CP-B', name: 'Terminal B Intl', wait: 45, status: 'CONGESTED', lanes: 2, throughput: 120 },
    { id: 'PRE', name: 'Pre-Check Lane', wait: 5, status: 'OPTIMAL', lanes: 2, throughput: 600 },
];

const TSADisplay: React.FC = () => {
    const [scannedBag, setScannedBag] = useState<string | null>(null);
    const [alertActive, setAlertActive] = useState(false);
    const [aiVisionMode, setAiVisionMode] = useState(false);
    const [scanProgress, setScanProgress] = useState(0);

    // Simulate random scanner activity
    useEffect(() => {
        const interval = setInterval(() => {
            if (Math.random() > 0.8) {
                setScannedBag('BAG-02'); // Trigger alert simulation
                setAlertActive(true);
                setTimeout(() => setAlertActive(false), 3000);
            } else {
                setScannedBag(null);
            }
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    // Sim AI Scanning
    useEffect(() => {
        if(aiVisionMode) {
            const interval = setInterval(() => {
                setScanProgress(prev => (prev + 10) % 100);
            }, 100);
            return () => clearInterval(interval);
        }
    }, [aiVisionMode]);

    return (
        <div className={`flex flex-col h-full w-full bg-[#111827] text-gray-200 font-sans p-4 overflow-hidden relative transition-colors duration-500 ${aiVisionMode ? 'sepia-[.5] hue-rotate-[50deg] contrast-125' : ''}`}>
            {/* AI Vision Overlay */}
            {aiVisionMode && (
                <div className="absolute inset-0 pointer-events-none z-50 mix-blend-overlay opacity-30 bg-[linear-gradient(rgba(0,255,0,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,0,0.1)_1px,transparent_1px)] bg-[size:20px_20px]"></div>
            )}

            {/* Header */}
            <div className="flex justify-between items-center mb-6 border-b border-gray-700 pb-4 relative z-10">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-[#1f2937] rounded-lg flex items-center justify-center border border-gray-600 shadow-lg relative overflow-hidden">
                        <i className={`bi bi-shield-lock-fill text-2xl ${aiVisionMode ? 'text-green-400 animate-pulse' : 'text-blue-400'}`}></i>
                        {aiVisionMode && <div className="absolute inset-0 bg-green-500/20 animate-ping"></div>}
                    </div>
                    <div>
                        <h1 className="text-xl font-bold tracking-wider text-white flex items-center gap-2">
                            TSA OVERWATCH <span className="text-gray-500 text-sm font-normal tracking-normal">// DIMeFIL ERP</span>
                            {aiVisionMode && <span className="text-[10px] bg-green-900/50 text-green-400 border border-green-500 px-1 rounded animate-pulse">PREDICTIVE AI ACTIVE</span>}
                        </h1>
                        <div className="text-xs text-gray-500 uppercase tracking-widest">Transportation Security Administration</div>
                    </div>
                </div>
                <div className="flex gap-4">
                     <button 
                        onClick={() => setAiVisionMode(!aiVisionMode)}
                        className={`px-4 py-2 rounded border flex flex-col items-center transition-all duration-300 ${aiVisionMode ? 'bg-green-900/30 border-green-500 text-green-400' : 'bg-[#1f2937] border-gray-700 text-gray-400 hover:text-white'}`}
                     >
                         <i className="bi bi-eye-fill mb-1"></i>
                         <span className="text-[8px] font-bold uppercase">AI VISION</span>
                     </button>
                     <div className="bg-[#1f2937] px-4 py-2 rounded border border-gray-700 flex flex-col items-end">
                         <span className="text-[10px] text-gray-400 uppercase">Threat Level</span>
                         <span className="text-sm font-bold text-yellow-500">ELEVATED</span>
                     </div>
                </div>
            </div>

            <div className="flex-1 grid grid-cols-12 gap-6 min-h-0 relative z-10">
                
                {/* Left Column: Passenger Identity (4 cols) */}
                <div className="col-span-4 bg-[#1f2937] border border-gray-700 rounded-lg flex flex-col overflow-hidden">
                    <div className="p-3 bg-[#374151] border-b border-gray-600 flex justify-between items-center">
                        <h3 className="font-bold text-sm text-gray-200">PASSENGER VERIFICATION</h3>
                        <span className="text-[10px] bg-gray-700 px-2 py-0.5 rounded text-gray-300">LIVE FEED</span>
                    </div>
                    <div className="flex-1 overflow-y-auto p-2 space-y-2">
                        {PASSENGERS.map(p => (
                            <div key={p.id} className="bg-[#111827] p-3 rounded border border-gray-700 flex items-center gap-3 hover:bg-gray-800 transition-colors relative overflow-hidden">
                                {aiVisionMode && p.risk === 'HIGH' && <div className="absolute inset-0 border-2 border-red-500/50 animate-pulse pointer-events-none"></div>}
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg bg-gray-800 ${p.status === 'FLAGGED' ? 'text-red-400' : p.status === 'SCANNING' ? 'text-yellow-400 animate-pulse' : 'text-green-400'}`}>
                                    <i className={`bi ${p.avatar}`}></i>
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between">
                                        <span className="font-bold text-sm text-white">{p.name}</span>
                                        <span className="text-xs text-gray-500 font-mono">{p.flight}</span>
                                    </div>
                                    <div className="flex justify-between items-center mt-1">
                                        <span className="text-[10px] text-gray-400">{p.id}</span>
                                        {aiVisionMode ? (
                                            <div className="h-2 w-16 bg-gray-700 rounded-full overflow-hidden">
                                                <div className={`h-full ${p.risk === 'HIGH' ? 'bg-red-500' : 'bg-green-500'}`} style={{width: p.risk === 'HIGH' ? '90%' : '10%'}}></div>
                                            </div>
                                        ) : (
                                            <span className={`text-[10px] font-bold px-1.5 rounded ${
                                                p.risk === 'HIGH' ? 'bg-red-900/50 text-red-400 border border-red-900' :
                                                p.risk === 'PENDING' ? 'bg-yellow-900/50 text-yellow-400 border border-yellow-900' :
                                                'bg-green-900/50 text-green-400 border border-green-900'
                                            }`}>{p.status}</span>
                                        )}
                                    </div>
                                    {aiVisionMode && (
                                        <div className="mt-1 text-[8px] font-mono text-green-400">
                                            BIOMETRIC MATCH: 99.8% | HR: {60 + Math.floor(Math.random() * 40)}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Middle Column: Luggage Screening (5 cols) */}
                <div className="col-span-5 flex flex-col gap-6">
                    {/* Visual Scanner */}
                    <div className="flex-1 bg-[#1f2937] border border-gray-700 rounded-lg flex flex-col relative overflow-hidden">
                        <div className="p-3 bg-[#374151] border-b border-gray-600">
                             <h3 className="font-bold text-sm text-gray-200">X-RAY SCREENING</h3>
                        </div>
                        
                        <div className="flex-1 bg-black relative flex items-center justify-center">
                            {/* Scanning Line Animation */}
                            <div className="absolute top-0 bottom-0 w-1 bg-blue-500/50 shadow-[0_0_20px_#3b82f6] z-10 animate-[ping_2s_linear_infinite]" style={{ left: '50%' }}></div>
                            <div className="absolute top-0 bottom-0 left-0 w-full bg-gradient-to-r from-transparent via-blue-900/10 to-transparent animate-pulse"></div>
                            
                            {/* AI Vision Overlay Text */}
                            {aiVisionMode && (
                                <div className="absolute top-2 right-2 text-[10px] font-mono text-green-400 z-30 text-right">
                                    <div>OBJECT RECOGNITION: ACTIVE</div>
                                    <div>DENSITY ANALYSIS: {scanProgress}%</div>
                                    <div>INORGANIC FILTER: ON</div>
                                </div>
                            )}

                            {/* Alert Overlay */}
                            {alertActive && (
                                <div className="absolute inset-0 bg-red-900/20 z-20 flex items-center justify-center border-4 border-red-500 animate-pulse">
                                    <div className="bg-red-900/90 text-white px-6 py-4 rounded border border-red-500 text-center shadow-2xl">
                                        <i className="bi bi-exclamation-triangle-fill text-4xl mb-2 block"></i>
                                        <h2 className="text-xl font-bold">THREAT DETECTED</h2>
                                        <p className="text-sm font-mono mt-1">ORGANIC MASS - DENSITY &gt; 90%</p>
                                    </div>
                                </div>
                            )}

                            {/* Bag Visualization */}
                            <div className={`transition-all duration-500 ${alertActive ? 'scale-110 blur-[1px]' : 'scale-100 opacity-80'}`}>
                                <i className="bi bi-backpack-fill text-[150px] text-gray-700"></i>
                                {/* X-Ray Contents Simulation */}
                                <div className="absolute inset-0 flex items-center justify-center opacity-50">
                                    <div className="w-20 h-10 bg-blue-500/30 rounded blur-md transform rotate-12 relative group">
                                         {aiVisionMode && (
                                             <div className="absolute -top-4 left-0 bg-black text-green-400 text-[8px] px-1 border border-green-500">ELECTRONIC</div>
                                         )}
                                    </div>
                                    <div className="w-10 h-20 bg-orange-500/30 rounded-full blur-md transform -rotate-12 relative">
                                        {aiVisionMode && (
                                             <div className="absolute -bottom-4 right-0 bg-black text-orange-400 text-[8px] px-1 border border-orange-500">ORGANIC</div>
                                         )}
                                    </div>
                                </div>
                            </div>
                            
                            {/* AI Bounding Boxes (Simulated) */}
                            {aiVisionMode && (
                                <div className="absolute inset-0 z-20 pointer-events-none">
                                    <div className="absolute top-1/3 left-1/3 w-20 h-20 border border-green-500/50"></div>
                                    <div className="absolute bottom-1/3 right-1/3 w-16 h-24 border border-orange-500/50"></div>
                                </div>
                            )}
                        </div>

                        {/* Control Panel */}
                        <div className="p-3 bg-[#111827] border-t border-gray-700 grid grid-cols-2 gap-3">
                             <button className="bg-[#374151] hover:bg-gray-600 text-white p-2 rounded text-xs font-bold transition-colors">
                                 <i className="bi bi-zoom-in mr-2"></i>ENHANCE
                             </button>
                             <button className="bg-red-900/50 hover:bg-red-900 border border-red-800 text-red-200 p-2 rounded text-xs font-bold transition-colors">
                                 <i className="bi bi-flag-fill mr-2"></i>FLAG BAG
                             </button>
                        </div>
                    </div>

                    {/* Screening Log */}
                    <div className="h-40 bg-[#1f2937] border border-gray-700 rounded-lg overflow-hidden flex flex-col">
                        <div className="p-2 bg-[#374151] border-b border-gray-600 text-xs font-bold text-gray-300">RECENT SCANS</div>
                        <div className="overflow-y-auto p-2 space-y-2">
                             {LUGGAGE.map(bag => (
                                 <div key={bag.id} className="flex justify-between items-center text-xs bg-[#111827] p-2 rounded border border-gray-700">
                                     <div className="flex items-center gap-2">
                                         <i className={`bi ${bag.img} text-gray-400`}></i>
                                         <span className="font-mono text-gray-300">{bag.id}</span>
                                     </div>
                                     <span className={bag.status === 'ALERT' ? 'text-red-400 font-bold' : 'text-green-400'}>{bag.status}</span>
                                 </div>
                             ))}
                        </div>
                    </div>
                </div>

                {/* Right Column: Analytics & Fast Lane (3 cols) */}
                <div className="col-span-3 flex flex-col gap-6">
                    {/* Queue Analytics */}
                    <div className="bg-[#1f2937] border border-gray-700 rounded-lg p-4 flex flex-col gap-4">
                        <h3 className="font-bold text-sm text-gray-200 border-b border-gray-600 pb-2">QUEUE ANALYTICS</h3>
                        {CHECKPOINTS.map(cp => (
                            <div key={cp.id} className="space-y-1">
                                <div className="flex justify-between text-xs text-gray-400">
                                    <span>{cp.name}</span>
                                    <span className={cp.status === 'CONGESTED' ? 'text-red-400 font-bold' : 'text-green-400'}>{cp.wait} min</span>
                                </div>
                                <div className="h-1.5 w-full bg-gray-700 rounded-full overflow-hidden">
                                    <div 
                                        className={`h-full rounded-full ${cp.status === 'CONGESTED' ? 'bg-red-500' : cp.status === 'OPTIMAL' ? 'bg-green-500' : 'bg-blue-500'}`} 
                                        style={{ width: `${(cp.wait / 60) * 100}%` }}
                                    ></div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* AI Recommendations */}
                    <div className="bg-[#1f2937] border border-gray-700 rounded-lg p-4 flex-1 flex flex-col">
                        <h3 className="font-bold text-sm text-gray-200 border-b border-gray-600 pb-2 mb-3">AI OPTIMIZATION</h3>
                        
                        <div className="space-y-3">
                            <div className="bg-[#111827] border border-gray-700 p-3 rounded">
                                <div className="flex items-start gap-2">
                                    <i className="bi bi-lightbulb-fill text-yellow-500 mt-0.5"></i>
                                    <div>
                                        <h4 className="text-xs font-bold text-gray-200">Open Lane 5</h4>
                                        <p className="text-[10px] text-gray-400 mt-1">Checkpoint B congestion predicted to rise by 15% in 10 mins.</p>
                                    </div>
                                </div>
                                <button className="mt-2 w-full bg-[#374151] hover:bg-green-700 text-xs text-white py-1 rounded transition-colors">EXECUTE</button>
                            </div>

                            <div className="bg-[#111827] border border-gray-700 p-3 rounded">
                                <div className="flex items-start gap-2">
                                    <i className="bi bi-person-plus-fill text-blue-500 mt-0.5"></i>
                                    <div>
                                        <h4 className="text-xs font-bold text-gray-200">Staff Reallocation</h4>
                                        <p className="text-[10px] text-gray-400 mt-1">Move 2 agents from Pre-Check to Terminal A Main.</p>
                                    </div>
                                </div>
                                <button className="mt-2 w-full bg-[#374151] hover:bg-blue-700 text-xs text-white py-1 rounded transition-colors">EXECUTE</button>
                            </div>
                        </div>

                        <div className="mt-auto pt-4 border-t border-gray-700">
                             <div className="text-[10px] text-gray-500 font-mono text-center">SYSTEM EFFICIENCY: 94%</div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default TSADisplay;