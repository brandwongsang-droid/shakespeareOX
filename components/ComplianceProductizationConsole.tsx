import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Lock, 
  Unlock, 
  FileCheck, 
  Terminal, 
  Activity, 
  RefreshCw, 
  Zap, 
  Check, 
  AlertTriangle,
  Globe,
  Database,
  Search,
  BookOpen,
  Eye,
  Key,
  Flame,
  Shield,
  Fingerprint
} from 'lucide-react';

type ComplianceTab = 
  | 'certification_boundary_manager'
  | 'cyber_segmentation_manager'
  | 'regulator_access_gateway'
  | 'immutable_state_logger';

interface LedgerBlock {
  index: number;
  timestamp: string;
  txHash: string;
  eventType: string;
  payloadHash: string;
  verified: boolean;
}

export const ComplianceProductizationConsole: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ComplianceTab>('certification_boundary_manager');
  
  // Certification state
  const [isolationActive, setIsolationActive] = useState(true);
  const [dalChecks, setDalChecks] = useState([
    { id: 'dal-a-cov', name: 'MC/DC Coverage Check (100.0%)', scope: 'DAL A', passed: true },
    { id: 'dal-b-par', name: 'Memory Partition Stack Guards', scope: 'DAL B', passed: true },
    { id: 'dal-a-iso', name: 'Fiber Path Dual Ring Separation', scope: 'DAL A', passed: true },
    { id: 'dal-c-spi', name: 'Fiber Bus SPI Threadsafe Spinlocks', scope: 'DAL C', passed: true },
    { id: 'dal-d-thr', name: 'Telemetry Rate Limiter Watchdog', scope: 'DAL D', passed: false },
  ]);

  // Cyber segmentation state
  const [firewallBlocked, setFirewallBlocked] = useState(true);
  const [portFails, setPortFails] = useState(0);
  const [lastPortScan, setLastPortScan] = useState('No unusual traffic detected.');
  const [activePorts, setActivePorts] = useState([
    { id: 'port-arinc-429', name: 'ARINC-429 Control Ring', status: 'PROTECTED', encryption: 'AES-256-GCM' },
    { id: 'port-telem-3000', name: 'Vite API Port 3000 Ingress', status: 'MONITORED', encryption: 'TLSv1.3_ONLY' },
    { id: 'port-mems-raw', name: 'NPU Core Inter-process Bus', status: 'ENCRYPTED', encryption: 'RSA-4096-ECC' },
    { id: 'port-ext-wifi', name: 'External Flight-line WiFi Link', status: 'BLOCKED', encryption: 'INACTIVE' },
  ]);

  // Regulator gateway state
  const [inspectorName, setInspectorName] = useState('Gov Inspector Collins #102');
  const [regulatoryBody, setRegulatoryBody] = useState<'FAA' | 'EASA' | 'CASAL'>('FAA');
  const [reportHash, setReportHash] = useState('');
  const [isAssembling, setIsAssembling] = useState(false);

  // Immutable state logger state
  const [ledgerLogs, setLedgerLogs] = useState<LedgerBlock[]>([]);
  const [ledgerSearch, setLedgerSearch] = useState('');

  // Initializing ledger blocks
  useEffect(() => {
    const blocks: LedgerBlock[] = [];
    const eventTypes = [
      'FLIGHT_PLANE_LAW_TRANSITION',
      'BIOMETRIC_PILOT_GRIP_VALIDATED',
      'NPU_THERMOCOUPLE_ENVELOPE_LOCK',
      'COMMAND_INTENT_CLEARANCE_PASSED',
      'ROUTING_WAYPOINT_CERT_SIGNED',
    ];
    for (let i = 0; i < 6; i++) {
      blocks.push({
        index: 4892 + i,
        timestamp: new Date(Date.now() - (6 - i) * 600000).toISOString().replace('T', ' ').substring(0, 19),
        txHash: `0x${Array.from({length: 16}, () => Math.floor(Math.random()*16).toString(16)).join('')}`,
        eventType: eventTypes[i % eventTypes.length],
        payloadHash: `SHA-256:${Array.from({length: 32}, () => Math.floor(Math.random()*16).toString(16)).join('')}`,
        verified: true
      });
    }
    setLedgerLogs(blocks);
  }, []);

  // Live addition of ledger logs
  useEffect(() => {
    const interval = setInterval(() => {
      setLedgerLogs(prev => {
        const nextIdx = prev.length > 0 ? prev[prev.length - 1].index + 1 : 1000;
        const newEvent = [
          'AUTONOMIC_STABILIZER_LAW_ENGAGED',
          'EXTERNAL_DECOUPLING_LOCKOUT_RELEASED',
          'CRYPTOGRAPHIC_KEY_ROTATION_SUCCESS',
          'IMMEDIATE_SAFE_STATE_REQUEST_TRIGGER',
        ];
        const newBlock: LedgerBlock = {
          index: nextIdx,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
          txHash: `0x${Array.from({length: 16}, () => Math.floor(Math.random()*16).toString(16)).join('')}`,
          eventType: newEvent[Math.floor(Math.random() * newEvent.length)],
          payloadHash: `SHA-256:${Array.from({length: 32}, () => Math.floor(Math.random()*16).toString(16)).join('')}`,
          verified: true
        };
        return [...prev, newBlock];
      });

      // Fluctuate port scan fail indicators if firewall active vs inactive
      if (!firewallBlocked) {
        setPortFails(p => p + 1);
        setLastPortScan('WARNING: Unencrypted probe detected targeting Vite Ingress Port 3000!');
      } else {
        if (Math.random() > 0.8) {
          setLastPortScan('Heartbeat packets verified. Data segment strict partition maintained.');
        }
      }

    }, 3000);
    return () => clearInterval(interval);
  }, [firewallBlocked]);

  // Run Assembly Report
  const handleAssembleEvidence = (e: React.FormEvent) => {
    e.preventDefault();
    setIsAssembling(true);
    setTimeout(() => {
      const generatedToken = `REG-COMP-FAA-[${regulatoryBody}]-TOKEN-${Array.from({length: 24}, () => Math.floor(Math.random()*16).toString(16)).join('').toUpperCase()}`;
      setReportHash(generatedToken);
      setIsAssembling(false);
    }, 1200);
  };

  const toggleCheck = (id: string) => {
    setDalChecks(prev => prev.map(c => {
      if (c.id === id) {
        return { ...c, passed: !c.passed };
      }
      return c;
    }));
  };

  const filteredLedgers = ledgerLogs.filter(b => 
    b.eventType.toLowerCase().includes(ledgerSearch.toLowerCase()) || 
    b.txHash.toLowerCase().includes(ledgerSearch.toLowerCase())
  );

  return (
    <div className="flex h-full bg-slate-950 text-slate-300 font-sans">
      
      {/* Sidebar for 4 Modules */}
      <div className="w-80 bg-slate-900 border-r border-white/5 flex flex-col shrink-0 select-none">
        <div className="p-4 border-b border-white/5 bg-slate-950/25">
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <h2 className="text-xs font-black uppercase text-white tracking-[0.15em] font-mono">
              Compliance / Product
            </h2>
          </div>
          <p className="text-[9.5px] text-slate-500 font-mono">
            4 Sealed DO-178C Verification Engines
          </p>
        </div>

        {/* List of Modules */}
        <div className="flex-1 overflow-y-auto p-2.5 space-y-1">
          {[
            { id: 'certification_boundary_manager', name: 'Certification Boundary', icon: Lock, desc: 'DAL segregation & partition stack guards' },
            { id: 'cyber_segmentation_manager', name: 'Cyber Segmentation', icon: Shield, desc: 'Virtual air gap & network firewalls' },
            { id: 'regulator_access_gateway', name: 'Regulator Access Port', icon: BookOpen, desc: 'DO-178C inspector audit summaries' },
            { id: 'immutable_state_logger', name: 'Immutable State Logger', icon: Database, desc: 'WORM secure block state logbook' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as ComplianceTab)}
              className={`w-full text-left p-2.5 rounded-xl border flex gap-3 transition-all ${
                activeTab === tab.id
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-white shadow-sm shadow-emerald-950/50'
                  : 'bg-transparent border-transparent hover:bg-slate-800/40 text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className={`p-1.5 rounded-lg border shrink-0 ${activeTab === tab.id ? 'bg-emerald-950/50 border-emerald-500/30 text-emerald-400' : 'bg-slate-950 border-white/5 text-slate-500'}`}>
                <tab.icon className="w-3.5 h-3.5" />
              </div>
              <div className="truncate">
                <span className="text-[10.5px] font-bold font-mono tracking-wide block truncate">{tab.name}</span>
                <span className="text-[9.5px] text-slate-500 font-mono truncate block leading-tight">{tab.desc}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Pane */}
      <div className="flex-1 flex flex-col h-full bg-slate-950/30 overflow-hidden">
        
        {/* Header Ribbon */}
        <div className="flex justify-between items-center px-6 py-4 bg-slate-900/40 border-b border-white/5 select-none shrink-0">
          <div>
            <h1 className="text-sm font-extrabold uppercase text-white font-mono tracking-wider">
              {activeTab.replace(/_/g, ' ')}
            </h1>
            <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider mt-0.5">
              COMPLIANCE AUDIT BOUNDARY // DO-178C LEVEL A DESIGNATIONS
            </p>
          </div>
          <div className="flex items-center gap-2 text-[10px] bg-slate-900 border border-white/5 px-3 py-1 rounded">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
            <span className="font-mono text-emerald-400 uppercase text-[9px] font-bold">STATE: COMPLIANT</span>
          </div>
        </div>

        {/* View Layouts */}
        <div className="flex-1 overflow-y-auto p-6 min-h-0">
          
          {/* TAB 1: Certification Boundary Manager */}
          {activeTab === 'certification_boundary_manager' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column: Air Gap Activation */}
              <div className="lg:col-span-5 bg-slate-900 border border-white/5 p-5 rounded-xl space-y-4">
                <div className="flex justify-between items-center select-none">
                  <span className="text-[10px] font-mono font-black uppercase text-emerald-400 tracking-wider">
                    Partition Isolation Status
                  </span>
                  <span className="text-[9px] bg-slate-950 text-slate-500 font-mono px-2 py-0.5 rounded border border-white/5">
                    BOUNDS ENFORCED
                  </span>
                </div>

                <div className="flex flex-col items-center justify-center p-6 bg-slate-950/40 rounded-xl border border-white/5 text-center space-y-3">
                  <div className={`p-4 rounded-full border ${isolationActive ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-400 shadow-sm shadow-emerald-500/10' : 'bg-rose-950/30 border-rose-500/30 text-rose-400'}`}>
                    {isolationActive ? <Lock className="w-8 h-8" /> : <Unlock className="w-8 h-8" />}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase font-mono">
                      {isolationActive ? 'Isolated DAL A Stack Lock' : 'Shared Stack Overpass'}
                    </h3>
                    <p className="text-[11px] text-slate-500 leading-normal max-w-sm font-mono mt-1">
                      Separates non-deterministic flight controls from critical actuators limits commands.
                    </p>
                  </div>
                  <button
                    onClick={() => setIsolationActive(!isolationActive)}
                    className={`px-4 py-2 font-mono text-xs font-black rounded select-none cursor-pointer transition-all ${
                      isolationActive 
                        ? 'bg-rose-600 hover:bg-rose-500 text-white' 
                        : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    }`}
                  >
                    {isolationActive ? 'DEPRESS SEPARATION LOCK' : 'ENGAGE DETERMINISTIC AIR GAP'}
                  </button>
                </div>
              </div>

              {/* Right Column: Assertion matrix verification checklist */}
              <div className="lg:col-span-7 bg-slate-900 border border-white/5 rounded-xl overflow-hidden flex flex-col justify-between">
                <div className="px-4 py-3 bg-slate-950/40 border-b border-white/5 text-[10px] text-slate-400 font-mono font-black uppercase tracking-wider">
                  Code Assertions DO-178C Objectives Check
                </div>
                <div className="divide-y divide-white/5">
                  {dalChecks.map(check => (
                    <div key={check.id} className="p-3 px-4 flex justify-between items-center font-mono">
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold text-slate-200">{check.name}</div>
                        <span className="text-[9px] text-slate-500 uppercase tracking-widest font-black block leading-tight">Objective Category: {check.scope}</span>
                      </div>
                      <button
                        onClick={() => toggleCheck(check.id)}
                        className={`px-3 py-1 text-[9.5px] font-black rounded font-mono border cursor-pointer ${
                          check.passed 
                            ? 'bg-emerald-950/40 border-emerald-500/20 text-emerald-400' 
                            : 'bg-rose-950/40 border-rose-500/20 text-rose-400 animate-pulse'
                        }`}
                      >
                        {check.passed ? 'VERIFIED' : 'FAILED'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: Cyber Segmentation Manager */}
          {activeTab === 'cyber_segmentation_manager' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column: Virtual Air Gap */}
              <div className="lg:col-span-5 bg-slate-900 border border-white/5 p-5 rounded-xl flex flex-col justify-between">
                <div className="space-y-4">
                  <span className="text-[10px] font-mono font-black uppercase text-emerald-400 tracking-wider block">
                    Dynamic Firewall Control
                  </span>

                  <div className="p-4 bg-slate-950 rounded-xl space-y-3.5 border border-white/5">
                    <div className="flex justify-between items-center text-xs font-mono">
                      <span className="text-slate-400">Arinc-429 Segmentation</span>
                      <span className={`font-black uppercase ${firewallBlocked ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {firewallBlocked ? 'FIREWALL ACTIVE' : 'OPEN PASSAGE'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs font-mono">
                      <span className="text-slate-400">Intrusion Leak Alerts</span>
                      <span className="text-rose-400 font-bold">{portFails} Alerts</span>
                    </div>

                    <div className="pt-2">
                      <button
                        onClick={() => {
                          setFirewallBlocked(!firewallBlocked);
                          if (firewallBlocked) {
                            setPortFails(0);
                            setLastPortScan('Strict Sandbox Isolation deployed.');
                          }
                        }}
                        className={`w-full py-2 font-mono text-xs font-black rounded transition-all cursor-pointer ${
                          firewallBlocked 
                            ? 'bg-rose-600 hover:bg-rose-500 text-white' 
                            : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                        }`}
                      >
                        {firewallBlocked ? 'DISABLE SEGMENTATION FIREWALL' : 'RESTORE FIREWALL BARRIER'}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-950 font-mono text-[10px] text-slate-400 p-3 rounded-lg border border-white/5 leading-relaxed mt-4">
                  <span className="text-cyan-400 block mb-1 font-semibold">&gt; PACKET MONITOR STREAM:</span>
                  {lastPortScan}
                </div>
              </div>

              {/* Right Column: Active ports table */}
              <div className="lg:col-span-7 bg-slate-900 border border-white/5 rounded-xl overflow-hidden">
                <div className="px-4 py-3 bg-slate-950/40 border-b border-white/5 text-[10px] text-slate-400 font-mono font-black uppercase tracking-wider">
                  Network ARINC Port Routing Ledger
                </div>
                <div className="divide-y divide-white/5 font-mono text-xs">
                  {activePorts.map((p, idx) => (
                    <div key={p.id} className="p-3.5 px-4 flex justify-between items-center hover:bg-slate-800/10 transition-colors">
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-slate-500">LINE #{idx + 1}</span>
                        <div className="text-xs font-black text-slate-200">{p.name}</div>
                      </div>
                      <div className="flex items-center gap-4 text-xs font-bold">
                        <span className="text-slate-500">{p.encryption}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black ${
                          p.status === 'PROTECTED' || p.status === 'ENCRYPTED' ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/20' :
                          p.status === 'MONITORED' ? 'bg-indigo-950 text-indigo-300 border border-indigo-500/20' :
                          'bg-rose-950 text-rose-400 border border-rose-500/20'
                        }`}>
                          {p.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: Regulator Access Gateway */}
          {activeTab === 'regulator_access_gateway' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                
                {/* Configuration form */}
                <div className="lg:col-span-5 bg-slate-900 border border-white/5 p-5 rounded-xl space-y-4">
                  <span className="text-[10px] font-mono font-black uppercase text-emerald-400 tracking-wider block">
                    Verify DO-178C Regulator Port
                  </span>

                  <form onSubmit={handleAssembleEvidence} className="space-y-4 font-mono">
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 mb-1 uppercase">Inspector Credentials Name</label>
                      <input 
                        type="text"
                        value={inspectorName}
                        onChange={(e) => setInspectorName(e.target.value)}
                        className="w-full bg-slate-950 text-xs text-white p-2.5 border border-white/10 rounded focus:outline-none focus:border-emerald-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 mb-1 uppercase">Target Agency Jurisdictions</label>
                      <div className="flex gap-2">
                        {(['FAA', 'EASA', 'CASAL'] as const).map(agency => (
                          <button
                            key={agency}
                            type="button"
                            onClick={() => setRegulatoryBody(agency)}
                            className={`flex-1 py-1.5 text-xs rounded border transition-all ${
                              regulatoryBody === agency 
                                ? 'bg-emerald-600 border-emerald-500 text-white font-extrabold' 
                                : 'bg-slate-950 border-white/5 text-slate-500'
                            }`}
                          >
                            {agency}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isAssembling}
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs rounded flex justify-center items-center gap-2 cursor-pointer"
                    >
                      {isAssembling ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <FileCheck className="w-3.5 h-3.5" />}
                      {isAssembling ? 'ASSEMBLING OBJECTIVES EVIDENCE...' : 'COMPILE INSPECTOR EVIDENCE PACK'}
                    </button>
                  </form>
                </div>

                {/* Secure report output */}
                <div className="lg:col-span-7 bg-slate-900 border border-white/5 p-5 rounded-xl flex flex-col justify-between">
                  <span className="text-[10px] font-mono font-black uppercase text-slate-400 block tracking-wider">
                    FAA Official Accomplishment Pack
                  </span>

                  {reportHash ? (
                    <div className="space-y-4 pt-4">
                      
                      <div className="bg-emerald-950/20 border border-emerald-500/20 rounded-xl p-4 space-y-2 select-text font-mono text-xs text-emerald-400">
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-extrabold uppercase text-[10px]">VERDICT: SATISFIED STAGE-3 COMPLETE</span>
                          <span className="text-[9px] bg-emerald-500/10 border border-emerald-500/30 px-1.5 py-0.2 rounded">FAA SEAL</span>
                        </div>
                        <p className="text-[10.5px] leading-relaxed text-slate-300">
                          Authority validation token successfully produced matching inspector context <span className="text-emerald-400 font-bold">{inspectorName}</span>. Satisfies MC/DC coverage goals and structural isolation partition requirements.
                        </p>
                      </div>

                      <pre className="p-3 bg-slate-950 rounded border border-white/10 text-[10px] font-mono text-cyan-400 break-all select-all leading-normal">
                        {reportHash}
                      </pre>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-600 border border-dashed border-white/5 rounded-lg bg-slate-950/25 p-8 select-none">
                      <FileCheck className="w-8 h-8 opacity-30 mb-2" />
                      <span className="text-xs font-bold">Awaiting evidence run compiles...</span>
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}

          {/* TAB 4: Immutable State Logger */}
          {activeTab === 'immutable_state_logger' && (
            <div className="space-y-5">
              
              {/* Search log filtering */}
              <div className="flex justify-between items-center select-none font-mono shrink-0">
                <div className="relative max-w-sm w-full">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search immutable state hashes..."
                    value={ledgerSearch}
                    onChange={(e) => setLedgerSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-1.5 bg-slate-900 border border-white/5 rounded text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/40"
                  />
                </div>
                <div className="text-[10px] text-slate-500">
                  WORM LEDGER // CRYPTO_CHAIN
                </div>
              </div>

              {/* Transactions grid list */}
              <div className="bg-slate-900 border border-white/5 rounded-xl overflow-hidden divide-y divide-white/5">
                {filteredLedgers.map((block) => (
                  <div key={block.index} className="p-3.5 px-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 hover:bg-slate-800/10 transition-all font-mono text-xs">
                    
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="bg-emerald-950 text-emerald-400 text-[9.5px] font-bold px-1.5 py-0.2 rounded border border-emerald-500/20">
                          BLOCK #{block.index}
                        </span>
                        <span className="text-slate-500 text-[10px]">{block.timestamp}</span>
                      </div>
                      <div className="text-slate-200 font-extrabold tracking-tight">{block.eventType}</div>
                      <div className="text-slate-400 text-[10px] break-all max-w-md select-all leading-normal">{block.payloadHash}</div>
                    </div>

                    <div className="flex items-center gap-4 mt-1 md:mt-0">
                      <span className="text-slate-500 text-[10px] truncate select-all">{block.txHash}</span>
                      <span className="flex items-center gap-1 text-[9px] bg-slate-950/50 border border-white/5 text-emerald-400 font-bold px-2 py-0.5 rounded shadow">
                        <Check className="w-3 h-3 text-emerald-400" />
                        CHAIN_CHECKED
                      </span>
                    </div>

                  </div>
                ))}
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default ComplianceProductizationConsole;
