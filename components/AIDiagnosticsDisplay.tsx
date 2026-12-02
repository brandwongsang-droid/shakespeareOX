import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, CartesianGrid } from 'recharts';

// --- Types ---
type DiagnosticTab = 'MEDIA' | 'HARDWARE' | 'SYSTEM' | 'SECURITY';

interface SystemMetric {
    name: string;
    cpu: number;
    ram: number;
    disk: number;
    network: number;
}

interface OTTLog {
    id: string;
    content: string;
    duration: string;
    bandwidth: number; // Mbps
    jitter: number; // ms
    status: 'OPTIMAL' | 'BUFFERING' | 'DROPPED';
    anomalyScore: number; // 0-1
}

interface SecurityEvent {
    id: string;
    type: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    timestamp: string;
    remediation: string;
}

const AIDiagnosticsDisplay: React.FC = () => {
    const [activeTab, setActiveTab] = useState<DiagnosticTab>('MEDIA');
    const [systemMetrics, setSystemMetrics] = useState<SystemMetric[]>([]);
    const [ottLogs, setOttLogs] = useState<OTTLog[]>([]);
    const [securityEvents, setSecurityEvents] = useState<SecurityEvent[]>([]);
    const [healthScore, setHealthScore] = useState(98);
    const [predictedFailure, setPredictedFailure] = useState<string | null>(null);

    // Mock Data Generation Loop
    useEffect(() => {
        // Init Mock Data
        const initMetrics = Array.from({ length: 20 }, (_, i) => ({
            name: i.toString(),
            cpu: 20 + Math.random() * 10,
            ram: 40 + Math.random() * 5,
            disk: 10,
            network: 100 + Math.random() * 50
        }));
        setSystemMetrics(initMetrics);

        const initOTT = [
            { id: 'SESS-821', content: 'Inception (4K)', duration: '1h 22m', bandwidth: 18.5, jitter: 12, status: 'OPTIMAL', anomalyScore: 0.02 },
            { id: 'SESS-822', content: 'Live News', duration: '0h 15m', bandwidth: 4.2, jitter: 45, status: 'BUFFERING', anomalyScore: 0.78 },
            { id: 'SESS-823', content: 'Music Stream', duration: '2h 05m', bandwidth: 0.8, jitter: 5, status: 'OPTIMAL', anomalyScore: 0.01 },
        ] as OTTLog[];
        setOttLogs(initOTT);

        setSecurityEvents([
            { id: 'SEC-001', type: 'PORT_SCAN', severity: 'LOW', timestamp: '10:42:01', remediation: 'AUTO-BLOCK 192.168.1.45' },
            { id: 'SEC-002', type: 'DRM_FAIL', severity: 'MEDIUM', timestamp: '10:45:12', remediation: 'KEY ROTATION TRIGGERED' },
        ]);

        const interval = setInterval(() => {
            // Update System Metrics
            setSystemMetrics(prev => {
                const next = [...prev.slice(1)];
                next.push({
                    name: Date.now().toString(),
                    cpu: Math.min(100, Math.max(10, 30 + Math.sin(Date.now() / 1000) * 20 + Math.random() * 10)),
                    ram: Math.min(100, 45 + Math.random() * 5),
                    disk: 12,
                    network: Math.max(0, 150 + (Math.random() - 0.5) * 100)
                });
                return next;
            });

            // Randomly update OTT Logs
            setOttLogs(prev => prev.map(log => ({
                ...log,
                jitter: Math.max(0, log.jitter + (Math.random() - 0.5) * 5),
                anomalyScore: log.status === 'BUFFERING' ? Math.min(1, log.anomalyScore + 0.01) : log.anomalyScore
            })));

            // AI Predictive Insight
            if (Math.random() > 0.98) {
                const failures = ["CPU Thermal Throttle in 15m", "DRM Lic Server Latency High", "Storage I/O Bottleneck Predicted"];
                setPredictedFailure(failures[Math.floor(Math.random() * failures.length)]);
                setHealthScore(prev => Math.max(80, prev - 2));
            } else if (Math.random() > 0.95) {
                setPredictedFailure(null);
                setHealthScore(prev => Math.min(100, prev + 1));
            }

        }, 1000);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="h-full w-full bg-[#0a0b10] text-slate-200 font-sans flex flex-col relative overflow-hidden">
            {/* Header */}
            <div className="h-16 bg-[#111318] border-b border-slate-800 flex items-center justify-between px-6 shrink-0 z-10">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-teal-900/20 border border-teal-500/30 rounded flex items-center justify-center shadow-[0_0_15px_rgba(20,184,166,0.2)]">
                        <i className="bi bi-robot text-teal-400 text-xl"></i>
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-white tracking-widest uppercase">AI Diagnostics</h1>
                        <div className="text-[10px] text-teal-500/70 font-mono tracking-wider">SYSTEM HEALTH & PREDICTION ENGINE</div>
                    </div>
                </div>
                
                {/* Tabs */}
                <div className="flex bg-[#0a0b10] p-1 rounded border border-slate-700">
                    {['MEDIA', 'HARDWARE', 'SYSTEM', 'SECURITY'].map((tab) => (
                        <button 
                            key={tab}
                            onClick={() => setActiveTab(tab as DiagnosticTab)}
                            className={`px-4 py-1.5 rounded text-[10px] font-bold uppercase transition-all flex items-center gap-2 ${activeTab === tab ? 'bg-teal-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                <div className="flex flex-col items-end">
                    <span className="text-[9px] text-slate-500 uppercase tracking-widest">System Health</span>
                    <span className={`font-mono text-xl font-bold ${healthScore > 90 ? 'text-green-400' : 'text-yellow-400'}`}>{healthScore}%</span>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden">
                
                {/* Left: Main Content Area */}
                <div className="flex-1 p-6 overflow-y-auto">
                    
                    {/* MEDIA TAB */}
                    {activeTab === 'MEDIA' && (
                        <div className="flex flex-col gap-6">
                            {/* OTT Monitoring */}
                            <div className="bg-[#16181d] border border-slate-700 rounded-lg p-4 shadow-lg">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="text-sm font-bold text-white uppercase flex items-center gap-2">
                                        <i className="bi bi-collection-play-fill text-teal-400"></i> OTT Session History
                                    </h3>
                                    <span className="text-[10px] bg-slate-800 px-2 py-1 rounded text-slate-400">Real-time Analysis</span>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead className="text-slate-500 border-b border-slate-700">
                                            <tr>
                                                <th className="p-2">SESSION ID</th>
                                                <th className="p-2">CONTENT</th>
                                                <th className="p-2">BW (Mbps)</th>
                                                <th className="p-2">JITTER</th>
                                                <th className="p-2">STATUS</th>
                                                <th className="p-2">ANOMALY SCORE</th>
                                            </tr>
                                        </thead>
                                        <tbody className="font-mono text-slate-300">
                                            {ottLogs.map(log => (
                                                <tr key={log.id} className="border-b border-slate-800/50 hover:bg-white/5 transition-colors">
                                                    <td className="p-2 text-teal-300">{log.id}</td>
                                                    <td className="p-2">{log.content}</td>
                                                    <td className="p-2">{log.bandwidth.toFixed(1)}</td>
                                                    <td className="p-2">{log.jitter.toFixed(0)}ms</td>
                                                    <td className="p-2">
                                                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${log.status === 'OPTIMAL' ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'}`}>
                                                            {log.status}
                                                        </span>
                                                    </td>
                                                    <td className="p-2">
                                                        <div className="w-24 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                                            <div 
                                                                className={`h-full ${log.anomalyScore > 0.5 ? 'bg-red-500' : 'bg-teal-500'}`} 
                                                                style={{ width: `${log.anomalyScore * 100}%` }}
                                                            ></div>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* DRM & AV Status */}
                            <div className="grid grid-cols-2 gap-6">
                                <div className="bg-[#16181d] border border-slate-700 rounded-lg p-4">
                                    <h3 className="text-sm font-bold text-white uppercase mb-4 flex items-center gap-2">
                                        <i className="bi bi-key-fill text-yellow-500"></i> DRM Info
                                    </h3>
                                    <div className="space-y-3">
                                        <div className="flex justify-between text-xs">
                                            <span className="text-slate-400">Widevine Level</span>
                                            <span className="text-white">L1 (Secure Path)</span>
                                        </div>
                                        <div className="flex justify-between text-xs">
                                            <span className="text-slate-400">Active Licenses</span>
                                            <span className="text-green-400 font-mono">142</span>
                                        </div>
                                        <div className="flex justify-between text-xs">
                                            <span className="text-slate-400">Key Rotation</span>
                                            <span className="text-teal-400">Next in 45m</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-[#16181d] border border-slate-700 rounded-lg p-4">
                                    <h3 className="text-sm font-bold text-white uppercase mb-4 flex items-center gap-2">
                                        <i className="bi bi-speaker-fill text-blue-500"></i> Audio/Video Status
                                    </h3>
                                    <div className="grid grid-cols-2 gap-2 text-center">
                                        <div className="bg-slate-900 p-2 rounded">
                                            <div className="text-[9px] text-slate-500 uppercase">Video Decoder</div>
                                            <div className="text-sm font-bold text-white">H.265 HW</div>
                                        </div>
                                        <div className="bg-slate-900 p-2 rounded">
                                            <div className="text-[9px] text-slate-500 uppercase">Audio Output</div>
                                            <div className="text-sm font-bold text-white">PCM 48kHz</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* HARDWARE TAB */}
                    {activeTab === 'HARDWARE' && (
                        <div className="grid grid-cols-2 gap-6">
                            <div className="bg-[#16181d] border border-slate-700 rounded-lg p-4">
                                <h3 className="text-sm font-bold text-white uppercase mb-4 flex items-center gap-2">
                                    <i className="bi bi-grid-3x3 gap-2 text-purple-400"></i> Keypad & LED Status
                                </h3>
                                <div className="grid grid-cols-4 gap-4">
                                    {[1,2,3,4,5,6,7,8].map(i => (
                                        <div key={i} className="flex flex-col items-center gap-2 bg-slate-900 p-3 rounded border border-slate-800">
                                            <div className="w-3 h-3 rounded-full bg-green-500 shadow-[0_0_8px_#22c55e] animate-pulse"></div>
                                            <span className="text-[10px] text-slate-400 font-mono">BTN-{i}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-[#16181d] border border-slate-700 rounded-lg p-4">
                                <h3 className="text-sm font-bold text-white uppercase mb-4 flex items-center gap-2">
                                    <i className="bi bi-usb-plug-fill text-blue-400"></i> Connected Assets
                                </h3>
                                <div className="space-y-2">
                                    <div className="flex justify-between items-center bg-slate-900 p-2 rounded border-l-2 border-blue-500">
                                        <div className="text-xs text-white">Passenger Control Unit (PCU)</div>
                                        <span className="text-[9px] bg-blue-900/30 text-blue-400 px-2 py-0.5 rounded">CONNECTED</span>
                                    </div>
                                    <div className="flex justify-between items-center bg-slate-900 p-2 rounded border-l-2 border-green-500">
                                        <div className="text-xs text-white">4K Display Panel</div>
                                        <span className="text-[9px] bg-green-900/30 text-green-400 px-2 py-0.5 rounded">HDMI 1</span>
                                    </div>
                                    <div className="flex justify-between items-center bg-slate-900 p-2 rounded border-l-2 border-slate-500">
                                        <div className="text-xs text-slate-400">Auxiliary Input</div>
                                        <span className="text-[9px] bg-slate-800 text-slate-500 px-2 py-0.5 rounded">DISCONNECTED</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* SYSTEM TAB */}
                    {activeTab === 'SYSTEM' && (
                        <div className="flex flex-col gap-6 h-full">
                            <div className="flex-1 bg-[#16181d] border border-slate-700 rounded-lg p-4 flex flex-col">
                                <h3 className="text-sm font-bold text-white uppercase mb-4 flex items-center gap-2">
                                    <i className="bi bi-cpu-fill text-teal-400"></i> Resource Utilization
                                </h3>
                                <div className="flex-1 min-h-[200px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={systemMetrics}>
                                            <defs>
                                                <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.3}/>
                                                    <stop offset="95%" stopColor="#14b8a6" stopOpacity={0}/>
                                                </linearGradient>
                                                <linearGradient id="colorRam" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                                                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                                            <XAxis dataKey="name" hide />
                                            <YAxis stroke="#94a3b8" fontSize={10} domain={[0, 100]} />
                                            <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155' }} itemStyle={{ fontSize: '12px' }} />
                                            <Area type="monotone" dataKey="cpu" stroke="#14b8a6" fillOpacity={1} fill="url(#colorCpu)" name="CPU %" />
                                            <Area type="monotone" dataKey="ram" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorRam)" name="RAM %" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-6">
                                <div className="bg-[#16181d] border border-slate-700 rounded-lg p-4">
                                    <div className="text-[10px] text-slate-500 uppercase font-bold mb-1">Port Usage</div>
                                    <div className="text-2xl font-mono text-white">80, 443, 8080</div>
                                    <div className="text-xs text-green-400 mt-1">ALL SECURE</div>
                                </div>
                                <div className="bg-[#16181d] border border-slate-700 rounded-lg p-4">
                                    <div className="text-[10px] text-slate-500 uppercase font-bold mb-1">IP Address</div>
                                    <div className="text-2xl font-mono text-white">10.12.1.45</div>
                                    <div className="text-xs text-slate-400 mt-1">SUBNET: /24</div>
                                </div>
                                <div className="bg-[#16181d] border border-slate-700 rounded-lg p-4">
                                    <div className="text-[10px] text-slate-500 uppercase font-bold mb-1">Uptime</div>
                                    <div className="text-2xl font-mono text-white">14d 2h 12m</div>
                                    <div className="text-xs text-teal-400 mt-1">99.99%</div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* SECURITY TAB */}
                    {activeTab === 'SECURITY' && (
                        <div className="flex flex-col gap-6">
                            <div className="grid grid-cols-2 gap-6">
                                <div className="bg-[#16181d] border border-slate-700 rounded-lg p-4">
                                    <h3 className="text-sm font-bold text-white uppercase mb-4 flex items-center gap-2">
                                        <i className="bi bi-shield-lock-fill text-red-400"></i> Active Threats
                                    </h3>
                                    <div className="space-y-2">
                                        {securityEvents.map(evt => (
                                            <div key={evt.id} className="p-2 border-l-2 border-red-500 bg-red-900/10 rounded-r">
                                                <div className="flex justify-between items-center mb-1">
                                                    <span className="text-xs font-bold text-red-300">{evt.type}</span>
                                                    <span className="text-[9px] text-slate-400">{evt.timestamp}</span>
                                                </div>
                                                <div className="text-[10px] text-slate-300 font-mono">FIX: {evt.remediation}</div>
                                            </div>
                                        ))}
                                        {securityEvents.length === 0 && <div className="text-center text-xs text-slate-500 py-4">No Active Threats</div>}
                                    </div>
                                </div>

                                <div className="bg-[#16181d] border border-slate-700 rounded-lg p-4">
                                    <h3 className="text-sm font-bold text-white uppercase mb-4 flex items-center gap-2">
                                        <i className="bi bi-file-code-fill text-blue-400"></i> Menu Code Integrity
                                    </h3>
                                    <div className="space-y-3 font-mono text-xs">
                                        <div className="flex justify-between border-b border-slate-800 pb-1">
                                            <span className="text-slate-400">Main Menu Hash</span>
                                            <span className="text-green-400">VERIFIED</span>
                                        </div>
                                        <div className="flex justify-between border-b border-slate-800 pb-1">
                                            <span className="text-slate-400">Session Logic</span>
                                            <span className="text-green-400">VERIFIED</span>
                                        </div>
                                        <div className="flex justify-between border-b border-slate-800 pb-1">
                                            <span className="text-slate-400">Download Mgr</span>
                                            <span className="text-green-400">VERIFIED</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                </div>

                {/* Right: AI Predictive Panel */}
                <div className="w-72 bg-[#0e1015] border-l border-slate-800 p-4 flex flex-col gap-6 z-20">
                    <div className={`p-4 rounded-lg border flex flex-col items-center text-center transition-all ${predictedFailure ? 'bg-red-900/20 border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.2)]' : 'bg-teal-900/10 border-teal-500/30'}`}>
                        <div className="text-[10px] font-bold uppercase tracking-widest mb-2 opacity-70">AI Predictive Insight</div>
                        {predictedFailure ? (
                            <>
                                <i className="bi bi-exclamation-triangle-fill text-3xl text-red-500 mb-2 animate-pulse"></i>
                                <div className="text-sm font-bold text-red-200">{predictedFailure}</div>
                                <div className="text-[9px] text-red-400 mt-2">Recommended: Schedule Maint.</div>
                            </>
                        ) : (
                            <>
                                <i className="bi bi-check-circle-fill text-3xl text-teal-500 mb-2"></i>
                                <div className="text-sm font-bold text-teal-200">System Nominal</div>
                                <div className="text-[9px] text-teal-400 mt-2">Next prediction cycle: 15s</div>
                            </>
                        )}
                    </div>

                    <div className="flex-1 bg-[#16181d] border border-slate-800 rounded-lg p-3 flex flex-col">
                        <div className="text-xs font-bold text-slate-400 uppercase mb-3 border-b border-slate-800 pb-2">Diagnostic Log</div>
                        <div className="flex-1 overflow-y-auto space-y-2 font-mono text-[9px]">
                            <div className="text-slate-500"><span className="text-teal-500">[10:42:01]</span> SCAN: Interface check complete.</div>
                            <div className="text-slate-500"><span className="text-teal-500">[10:42:05]</span> MEM: Garbage collection run.</div>
                            <div className="text-slate-500"><span className="text-teal-500">[10:42:15]</span> OTT: Buffer rate stable.</div>
                            {predictedFailure && <div className="text-red-400 font-bold"><span className="text-red-600">[ALERT]</span> Prediction model threshold exceeded.</div>}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default AIDiagnosticsDisplay;