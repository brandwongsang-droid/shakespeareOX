
import React, { useState, useEffect } from 'react';

// --- Types ---

interface CertModule {
    id: string;
    name: string;
    dal: 'A' | 'B' | 'C' | 'D';
    function: string;
    coverage: number; // MC/DC %
    status: 'CERTIFIED' | 'PENDING' | 'AUDIT';
    hash: string;
}

interface SecEvent {
    id: string;
    timestamp: string;
    vector: string;
    mitigation: string;
    status: 'BLOCKED' | 'ANALYZING' | 'CLEARED';
}

interface GroundTurnaround {
    flight: string;
    gate: string;
    ac_type: string;
    etd: string;
    milestones: {
        deplane: number; // 0-100
        cater: number;
        fuel: number;
        board: number;
    };
    status: 'ON-TIME' | 'DELAYED' | 'CRITICAL';
}

interface Artifact {
    id: string;
    type: 'SAS' | 'TRACE_MATRIX' | 'COVERAGE_REPORT' | 'STATIC_ANALYSIS';
    content: string;
    timestamp: string;
}

// --- Mock Data ---

const MODULES: CertModule[] = [
    { id: 'GODDARD', name: 'Goddard WAAS Suite', dal: 'A', function: 'Precision Nav / GPS Augmentation', coverage: 100.0, status: 'CERTIFIED', hash: '0x99A2...B1' },
    { id: 'ARMSTRONG', name: 'Armstrong TBO', dal: 'B', function: '4D Trajectory Mgmt', coverage: 100.0, status: 'CERTIFIED', hash: '0x77C1...D4' },
    { id: 'WAINWRIGHT', name: 'Wainwright Net', dal: 'A', function: 'Secure Mesh / Cyber Core', coverage: 100.0, status: 'CERTIFIED', hash: '0x11F3...A9' },
    { id: 'PATTON', name: 'Patton Surveillance', dal: 'C', function: 'Target Tracking / Fusion', coverage: 94.2, status: 'AUDIT', hash: '0x44E2...C2' },
    { id: 'BRADLEY', name: 'Bradley Surface', dal: 'B', function: 'Actuator / Control Laws', coverage: 99.8, status: 'CERTIFIED', hash: '0x88B1...F0' },
    { id: 'DOOLITTLE', name: 'Doolittle IFF', dal: 'A', function: 'Crypto Identification', coverage: 100.0, status: 'CERTIFIED', hash: '0x33D4...E1' },
    { id: 'TUNNER', name: 'Tunner Wx', dal: 'C', function: 'Met Data Processing', coverage: 88.5, status: 'PENDING', hash: '0x22A1...99' },
];

const SEC_EVENTS: SecEvent[] = [
    { id: 'EVT-291', timestamp: '10:42:05', vector: 'GPS Spoofing (L1 Band)', mitigation: 'Goddard INS Fallback', status: 'BLOCKED' },
    { id: 'EVT-292', timestamp: '10:41:12', vector: 'Malformed ADS-B Packet', mitigation: 'Doolittle Filter', status: 'CLEARED' },
    { id: 'EVT-293', timestamp: '10:38:55', vector: 'Unauth Bus Access (Edge A)', mitigation: 'EvoShield Lock', status: 'BLOCKED' },
];

