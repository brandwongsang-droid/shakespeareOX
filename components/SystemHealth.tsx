import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts';

interface HealthData {
  time: string;
  engineOutput: number;
  shieldIntegrity: number;
}

interface SystemHealthProps {
  data: HealthData[];
}

interface ProcessItem {
  pid: number;
  name: string;
  cpu: number;
  memory: number; // in MB
  status: 'ACTIVE' | 'IDLE' | 'SUSPENDED';
  threads: number;
}

export const SystemHealth: React.FC<SystemHealthProps> = ({ data: externalData }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'processes' | 'diagnostics'>('overview');
  
  // Real-time local metrics history (synced to heartbeat)
  const [metricsHistory, setMetricsHistory] = useState<any[]>([]);
  const [overclockActive, setOverclockActive] = useState<boolean>(false);
  const [alertMessage, setAlertMessage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [processFilter, setProcessFilter] = useState<string>('ALL');
  const [systemLogs, setSystemLogs] = useState<string[]>([
    '[INIT] System health monitoring hub activated.',
    '[SYSTEM] All telemetry channels connected successfully.',
    '[BOOT] Edge NPU core recognized and calibrated.',
  ]);

  // Initial process list state
  const [processes, setProcesses] = useState<ProcessItem[]>([
    { pid: 102, name: 'SHK_KERNEL', cpu: 1.5, memory: 124, status: 'ACTIVE', threads: 12 },
    { pid: 215, name: 'ShakespeareXOS_UI', cpu: 4.2, memory: 340, status: 'ACTIVE', threads: 4 },
    { pid: 382, name: 'RECHARTS_ENGINE', cpu: 8.8, memory: 195, status: 'ACTIVE', threads: 3 },
    { pid: 491, name: 'GEMINI_NPU_LINK', cpu: 14.5, memory: 812, status: 'ACTIVE', threads: 16 },
    { pid: 508, name: 'NAV_AUTOPILOT', cpu: 5.2, memory: 245, status: 'IDLE', threads: 8 },
    { pid: 612, name: 'SWIM_NET_PORT', cpu: 2.1, memory: 112, status: 'ACTIVE', threads: 6 },
    { pid: 742, name: 'COMPLIANCE_MONITOR', cpu: 0.8, memory: 85, status: 'ACTIVE', threads: 2 },
    { pid: 811, name: 'AUDIO_CORE_SYNTH', cpu: 3.1, memory: 156, status: 'IDLE', threads: 4 },
  ]);

  // Generate initial performance history
  useEffect(() => {
    const history = [];
    const now = new Date();
    for (let i = 15; i >= 0; i--) {
      const timeStr = new Date(now.getTime() - i * 1000).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
      history.push({
        time: timeStr,
        cpuTotal: Math.floor(Math.random() * 20) + 15,
        cpuKernel: Math.floor(Math.random() * 5) + 5,
        cpuUser: Math.floor(Math.random() * 15) + 10,
        ramUsed: parseFloat((16.2 + Math.random() * 0.8).toFixed(2)),
        ramTotal: 64,
        diskRead: Math.floor(Math.random() * 45) + 5,
        diskWrite: Math.floor(Math.random() * 20) + 2,
        netIn: Math.floor(Math.random() * 150) + 50,
        netOut: Math.floor(Math.random() * 80) + 20,
        temp: Math.floor(Math.random() * 10) + 48,
      });
    }
    setMetricsHistory(history);
  }, []);

  // Heartbeat loop to push real-time metrics
  useEffect(() => {
    const timer = setInterval(() => {
      // Calculate current aggregate from live processes
      const activeProcs = processes.filter(p => p.status === 'ACTIVE');
      const processCpuSum = activeProcs.reduce((sum, p) => sum + p.cpu, 0);
      const processMemSum = activeProcs.reduce((sum, p) => sum + p.memory, 0) / 1024; // MB to GB

      let baseCpu = processCpuSum + (Math.random() - 0.5) * 6;
      if (overclockActive) baseCpu += 25; // boost CPU during overclock
      const finalCpu = Math.min(99, Math.max(5, parseFloat(baseCpu.toFixed(1))));

      const finalRam = parseFloat(Math.min(63.5, Math.max(8, processMemSum + 12 + (Math.random() - 0.5) * 0.5)).toFixed(2));
      const finalTemp = Math.min(105, Math.max(35, Math.floor(45 + (finalCpu * 0.35) + (Math.random() - 0.5) * 4)));

      const timeStr = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });

      // Update metrics history
      setMetricsHistory(prev => {
        const next = [...prev];
        if (next.length > 25) next.shift();
        next.push({
          time: timeStr,
          cpuTotal: finalCpu,
          cpuKernel: parseFloat((finalCpu * 0.25).toFixed(1)),
          cpuUser: parseFloat((finalCpu * 0.75).toFixed(1)),
          ramUsed: finalRam,
          ramTotal: 64,
          diskRead: Math.max(0, Math.floor((Math.random() * 50) + (finalCpu * 0.5))),
          diskWrite: Math.max(0, Math.floor((Math.random() * 25) + (finalCpu * 0.2))),
          netIn: Math.max(0, Math.floor((Math.random() * 180) + 40)),
          netOut: Math.max(0, Math.floor((Math.random() * 95) + 15)),
          temp: finalTemp,
        });
        return next;
      });

      // Fluctuate CPU/Memory of existing active processes slightly
      setProcesses(prev =>
        prev.map(p => {
          if (p.status !== 'ACTIVE') return p;
          const cpuDelta = (Math.random() - 0.5) * (p.name === 'GEMINI_NPU_LINK' ? 5 : 2);
          const memDelta = (Math.random() - 0.5) * (p.name === 'GEMINI_NPU_LINK' ? 20 : 5);
          return {
            ...p,
            cpu: Math.max(0.1, parseFloat((p.cpu + cpuDelta).toFixed(1))),
            memory: Math.max(10, Math.floor(p.memory + memDelta))
          };
        })
      );
    }, 1000);

    return () => clearInterval(timer);
  }, [processes, overclockActive]);

  // Derived current states
  const currentMetrics = useMemo(() => {
    if (metricsHistory.length === 0) {
      return { cpuTotal: 0, ramUsed: 0, ramTotal: 64, temp: 45, diskRead: 0, diskWrite: 0, netIn: 0, netOut: 0 };
    }
    return metricsHistory[metricsHistory.length - 1];
  }, [metricsHistory]);

  const activeThreadCount = useMemo(() => {
    return processes
      .filter(p => p.status === 'ACTIVE')
      .reduce((sum, p) => sum + p.threads, 0);
  }, [processes]);

  // Add system console log
  const addLog = (msg: string) => {
    const timestamp = new Date().toLocaleTimeString([], { hour12: false });
    setSystemLogs(prev => [`[${timestamp}] ${msg}`, ...prev.slice(0, 40)]);
  };

  // Optimization center actions
  const handleMemoryOptimization = () => {
    // Drop memory usage of heavyweight processes
    setProcesses(prev =>
      prev.map(p => {
        if (p.name === 'GEMINI_NPU_LINK' && p.status === 'ACTIVE') {
          return { ...p, memory: Math.floor(p.memory * 0.55) };
        }
        if (p.name === 'ShakespeareXOS_UI' && p.status === 'ACTIVE') {
          return { ...p, memory: Math.floor(p.memory * 0.75) };
        }
        return p;
      })
    );
    addLog('SYSTEM: Initialized deep garbage collection sweep.');
    addLog('MEMORY: Released inactive page indexes & cleaned visual buffers.');
    addLog('RESOURCE: Recovered ~380MB of allocated cache files.');
    triggerAlert('Memory Pool Optimized!');
  };

  const handleThreadOptimization = () => {
    setProcesses(prev =>
      prev.map(p => {
        if (p.threads > 4) {
          return { ...p, threads: Math.max(2, p.threads - 2) };
        }
        return p;
      })
    );
    addLog('THREADS: Consolidated system thread pools.');
    addLog('KERNEL: Terminated redundant background scheduler loops.');
    triggerAlert('Threads Consolidated.');
  };

  const handleToggleOverclock = () => {
    const newState = !overclockActive;
    setOverclockActive(newState);
    if (newState) {
      addLog('OVERCLOCK: Core clock multiplier set to x48 (4.8 GHz).');
      addLog('VOLTAGE: Elevated core power supply to 1.35V.');
      addLog('WARNING: System temperature threshold raised.');
      triggerAlert('Tactical Overclock Engaged!');
    } else {
      addLog('OVERCLOCK: Returned core clock to baseline 3.2 GHz.');
      addLog('VOLTAGE: Power rails returned to green conservation mode.');
      triggerAlert('Overclock Disengaged.');
    }
  };

  const termProcess = (pid: number, name: string) => {
    setProcesses(prev =>
      prev.map(p => (p.pid === pid ? { ...p, status: 'SUSPENDED', cpu: 0 } : p))
    );
    addLog(`PROCESSOR: Process ${name} (PID: ${pid}) was manually suspended.`);
    triggerAlert(`${name} Suspended`);
  };

  const resumeProcess = (pid: number, name: string) => {
    setProcesses(prev =>
      prev.map(p => {
        if (p.pid === pid) {
          const originalCpu = p.name === 'GEMINI_NPU_LINK' ? 14 : p.name === 'RECHARTS_ENGINE' ? 8 : 3;
          return { ...p, status: 'ACTIVE', cpu: originalCpu };
        }
        return p;
      })
    );
    addLog(`PROCESSOR: Process ${name} (PID: ${pid}) resumed and scheduled.`);
    triggerAlert(`${name} Activated`);
  };

  const handleRestartAll = () => {
    setProcesses(prev => prev.map(p => ({ ...p, status: 'ACTIVE', cpu: Math.max(p.cpu, 2) })));
    addLog('SYSTEM: Restored and hot-swapped all system modules.');
    triggerAlert('All Services Running');
  };

  const triggerAlert = (msg: string) => {
    setAlertMessage(msg);
    setTimeout(() => setAlertMessage(null), 3000);
  };

  // Filtered processes based on search query and status filter
  const filteredProcesses = useMemo(() => {
    return processes.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.pid.toString().includes(searchQuery);
      const matchesFilter = processFilter === 'ALL' || p.status === processFilter;
      return matchesSearch && matchesFilter;
    });
  }, [processes, searchQuery, processFilter]);

  // Color mappings for dials and thresholds
  const getCpuColor = (val: number) => {
    if (val > 80) return 'text-red-500';
    if (val > 60) return 'text-amber-500';
    return 'text-cyan-400';
  };

  const getMetricColor = (val: number, max: number) => {
    const ratio = val / max;
    if (ratio > 0.85) return 'text-red-500';
    if (ratio > 0.65) return 'text-amber-500';
    return 'text-emerald-400';
  };

  return (
    <div className="h-full w-full flex flex-col font-sans bg-slate-950/95 text-slate-100 overflow-hidden relative">
      
      {/* Alert Overlay Banner */}
      {alertMessage && (
        <div className="absolute top-12 left-1/2 -translate-x-1/2 bg-blue-950/90 border border-blue-500/50 text-blue-200 px-6 py-2.5 rounded-full text-xs font-mono tracking-widest uppercase shadow-lg shadow-blue-950/40 z-50 flex items-center gap-2 animate-fade-in-down">
          <i className="bi bi-cpu-fill text-blue-400 animate-spin"></i>
          {alertMessage}
        </div>
      )}

      {/* Header Bar */}
      <div className="h-14 border-b border-white/5 flex items-center justify-between px-6 bg-slate-900/40 select-none shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400 border border-blue-500/20 shadow-inner">
            <i className="bi bi-cpu text-lg"></i>
          </div>
          <div>
            <h1 className="text-sm font-semibold tracking-wider font-mono text-white">SYSTEM TELEMETRY ENGINE</h1>
            <p className="text-[10px] text-slate-500 tracking-[0.1em] font-mono">CORE FLIGHT INSTRUMENTATION & CONTROLS</p>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex gap-1.5 bg-slate-950/60 p-1 rounded-xl border border-white/5 font-mono text-xs">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-1.5 rounded-lg transition-all flex items-center gap-2 ${
              activeTab === 'overview'
                ? 'bg-blue-600/20 border border-blue-500/30 text-blue-300'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
            }`}
          >
            <i className="bi bi-grid-fill"></i>
            OVERVIEW
          </button>
          <button
            onClick={() => setActiveTab('processes')}
            className={`px-4 py-1.5 rounded-lg transition-all flex items-center gap-2 ${
              activeTab === 'processes'
                ? 'bg-blue-600/20 border border-blue-500/30 text-blue-300'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
            }`}
          >
            <i className="bi bi-list-task"></i>
            TASKS ({processes.filter(p => p.status === 'ACTIVE').length})
          </button>
          <button
            onClick={() => setActiveTab('diagnostics')}
            className={`px-4 py-1.5 rounded-lg transition-all flex items-center gap-2 ${
              activeTab === 'diagnostics'
                ? 'bg-blue-600/20 border border-blue-500/30 text-blue-300'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
            }`}
          >
            <i className="bi bi-terminal-fill"></i>
            DIAGNOSTICS
          </button>
        </div>
      </div>

      {/* Main Tab Client Area */}
      <div className="flex-1 overflow-hidden p-5 flex flex-col min-h-0">
        
        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="flex-1 grid grid-cols-12 gap-5 min-h-0 overflow-y-auto pr-1">
            
            {/* Left Bento: Gauges & Controls (5 cols) */}
            <div className="col-span-12 lg:col-span-4 flex flex-col gap-5">
              
              {/* Gauges Grid */}
              <div className="grid grid-cols-2 gap-4">
                
                {/* CPU Mini Card */}
                <div className="bg-slate-900/50 p-4 rounded-2xl border border-white/5 flex flex-col justify-between shadow-lg relative group overflow-hidden">
                  <div className="absolute top-1.5 right-2 text-slate-700 group-hover:text-blue-500/30 transition-colors">
                    <i className="bi bi-cpu text-2xl font-bold"></i>
                  </div>
                  <div className="text-[10px] text-slate-500 tracking-wider font-mono font-bold uppercase">Processor Load</div>
                  <div className="my-2.5 flex items-baseline gap-1">
                    <span className={`text-3xl font-normal font-mono tracking-tight ${getCpuColor(currentMetrics.cpuTotal)}`}>
                      {currentMetrics.cpuTotal}
                    </span>
                    <span className="text-xs text-slate-500 font-mono">%</span>
                  </div>
                  <div className="text-[9px] font-mono text-slate-500 flex justify-between items-center bg-slate-950/50 p-1.5 rounded-lg">
                    <span>STATUS</span>
                    <span className={`font-bold ${currentMetrics.cpuTotal > 80 ? 'text-red-400' : 'text-emerald-400 animate-pulse'}`}>
                      {currentMetrics.cpuTotal > 80 ? 'CRITICAL_LOAD' : 'NOMINAL'}
                    </span>
                  </div>
                </div>

                {/* RAM Mini Card */}
                <div className="bg-slate-900/50 p-4 rounded-2xl border border-white/5 flex flex-col justify-between shadow-lg relative group overflow-hidden">
                  <div className="absolute top-1.5 right-2 text-slate-700 group-hover:text-pink-500/30 transition-colors">
                    <i className="bi bi-memory text-2xl font-bold"></i>
                  </div>
                  <div className="text-[10px] text-slate-500 tracking-wider font-mono font-bold uppercase">Memory Pool</div>
                  <div className="my-2.5 flex items-baseline gap-1">
                    <span className={`text-3xl font-normal font-mono tracking-tight ${getMetricColor(currentMetrics.ramUsed, currentMetrics.ramTotal)}`}>
                      {currentMetrics.ramUsed}
                    </span>
                    <span className="text-xs text-slate-500 font-mono">/ 64 GB</span>
                  </div>
                  <div className="w-full bg-slate-950 rounded-full h-1 my-1 overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-1000 ${
                        (currentMetrics.ramUsed / 64) > 0.8 ? 'bg-red-500' : 'bg-cyan-500'
                      }`}
                      style={{ width: `${(currentMetrics.ramUsed / 64) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Temperature Mini Card */}
                <div className="bg-slate-900/50 p-4 rounded-2xl border border-white/5 flex flex-col justify-between shadow-lg relative group overflow-hidden">
                  <div className="absolute top-1.5 right-2 text-slate-700 group-hover:text-red-500/30 transition-colors">
                    <i className="bi bi-thermometer-half text-2xl font-bold"></i>
                  </div>
                  <div className="text-[10px] text-slate-500 tracking-wider font-mono font-bold uppercase">Core Temperature</div>
                  <div className="my-2.5 flex items-baseline gap-1">
                    <span className={`text-3xl font-normal font-mono tracking-tight ${getMetricColor(currentMetrics.temp, 90)}`}>
                      {currentMetrics.temp}
                    </span>
                    <span className="text-xs text-slate-500 font-mono">°C</span>
                  </div>
                  <div className="text-[9px] font-mono text-slate-500 flex justify-between items-center bg-slate-950/50 p-1.5 rounded-lg">
                    <span>THERMALS</span>
                    <span className={`font-bold ${currentMetrics.temp > 75 ? 'text-orange-400' : 'text-emerald-400'}`}>
                      {currentMetrics.temp > 75 ? 'ELEVATED' : 'STABLE'}
                    </span>
                  </div>
                </div>

                {/* System Threads */}
                <div className="bg-slate-900/50 p-4 rounded-2xl border border-white/5 flex flex-col justify-between shadow-lg relative group overflow-hidden">
                  <div className="absolute top-1.5 right-2 text-slate-700 group-hover:text-yellow-500/30 transition-colors">
                    <i className="bi bi-diagram-2 text-2xl font-bold"></i>
                  </div>
                  <div className="text-[10px] text-slate-500 tracking-wider font-mono font-bold uppercase">Unified Threads</div>
                  <div className="my-2.5 flex items-baseline gap-1">
                    <span className="text-3xl font-normal font-mono tracking-tight text-yellow-400">
                      {activeThreadCount}
                    </span>
                    <span className="text-xs text-slate-500 font-mono">active</span>
                  </div>
                  <div className="text-[9px] font-mono text-slate-500 flex justify-between items-center bg-slate-950/50 p-1.5 rounded-lg">
                    <span>CORES ENROLLED</span>
                    <span className="font-bold text-slate-300">8 / 8 THREADS</span>
                  </div>
                </div>

              </div>

              {/* Optimization Panel */}
              <div className="bg-slate-900/50 p-5 rounded-2xl border border-white/5 flex flex-col gap-3.5 shadow-lg">
                <div className="flex justify-between items-center border-b border-white/5 pb-2">
                  <span className="text-xs font-semibold font-mono text-slate-300 tracking-wider flex items-center gap-2">
                    <i className="bi bi-shield-fill text-blue-400 animate-pulse"></i>
                    OPTIMIZATION CENTER
                  </span>
                  <span className="text-[9px] font-mono bg-cyan-950 text-cyan-400 px-2 py-0.5 rounded border border-cyan-800/30">SECURE V1</span>
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    onClick={handleMemoryOptimization}
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-950 hover:bg-slate-800/60 border border-white/5 hover:border-blue-500/40 text-left font-mono transition-all group"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="p-1.5 bg-cyan-500/10 rounded text-cyan-400 group-hover:scale-110 transition-transform">
                        <i className="bi bi-trash"></i>
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-slate-200">Garbage Collection</div>
                        <div className="text-[9px] text-slate-500">Purge unallocated layout buffers</div>
                      </div>
                    </div>
                    <i className="bi bi-caret-right-fill text-slate-600 group-hover:text-cyan-400 transition-colors text-xs"></i>
                  </button>

                  <button
                    onClick={handleThreadOptimization}
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-950 hover:bg-slate-800/60 border border-white/5 hover:border-yellow-500/40 text-left font-mono transition-all group"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="p-1.5 bg-yellow-500/10 rounded text-yellow-400 group-hover:scale-110 transition-transform">
                        <i className="bi bi-diagram-3"></i>
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-slate-200">Consolidate Threading</div>
                        <div className="text-[9px] text-slate-500">Prune redundant worker locks</div>
                      </div>
                    </div>
                    <i className="bi bi-caret-right-fill text-slate-600 group-hover:text-yellow-400 transition-colors text-xs"></i>
                  </button>

                  <button
                    onClick={handleToggleOverclock}
                    className={`w-full flex items-center justify-between p-3 rounded-xl border font-mono transition-all group ${
                      overclockActive 
                        ? 'bg-red-950/20 border-red-500/40 text-red-100 hover:bg-red-950/40 shadow-[inset_0_0_12px_rgba(239,68,68,0.15)]'
                        : 'bg-slate-950 hover:bg-slate-800/60 border-white/5 hover:border-red-500/40'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className={`p-1.5 rounded transition-transform group-hover:scale-110 ${
                        overclockActive ? 'bg-red-500/20 text-red-400' : 'bg-red-500/10 text-red-500'
                      }`}>
                        <i className={`bi ${overclockActive ? 'bi-lightning-fill animate-bounce' : 'bi-lightning'}`}></i>
                      </div>
                      <div>
                        <div className="text-xs font-semibold">Core Overclock Multiplier</div>
                        <div className="text-[9px] text-slate-500">{overclockActive ? 'Elevated to 4.8 GHz (100% Volts)' : 'Eco mode set to 3.2 GHz'}</div>
                      </div>
                    </div>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded uppercase font-bold tracking-wider ${
                      overclockActive ? 'bg-red-500/20 text-red-300 animate-pulse' : 'bg-slate-900 border border-white/5 text-slate-400'
                    }`}>
                      {overclockActive ? 'ACTIVE' : 'OFF'}
                    </span>
                  </button>
                </div>
              </div>

            </div>

            {/* Right Bento: Real-time Charts Core area (8 cols) */}
            <div className="col-span-12 lg:col-span-8 flex flex-col gap-5 min-h-[400px] lg:min-h-0">
              
              {/* CPU Timeline Monitor */}
              <div className="flex-1 bg-slate-900/50 p-5 rounded-2xl border border-white/5 flex flex-col shadow-lg min-h-[220px]">
                <div className="flex justify-between items-center mb-3">
                  <div>
                    <span className="text-xs font-bold font-mono text-slate-300 tracking-wider">PROCESSOR UTILITY CHRONOLOGY</span>
                    <p className="text-[10px] text-slate-500 font-mono">REAL-TIME MULTI-PLANE RESIDENCY TRACKING</p>
                  </div>
                  <div className="flex items-center gap-3 font-mono text-[10px]">
                    <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-cyan-400 inline-block"></span> Total Load</span>
                    <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-blue-500 inline-block"></span> Kernel Plane</span>
                    <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-indigo-500 inline-block"></span> Space Plane</span>
                  </div>
                </div>

                <div className="flex-1 w-full min-h-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={metricsHistory} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                      <defs>
                        <linearGradient id="gradientCpuTotal" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                      <XAxis dataKey="time" stroke="#475569" fontSize={8} fontFamily="JetBrains Mono" minTickGap={40} />
                      <YAxis stroke="#475569" fontSize={8} fontFamily="JetBrains Mono" domain={[0, 100]} width={30} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#090d16', borderColor: '#1e293b', color: '#e2e8f0', fontSize: '10px', fontFamily: 'JetBrains Mono', borderRadius: '12px' }}
                        itemStyle={{ color: '#e2e8f0' }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="cpuTotal" 
                        name="Aggregate Load"
                        stroke="#22d3ee" 
                        strokeWidth={1.5}
                        fillOpacity={1} 
                        fill="url(#gradientCpuTotal)" 
                      />
                      <Area 
                        type="monotone" 
                        dataKey="cpuKernel" 
                        name="Core Kernel"
                        stroke="#3b82f6" 
                        strokeWidth={1}
                        fill="none" 
                      />
                      <Area 
                        type="monotone" 
                        dataKey="cpuUser" 
                        name="Interface Workspace"
                        stroke="#6366f1" 
                        strokeWidth={1}
                        fill="none" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Memory Timeline Monitor */}
              <div className="flex-1 bg-slate-900/50 p-5 rounded-2xl border border-white/5 flex flex-col shadow-lg min-h-[220px]">
                <div className="flex justify-between items-center mb-3">
                  <div>
                    <span className="text-xs font-bold font-mono text-slate-300 tracking-wider">MEMORY VOLUMETRICS GRAPH</span>
                    <p className="text-[10px] text-slate-500 font-mono">DURABLE REGISTRATION RESIDENCY (GB)</p>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-[10px] font-mono text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-white/5">
                      TOTAL MAX: 64.00 GB
                    </span>
                  </div>
                </div>

                <div className="flex-1 w-full min-h-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={metricsHistory} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                      <defs>
                        <linearGradient id="gradientRam" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#ec4899" stopOpacity={0.25}/>
                          <stop offset="95%" stopColor="#ec4899" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                      <XAxis dataKey="time" stroke="#475569" fontSize={8} fontFamily="JetBrains Mono" minTickGap={40} />
                      <YAxis stroke="#475569" fontSize={8} fontFamily="JetBrains Mono" domain={[0, 64]} width={30} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#090d16', borderColor: '#1e293b', color: '#e2e8f0', fontSize: '10px', fontFamily: 'JetBrains Mono', borderRadius: '12px' }}
                        itemStyle={{ color: '#e2e8f0' }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="ramUsed" 
                        name="Memory Engaged"
                        stroke="#ec4899" 
                        strokeWidth={1.5}
                        fillOpacity={1} 
                        fill="url(#gradientRam)" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* TAB 2: TASKS ENGINE (PROCESSES) */}
        {activeTab === 'processes' && (
          <div className="flex-1 flex flex-col min-h-0 bg-slate-900/30 rounded-2xl border border-white/5 overflow-hidden">
            
            {/* Header Filters */}
            <div className="p-4 border-b border-white/5 flex flex-col md:flex-row gap-3.5 justify-between items-stretch md:items-center bg-slate-950/40 select-none">
              
              <div className="flex items-center gap-3">
                <div className="relative font-mono">
                  <i className="bi bi-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-xs"></i>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search task registry or PID..."
                    className="bg-slate-900 border border-white/5 hover:border-blue-500/20 focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/30 text-xs font-mono font-medium rounded-xl pl-9 pr-4 py-2 w-64 md:w-80 text-white placeholder-slate-500 outline-none transition-all"
                  />
                </div>

                <div className="flex gap-1.5 p-0.5 bg-slate-900 rounded-lg border border-white/5 font-mono text-[10px]">
                  {['ALL', 'ACTIVE', 'IDLE', 'SUSPENDED'].map(f => (
                    <button
                      key={f}
                      onClick={() => setProcessFilter(f)}
                      className={`px-3 py-1 rounded transition-colors ${
                        processFilter === f 
                          ? 'bg-blue-600/30 text-blue-300' 
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <button
                  onClick={handleRestartAll}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/5 font-mono text-xs text-blue-300 hover:text-blue-100 flex items-center gap-2 transition-colors"
                >
                  <i className="bi bi-arrow-counterclockwise text-sm"></i>
                  HOT-REPLACE SERVICES
                </button>
              </div>

            </div>

            {/* Processes Grid List */}
            <div className="flex-1 overflow-y-auto min-h-0">
              <table className="w-full text-left border-collapse font-mono text-xs">
                <thead>
                  <tr className="border-b border-white/5 text-[10px] text-slate-500 font-bold uppercase tracking-wider bg-slate-950/20 select-none">
                    <th className="py-3 px-6 w-20">PID</th>
                    <th className="py-3 px-6">MODULE IDENTIFIER</th>
                    <th className="py-3 px-6 text-center w-28">CPU LOAD</th>
                    <th className="py-3 px-6 text-center w-32">MEMORY FOOTPRINT</th>
                    <th className="py-3 px-6 text-center w-28">THREADS</th>
                    <th className="py-3 px-6 text-center w-28">STATUS</th>
                    <th className="py-3 px-6 text-right w-36">CONTROLS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProcesses.length > 0 ? (
                    filteredProcesses.map(proc => {
                      const isHeavy = proc.cpu > 10;
                      return (
                        <tr 
                          key={proc.pid} 
                          className={`border-b border-white/5 transition-colors group ${
                            proc.status === 'SUSPENDED' 
                              ? 'opacity-40 bg-red-950/[0.02]' 
                              : isHeavy ? 'hover:bg-red-950/[0.08]' : 'hover:bg-white/[0.02]'
                          }`}
                        >
                          <td className="py-3.5 px-6 font-semibold text-slate-400 font-mono text-xs">{proc.pid}</td>
                          <td className="py-3.5 px-6">
                            <div className="flex items-center gap-2">
                              <span className={`w-1.5 h-1.5 rounded-full ${
                                proc.status === 'ACTIVE' 
                                  ? 'bg-blue-400 animate-pulse' 
                                  : proc.status === 'IDLE' ? 'bg-amber-400' : 'bg-red-500'
                              }`} />
                              <span className="font-semibold text-slate-200">{proc.name}</span>
                            </div>
                          </td>
                          <td className="py-3.5 px-6 text-center">
                            <span className={`font-mono text-xs ${
                              proc.status === 'ACTIVE'
                                ? (proc.cpu > 10 ? 'text-red-400 font-bold' : 'text-cyan-400')
                                : 'text-slate-500'
                            }`}>
                              {proc.status === 'ACTIVE' ? `${proc.cpu}%` : '0.0%'}
                            </span>
                          </td>
                          <td className="py-3.5 px-6 text-center text-slate-300 font-mono text-xs">
                            {proc.memory} MB
                          </td>
                          <td className="py-3.5 px-6 text-center text-slate-400 font-mono text-xs">
                            {proc.threads}
                          </td>
                          <td className="py-3.5 px-6 text-center">
                            <span className={`text-[9px] px-2 py-0.5 rounded font-bold font-mono border ${
                              proc.status === 'ACTIVE' 
                                ? 'bg-blue-950 text-blue-300 border-blue-900/40' 
                                : proc.status === 'IDLE'
                                ? 'bg-amber-950 text-amber-300 border-amber-900/40'
                                : 'bg-red-950 text-red-300 border-red-900/40'
                            }`}>
                              {proc.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-6 text-right">
                            {proc.status === 'SUSPENDED' ? (
                              <button
                                onClick={() => resumeProcess(proc.pid, proc.name)}
                                className="px-2.5 py-1 rounded-lg bg-emerald-950 text-emerald-300 border border-emerald-800/30 hover:bg-emerald-900 hover:text-white text-[10px] font-bold transition-all"
                              >
                                <i className="bi bi-play-fill mr-1"></i> RESUME
                              </button>
                            ) : (
                              <button
                                onClick={() => termProcess(proc.pid, proc.name)}
                                className="px-2.5 py-1 rounded-lg bg-red-950/55 text-red-400 border border-red-900/20 hover:bg-red-900 hover:text-white text-[10px] font-bold transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                              >
                                <i className="bi bi-pause-fill mr-1"></i> SUSPEND
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-500 text-xs font-mono select-none">
                        <i className="bi bi-slash-circle text-2xl opacity-40 mb-2 block"></i>
                        NO SERVICES LOCATED SPECIFIED REGISTRY PATHS
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

          </div>
        )}

        {/* TAB 3: DIAGNOSTICS & SYSTEM LOGS */}
        {activeTab === 'diagnostics' && (
          <div className="flex-1 grid grid-cols-12 gap-5 min-h-0 overflow-y-auto pr-1">
            
            {/* Top AreaCharts: Network & Disk Bandwidth (8 cols) */}
            <div className="col-span-12 lg:col-span-8 flex flex-col gap-5">
              
              {/* Network Area Chart */}
              <div className="flex-1 bg-slate-900/50 p-5 rounded-2xl border border-white/5 flex flex-col shadow-lg min-h-[200px]">
                <div className="flex justify-between items-center mb-3 select-none">
                  <div>
                    <span className="text-xs font-bold font-mono text-slate-300 tracking-wider">NETWORK I/O TRAFFIC METERS</span>
                    <p className="text-[10px ] text-slate-500 font-mono">SWIM LINK BUS BANDWIDTH RATE (Kbps)</p>
                  </div>
                  <div className="flex gap-3 text-[10px] font-mono">
                    <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-emerald-400 inline-block"></span> Inbound</span>
                    <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-pink-500 inline-block"></span> Outbound</span>
                  </div>
                </div>

                <div className="flex-1 w-full min-h-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={metricsHistory} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                      <defs>
                        <linearGradient id="gradientNetIn" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.25}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="gradientNetOut" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#ec4899" stopOpacity={0.25}/>
                          <stop offset="95%" stopColor="#ec4899" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                      <XAxis dataKey="time" stroke="#475569" fontSize={8} fontFamily="JetBrains Mono" minTickGap={40} />
                      <YAxis stroke="#475569" fontSize={8} fontFamily="JetBrains Mono" domain={[0, 'auto']} width={30} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#090d16', borderColor: '#1e293b', color: '#e2e8f0', fontSize: '10px', fontFamily: 'JetBrains Mono', borderRadius: '12px' }}
                        itemStyle={{ color: '#e2e8f0' }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="netIn" 
                        name="RX Ingress Rate"
                        stroke="#10b981" 
                        strokeWidth={1.5}
                        fillOpacity={1} 
                        fill="url(#gradientNetIn)" 
                      />
                      <Area 
                        type="monotone" 
                        dataKey="netOut" 
                        name="TX Egress Rate"
                        stroke="#ec4899" 
                        strokeWidth={1}
                        fillOpacity={1} 
                        fill="url(#gradientNetOut)" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Disk I/O Area Chart */}
              <div className="flex-1 bg-slate-900/50 p-5 rounded-2xl border border-white/5 flex flex-col shadow-lg min-h-[200px]">
                <div className="flex justify-between items-center mb-3 select-none">
                  <div>
                    <span className="text-xs font-bold font-mono text-slate-300 tracking-wider">LOCAL MASS STORAGE I/O SPEEDS</span>
                    <p className="text-[10px] text-slate-500 font-mono">DRIVE HEAD READ & WRITE LATENCY SPEED (MB/s)</p>
                  </div>
                  <div className="flex gap-3 text-[10px] font-mono">
                    <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-yellow-400 inline-block"></span> Read I/O</span>
                    <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-blue-500 inline-block"></span> Write I/O</span>
                  </div>
                </div>

                <div className="flex-1 w-full min-h-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={metricsHistory} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                      <defs>
                        <linearGradient id="gradientDiskRead" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.25}/>
                          <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="gradientDiskWrite" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                      <XAxis dataKey="time" stroke="#475569" fontSize={8} fontFamily="JetBrains Mono" minTickGap={40} />
                      <YAxis stroke="#475569" fontSize={8} fontFamily="JetBrains Mono" domain={[0, 'auto']} width={30} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#090d16', borderColor: '#1e293b', color: '#e2e8f0', fontSize: '10px', fontFamily: 'JetBrains Mono', borderRadius: '12px' }}
                        itemStyle={{ color: '#e2e8f0' }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="diskRead" 
                        name="Read Disk I/O"
                        stroke="#f59e0b" 
                        strokeWidth={1.5}
                        fillOpacity={1} 
                        fill="url(#gradientDiskRead)" 
                      />
                      <Area 
                        type="monotone" 
                        dataKey="diskWrite" 
                        name="Write Disk I/O"
                        stroke="#3b82f6" 
                        strokeWidth={1}
                        fillOpacity={1} 
                        fill="url(#gradientDiskWrite)" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>

            {/* Right Bento: Diagnostics Shell console (4 cols) */}
            <div className="col-span-12 lg:col-span-4 flex flex-col min-h-[300px] lg:min-h-0 bg-slate-900/50 p-5 rounded-2xl border border-white/5 shadow-lg">
              <span className="text-xs font-bold font-mono text-slate-300 tracking-wider flex items-center gap-2 mb-2 select-none">
                <i className="bi bi-terminal text-blue-400"></i>
                REAL-TIME TELEMETRY STREAM
              </span>

              {/* Console Logs area */}
              <div className="flex-1 bg-slate-950 p-3 rounded-xl border border-white/5 font-mono text-[10px] text-slate-400 overflow-y-auto leading-relaxed flex flex-col-reverse justify-end gap-1.5 scrollbar-thin">
                {systemLogs.map((log, lIdx) => {
                  let logColor = 'text-slate-400';
                  if (log.includes('WARNING')) logColor = 'text-red-400 font-semibold';
                  if (log.includes('OVERCLOCK')) logColor = 'text-red-300 font-bold';
                  if (log.includes('MEMORY') || log.includes('GC')) logColor = 'text-cyan-300';
                  if (log.includes('INIT')) logColor = 'text-indigo-400';
                  if (log.includes('THREADS')) logColor = 'text-yellow-300';

                  return (
                    <div key={lIdx} className={`border-l border-slate-800 pl-2 leading-relaxed break-all ${logColor}`}>
                      {log}
                    </div>
                  );
                })}
              </div>

              {/* Manual Console Injection Input */}
              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => addLog(`PING: Interconnect channel average ping latency ${Math.floor(Math.random() * 22) + 4}ms`)}
                  className="flex-1 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-[10px] font-mono font-bold text-slate-400 hover:text-slate-200 border border-white/5 transition-colors uppercase"
                >
                  <i className="bi bi-send mr-1.5"></i> Pin-Test BUS
                </button>
                <button
                  onClick={() => {
                    setSystemLogs([]);
                    addLog('CONSOLE: Shell backlog cleared.');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-red-950/20 text-[10px] font-mono font-bold text-slate-500 hover:text-red-400 border border-white/5 transition-colors"
                >
                  CLEAR
                </button>
              </div>

            </div>

          </div>
        )}

      </div>
    </div>
  );
};

export default SystemHealth;