const ComplianceDisplay: React.FC = () => {
    const [viewMode, setViewMode] = useState<'DASHBOARD' | 'STUDIO' | 'NAS_OVERWATCH'>('DASHBOARD');
    const [auditMode, setAuditMode] = useState(false);
    const [waasIntegrity, setWaasIntegrity] = useState(99.999);
    const [tboDeviation, setTboDeviation] = useState(0.02);
    
    // Ground Ops State
    const [turnarounds, setTurnarounds] = useState<GroundTurnaround[]>([
        { 
            flight: 'UAL224', gate: 'C12', ac_type: 'B737-MAX', etd: '+45m', status: 'ON-TIME',
            milestones: { deplane: 100, cater: 60, fuel: 45, board: 0 }
        },
        { 
            flight: 'DAL882', gate: 'A04', ac_type: 'A321-NEO', etd: '+15m', status: 'CRITICAL',
            milestones: { deplane: 100, cater: 100, fuel: 90, board: 20 }
        },
        { 
            flight: 'SWA101', gate: 'B09', ac_type: 'B737-800', etd: '+60m', status: 'ON-TIME',
            milestones: { deplane: 40, cater: 0, fuel: 0, board: 0 }
        }
    ]);

    // Studio State
    const [artifacts, setArtifacts] = useState<Artifact[]>([]);
    const [buildLog, setBuildLog] = useState<string[]>([]);
    const [isBuilding, setIsBuilding] = useState(false);

    useEffect(() => {
        const interval = setInterval(() => {
            // Update Metrics
            setWaasIntegrity(prev => Math.min(99.99999, Math.max(99.99, prev + (Math.random() - 0.5) * 0.001)));
            setTboDeviation(prev => Math.max(0, Math.min(1.0, prev + (Math.random() - 0.5) * 0.01)));

            // Update Ground Ops
            setTurnarounds(prev => prev.map(t => ({
                ...t,
                milestones: {
                    deplane: Math.min(100, t.milestones.deplane + (Math.random() > 0.5 ? 5 : 0)),
                    cater: t.milestones.deplane > 80 ? Math.min(100, t.milestones.cater + (Math.random() > 0.5 ? 3 : 0)) : 0,
                    fuel: t.milestones.deplane > 50 ? Math.min(100, t.milestones.fuel + (Math.random() > 0.5 ? 4 : 0)) : 0,
                    board: (t.milestones.cater > 90 && t.milestones.fuel > 90) ? Math.min(100, t.milestones.board + 2) : 0
                }
            })));

        }, 1000);
        return () => clearInterval(interval);
    }, []);

    const runCertificationBuild = () => {
        setIsBuilding(true);
        setBuildLog(["Initializing DO-178C Evidence Manager...", "Loading Requirements DB (REQ-001 to REQ-999)..."]);
        setArtifacts([]);

        const steps = [
            { msg: "Running Static Analysis (GNATcheck)...", delay: 1000 },
            { msg: "[PASS] Zero Critical Issues Found.", delay: 2000 },
            { msg: "Executing Unit Tests (VectorCAST simulation)...", delay: 3000 },
            { msg: "[PASS] 4,215 / 4,215 Tests Passed.", delay: 4000 },
            { msg: "Measuring MC/DC Coverage...", delay: 5000 },
            { msg: "Coverage Verified: 100% (DAL A)", delay: 6000 },
            { msg: "Generating Traceability Matrix...", delay: 7000 },
            { msg: "Bundling Software Accomplishment Summary (SAS)...", delay: 8000 },
            { msg: "Build Complete. Artifacts Ready.", delay: 8500 }
        ];

        let i = 0;
        const interval = setInterval(() => {
            if (i >= steps.length) {
                clearInterval(interval);
                setIsBuilding(false);
                setArtifacts([
                    {
                        id: 'SAS-001', type: 'SAS', timestamp: new Date().toLocaleTimeString(),
                        content: JSON.stringify({
                            "Software Accomplishment Summary": {
                                "System": "ShakespeareXOS Core",
                                "DAL": "A",
                                "Compliance": "DO-178C / DO-330",
                                "Verification": {
                                    "Reviews": "Complete",
                                    "Analysis": "Complete",
                                    "Testing": "Complete"
                                },
                                "Assurance": "All Objectives Satisfied"
                            }
                        }, null, 2)
                    },
                    {
                        id: 'TRC-001', type: 'TRACE_MATRIX', timestamp: new Date().toLocaleTimeString(),
                        content: "REQ-001 -> SRC/main.rs:45 -> TEST-001\nREQ-002 -> SRC/nav.rs:120 -> TEST-005\nREQ-003 -> SRC/comms.rs:88 -> TEST-012"
                    }
                ]);
            } else {
                setBuildLog(prev => [...prev, steps[i].msg]);
                i++;
            }
        }, 800); 
    };

    const getDalColor = (dal: string) => {
        switch(dal) {
            case 'A': return 'text-red-400 border-red-500';
            case 'B': return 'text-orange-400 border-orange-500';
            case 'C': return 'text-yellow-400 border-yellow-500';
            default: return 'text-blue-400 border-blue-500';
        }
    };

    return (
        <div className="h-full w-full bg-[#0f172a] text-slate-200 font-sans flex flex-col relative overflow-hidden">
            {/* Header */}
            <div className="h-16 bg-[#1e293b] border-b border-slate-700 flex items-center justify-between px-6 z-10 shadow-lg">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded bg-slate-800 border border-slate-600 flex items-center justify-center shadow-inner">
                        <i className="bi bi-file-earmark-check-fill text-emerald-500 text-xl"></i>
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-white tracking-widest uppercase">Compliance & Oversight</h1>
                        <div className="text-[10px] text-slate-400 font-mono tracking-wider">FAA // NAS // EASA // MIL-SPEC</div>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <div className="flex bg-[#0f172a] rounded p-1 border border-slate-700">
                        <button 
                            onClick={() => setViewMode('DASHBOARD')}
                            className={`px-3 py-1 text-xs font-bold rounded ${viewMode === 'DASHBOARD' ? 'bg-slate-700 text-white' : 'text-slate-500 hover:text-white'}`}
                        >
                            SYS_CERT
                        </button>
                        <button 
                            onClick={() => setViewMode('STUDIO')}
                            className={`px-3 py-1 text-xs font-bold rounded ${viewMode === 'STUDIO' ? 'bg-slate-700 text-white' : 'text-slate-500 hover:text-white'}`}
                        >
                            STUDIO
                        </button>
                        <button 
                            onClick={() => setViewMode('NAS_OVERWATCH')}
                            className={`px-3 py-1 text-xs font-bold rounded ${viewMode === 'NAS_OVERWATCH' ? 'bg-emerald-600 text-white' : 'text-slate-500 hover:text-white'}`}
                        >
                            NAS_OVERSIGHT
                        </button>
                    </div>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden p-6 gap-6">
                
                {viewMode === 'NAS_OVERWATCH' ? (
                  <div className="w-full flex flex-col gap-6 animate-in fade-in duration-500">
                    <div className="grid grid-cols-4 gap-6 h-32">
                        {[
                          { label: 'ADS-B IN/OUT', status: 'OPERATIONAL', icon: 'bi-broadcast-pin', color: 'emerald' },
                          { label: 'SWIM GATEWAY', status: 'SYNCED', icon: 'bi-clouds-fill', color: 'blue' },
                          { label: 'NOTAM ORACLE', status: '99.9% INTEGRITY', icon: 'bi-database-check', color: 'indigo' },
                          { label: 'LAANC SERVICE', status: 'CONNECTED', icon: 'bi-airplane-engines', color: 'orange' },
                        ].map((stat, i) => (
                          <div key={i} className="bg-[#1e293b] border border-slate-700 rounded-xl p-4 flex items-center gap-4 shadow-xl">
                            <div className={`w-12 h-12 rounded-lg bg-${stat.color}-900/20 border border-${stat.color}-500/30 flex items-center justify-center text-2xl text-${stat.color}-400`}>
                              <i className={stat.icon}></i>
                            </div>
                            <div>
                              <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{stat.label}</div>
                              <div className={`text-sm font-bold text-${stat.color}-400`}>{stat.status}</div>
                            </div>
                          </div>
                        ))}
                    </div>

                    <div className="flex-1 flex gap-6 overflow-hidden">
                       <div className="flex-1 bg-[#1e293b] border border-slate-700 rounded-2xl flex flex-col overflow-hidden shadow-2xl">
                          <div className="p-4 bg-emerald-900/10 border-b border-slate-700 flex justify-between items-center">
                            <h3 className="text-xs font-black text-emerald-400 uppercase tracking-widest">NAS Regulatory Gatekeeper</h3>
                            <span className="text-[9px] font-mono text-emerald-900">14 CFR PART 91/121/135 ENFORCEMENT</span>
                          </div>
                          <div className="flex-1 p-6 overflow-y-auto space-y-4">
                            <div className="bg-black/20 p-4 rounded-xl border border-white/5">
                               <div className="flex justify-between items-center mb-2">
                                 <span className="text-xs font-bold text-white">Minimum Equipment List (MEL) Check</span>
                                 <span className="text-[10px] px-2 py-0.5 bg-emerald-900/30 text-emerald-400 rounded border border-emerald-500/20">PASS</span>
                               </div>
                               <div className="text-[10px] text-slate-400 font-mono">Comparing current HW status (Eisenhower/Bradley) against Type Certificate A00001SC.</div>
                            </div>
                            <div className="bg-black/20 p-4 rounded-xl border border-white/5">
                               <div className="flex justify-between items-center mb-2">
                                 <span className="text-xs font-bold text-white">RNAV/RNP Compliance Monitoring</span>
                                 <span className="text-[10px] px-2 py-0.5 bg-emerald-900/30 text-emerald-400 rounded border border-emerald-500/20">PASS</span>
                               </div>
                               <div className="text-[10px] text-slate-400 font-mono">Position integrity (Goddard) verified within 0.1nm for active flight segment.</div>
                            </div>
                            <div className="bg-red-900/10 p-4 rounded-xl border border-red-500/20">
                               <div className="flex justify-between items-center mb-2">
                                 <span className="text-xs font-bold text-red-400">TFR Violation Risk Analysis</span>
                                 <span className="text-[10px] px-2 py-0.5 bg-amber-900/30 text-amber-400 rounded border border-amber-500/20">WARN</span>
                               </div>
                               <div className="text-[10px] text-slate-400 font-mono">Predicted flight path intersects TFR 4/1239 (Cape Canaveral) in 42 minutes. Suggesting 5deg right vector.</div>
                            </div>
                          </div>
                       </div>

                       <div className="w-96 bg-[#1e293b] border border-slate-700 rounded-2xl flex flex-col overflow-hidden shadow-2xl">
                          <div className="p-4 bg-blue-900/10 border-b border-slate-700">
                             <h3 className="text-xs font-black text-blue-400 uppercase tracking-widest">SWIM Live Ingest</h3>
                          </div>
                          <div className="flex-1 p-4 font-mono text-[9px] text-slate-500 space-y-2 overflow-y-auto">
                             {[1,2,3,4,5,6,7,8].map(i => (
                               <div key={i} className="border-b border-white/5 pb-1">
                                 <span className="text-blue-500">[{new Date().toLocaleTimeString()}]</span>
                                 <br/>
                                 <span className="text-slate-300">SFDPS_MSG: Flight DAL119 updated at FIX 'BOSOX'</span>
                               </div>
                             ))}
                          </div>
                       </div>
                    </div>
                  </div>
                ) : viewMode === 'DASHBOARD' ? (
                    <>
                        {/* Left: Software Certification (DO-178C) */}
                        <div className="w-1/3 flex flex-col gap-6">
                            <div className="bg-[#1e293b] border border-slate-700 rounded-lg flex flex-col overflow-hidden shadow-lg h-2/3">
                                <div className="p-3 bg-[#0f172a] border-b border-slate-700 flex justify-between items-center">
                                    <h3 className="text-xs font-bold text-slate-300 uppercase flex items-center gap-2">
                                        <i className="bi bi-code-square text-blue-400"></i>
                                        DO-178C Certification
                                    </h3>
                                    <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-400">V.2.5.0</span>
                                </div>
                                <div className="flex-1 overflow-y-auto p-2 space-y-2">
                                    {MODULES.map(mod => (
                                        <div key={mod.id} className="bg-[#0f172a] p-3 rounded border border-slate-800 hover:border-slate-600 transition-colors">
                                            <div className="flex justify-between items-start mb-2">
                                                <div>
                                                    <div className="text-xs font-bold text-white">{mod.name}</div>
                                                    <div className="text-[10px] text-slate-500">{mod.function}</div>
                                                </div>
                                                <div className={`px-1.5 py-0.5 border rounded text-[10px] font-bold ${getDalColor(mod.dal)}`}>
                                                    DAL {mod.dal}
                                                </div>
                                            </div>
                                            
                                            <div className="grid grid-cols-2 gap-2 mt-2">
                                                <div>
                                                    <div className="text-[9px] text-slate-500 uppercase">Code Coverage</div>
                                                    <div className="w-full h-1.5 bg-slate-800 rounded-full mt-1 overflow-hidden">
                                                        <div className={`h-full ${mod.coverage === 100 ? 'bg-emerald-500' : 'bg-amber-500'}`} style={{width: `${mod.coverage}%`}}></div>
                                                    </div>
                                                    <div className="text-[9px] text-right mt-0.5 text-slate-400">{mod.coverage.toFixed(1)}%</div>
                                                </div>
                                                <div className="flex flex-col items-end justify-center">
                                                    <div className="text-[9px] text-slate-500 uppercase mb-1">Status</div>
                                                    <div className={`text-[10px] font-bold ${mod.status === 'CERTIFIED' ? 'text-emerald-400' : 'text-amber-400'}`}>
                                                        {mod.status}
                                                    </div>
                                                </div>
                                            </div>
                                            
                                            {auditMode && (
                                                <div className="mt-2 pt-2 border-t border-slate-800 text-[9px] font-mono text-slate-500">
                                                    HASH: {mod.hash}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="flex-1 bg-[#1e293b] border border-slate-700 rounded-lg p-4 shadow-lg flex flex-col">
                                <div className="flex justify-between items-center mb-4 border-b border-slate-800 pb-2">
                                    <h3 className="text-xs font-bold text-slate-300 uppercase flex items-center gap-2">
                                        <i className="bi bi-shield-check text-purple-400"></i>
                                        DO-326A Security
                                    </h3>
                                </div>
                                <div className="flex-1 overflow-y-auto space-y-2">
                                    {SEC_EVENTS.map(evt => (
                                        <div key={evt.id} className="text-[10px] border-l-2 border-slate-600 pl-2 py-1">
                                            <div className="flex justify-between text-slate-400">
                                                <span>{evt.timestamp}</span>
                                                <span className={evt.status === 'BLOCKED' ? 'text-green-400' : 'text-yellow-400'}>{evt.status}</span>
                                            </div>
                                            <div className="text-white font-bold">{evt.vector}</div>
                                            <div className="text-purple-400 italic">{evt.mitigation}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Center: NextGen & Ground Ops */}
                        <div className="flex-1 flex flex-col gap-6">
                            
                            {/* NextGen Stats */}
                            <div className="h-32 bg-[#1e293b] border border-slate-700 rounded-lg p-4 shadow-lg flex items-center justify-around">
                                <div className="flex flex-col items-center gap-2">
                                    <div className="w-12 h-12 rounded-full border-4 border-emerald-500 flex items-center justify-center bg-emerald-900/20">
                                        <i className="bi bi-broadcast text-2xl text-emerald-400"></i>
                                    </div>
                                    <div className="text-center">
                                        <div className="text-xs font-bold text-white">ADS-B OUT</div>
                                        <div className="text-[10px] text-emerald-400">1090ES / UAT</div>
                                    </div>
                                </div>
                                
                                <div className="h-16 w-px bg-slate-700"></div>

                                <div className="flex flex-col items-center gap-2">
                                    <div className="text-2xl font-mono font-bold text-white">{waasIntegrity.toFixed(5)}%</div>
                                    <div className="text-[10px] uppercase text-slate-400 text-center">
                                        WAAS Integrity<br/>
                                        <span className="text-blue-400">GODDARD SUITE</span>
                                    </div>
                                </div>

                                <div className="h-16 w-px bg-slate-700"></div>

                                <div className="flex flex-col items-center gap-2">
                                    <div className="text-2xl font-mono font-bold text-white">{(tboDeviation * 100).toFixed(2)}m</div>
                                    <div className="text-[10px] uppercase text-slate-400 text-center">
                                        4D Trajectory Error<br/>
                                        <span className="text-blue-400">ARMSTRONG SUITE</span>
                                    </div>
                                </div>
                                
                                <div className="h-16 w-px bg-slate-700"></div>

                                <div className="flex flex-col items-center gap-2">
                                    <div className="w-12 h-12 rounded-full border-4 border-blue-500 flex items-center justify-center bg-blue-900/20">
                                        <i className="bi bi-hdd-network text-2xl text-blue-400"></i>
                                    </div>
                                    <div className="text-center">
                                        <div className="text-xs font-bold text-white">SWIM LINK</div>
                                        <div className="text-[10px] text-blue-400">ACTIVE</div>
                                    </div>
                                </div>
                            </div>

                            {/* Ground Operations Manager */}
                            <div className="flex-1 bg-[#1e293b] border border-slate-700 rounded-lg p-4 shadow-lg flex flex-col">
                                <div className="flex justify-between items-center mb-6 border-b border-slate-800 pb-4">
                                    <h3 className="text-xs font-bold text-slate-300 uppercase flex items-center gap-2">
                                        <i className="bi bi-truck-flatbed text-amber-500"></i>
                                        Ground Operations Monitor
                                    </h3>
                                    <div className="flex gap-4 text-[10px] text-slate-400">
                                        <div className="flex items-center gap-1"><div className="w-2 h-2 bg-slate-600 rounded"></div> Deplane</div>
                                        <div className="flex items-center gap-1"><div className="w-2 h-2 bg-amber-600 rounded"></div> Cater</div>
                                        <div className="flex items-center gap-1"><div className="w-2 h-2 bg-blue-600 rounded"></div> Fuel</div>
                                        <div className="flex items-center gap-1"><div className="w-2 h-2 bg-emerald-600 rounded"></div> Board</div>
                                    </div>
                                </div>

                                <div className="flex-1 space-y-6 overflow-y-auto">
                                    {turnarounds.map((flight, idx) => (
                                        <div key={idx} className="bg-[#0f172a] p-4 rounded border border-slate-800">
                                            <div className="flex justify-between items-center mb-3">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded bg-slate-800 border border-slate-600 flex items-center justify-center font-bold text-white text-lg">
                                                        {flight.gate}
                                                    </div>
                                                    <div>
                                                        <div className="text-sm font-bold text-white">{flight.flight}</div>
                                                        <div className="text-[10px] text-slate-500">{flight.ac_type}</div>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="text-[10px] text-slate-500">ETD</div>
                                                    <div className={`text-sm font-mono font-bold ${flight.status === 'CRITICAL' ? 'text-red-400 animate-pulse' : 'text-white'}`}>{flight.etd}</div>
                                                </div>
                                            </div>

                                            {/* Gantt / Progress Bar */}
                                            <div className="relative h-4 bg-slate-800 rounded-full overflow-hidden flex">
                                                <div className="h-full bg-slate-600 transition-all duration-500" style={{ width: '25%', opacity: flight.milestones.deplane / 100 }}></div>
                                                <div className="h-full bg-amber-600 transition-all duration-500" style={{ width: '25%', opacity: flight.milestones.cater / 100 }}></div>
                                                <div className="h-full bg-blue-600 transition-all duration-500" style={{ width: '25%', opacity: flight.milestones.fuel / 100 }}></div>
                                                <div className="h-full bg-emerald-600 transition-all duration-500" style={{ width: '25%', opacity: flight.milestones.board / 100 }}></div>
                                                
                                                {/* Dividers */}
                                                <div className="absolute top-0 bottom-0 left-[25%] w-px bg-slate-900"></div>
                                                <div className="absolute top-0 bottom-0 left-[50%] w-px bg-slate-900"></div>
                                                <div className="absolute top-0 bottom-0 left-[75%] w-px bg-slate-900"></div>
                                            </div>
                                            
                                            <div className="flex justify-between text-[9px] text-slate-500 mt-1 px-1">
                                                <span>DEPLANE {flight.milestones.deplane}%</span>
                                                <span>CATER {flight.milestones.cater}%</span>
                                                <span>FUEL {flight.milestones.fuel}%</span>
                                                <span>BOARD {flight.milestones.board}%</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="w-full flex gap-6">
                        {/* Evidence Studio View */}
                        <div className="w-1/3 bg-[#1e293b] border border-slate-700 rounded-lg p-6 flex flex-col shadow-lg">
                            <h2 className="text-lg font-bold text-white mb-2">Certification Evidence Manager</h2>
                            <p className="text-xs text-slate-400 mb-6">Automated artifact generation for DO-178C compliance.</p>
                            
                            <div className="space-y-4">
                                <div className="p-3 bg-[#0f172a] rounded border border-slate-800">
                                    <div className="text-xs font-bold text-slate-300 mb-2">Requirements Loaded</div>
                                    <div className="text-sm font-mono text-green-400">999 Records</div>
                                </div>
                                <div className="p-3 bg-[#0f172a] rounded border border-slate-800">
                                    <div className="text-xs font-bold text-slate-300 mb-2">Test Cases</div>
                                    <div className="text-sm font-mono text-green-400">4,215 Unit Tests</div>
                                </div>
                            </div>

                            <button 
                                onClick={runCertificationBuild}
                                disabled={isBuilding}
                                className={`mt-8 w-full py-3 rounded text-sm font-bold uppercase transition-all
                                    ${isBuilding ? 'bg-slate-700 text-slate-500 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg'}`}
                            >
                                {isBuilding ? 'Building Artifacts...' : 'Generate Certification Package'}
                            </button>

                            <div className="mt-auto pt-4 border-t border-slate-700">
                                <div className="text-[10px] font-bold text-slate-500 uppercase mb-2">Audit Log</div>
                                <div className="h-32 bg-black rounded p-2 overflow-y-auto font-mono text-[10px] text-slate-400">
                                    {buildLog.map((log, i) => (
                                        <div key={i} className="mb-1">{`> ${log}`}</div>
                                    ))}
                                    {isBuilding && <div className="animate-pulse">_</div>}
                                </div>
                            </div>
                        </div>

                        {/* Artifact Viewer */}
                        <div className="flex-1 bg-[#1e293b] border border-slate-700 rounded-lg p-6 flex flex-col shadow-lg">
                            <h2 className="text-lg font-bold text-white mb-4">Generated Artifacts</h2>
                            
                            {artifacts.length > 0 ? (
                                <div className="flex-1 grid grid-cols-2 gap-4 overflow-y-auto">
                                    {artifacts.map(art => (
                                        <div key={art.id} className="bg-[#0f172a] border border-slate-800 rounded p-4 flex flex-col">
                                            <div className="flex justify-between items-center mb-2">
                                                <span className="text-xs font-bold text-blue-400">{art.type}</span>
                                                <span className="text-[9px] text-slate-500">{art.timestamp}</span>
                                            </div>
                                            <div className="flex-1 bg-black/50 rounded p-2 overflow-auto font-mono text-[10px] text-green-300 whitespace-pre-wrap">
                                                {art.content}
                                            </div>
                                            <div className="mt-2 text-right">
                                                <span className="text-[9px] text-slate-600">{art.id}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="flex-1 flex flex-col items-center justify-center text-slate-600">
                                    <i className="bi bi-box-seam text-4xl mb-2"></i>
                                    <div className="text-sm">No artifacts generated yet.</div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};

export default ComplianceDisplay;
