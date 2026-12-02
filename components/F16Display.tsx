import React, { useState, useEffect, useMemo } from 'react';
import MercutioBadge from './MercutioBadge';
import BlackBoxBadge from './BlackBoxBadge';
import AIReasoningBus from './AIReasoningBus';
import { useBlackBox } from '../contexts/BlackBoxContext';
import { processViperIntent } from '../services/geminiService';

enum ViperView {
  OVERVIEW = 'OVERVIEW',
  FLIGHT = 'FLIGHT_LAW',
  READINESS = 'READINESS_CHECK',
  OPERATIONS = 'MISSION_OPS',
  SENSING = 'SENSING_AWARENESS',
  PAYLOAD = 'PAYLOAD_EFFECTS',
  COMMS = 'COMMUNICATIONS',
  DIAGNOSTICS = 'DIAGNOSTICS'
}

interface SubsystemStatus {
  id: string;
  label: string;
  status: 'OK' | 'WARN' | 'FAIL' | 'PENDING';
  icon: string;
}

const F16Display: React.FC = () => {
  const { addBlock } = useBlackBox();
  const [activeView, setActiveView] = useState<ViperView>(ViperView.OVERVIEW);
  const [isListening, setIsListening] = useState(false);
  const [reasoning, setReasoning] = useState("ViperOS Initialized. System state: Standby. Awaiting pilot authentication.");
  const [opsMode, setOpsMode] = useState<'OPS' | 'MAINT'>('OPS');

  const [subsystems, setSubsystems] = useState<SubsystemStatus[]>([
    { id: 'FLT', label: 'Flight Controls', icon: 'bi-joystick', status: 'PENDING' },
    { id: 'HYD', label: 'Hydraulics', icon: 'bi-droplet-fill', status: 'PENDING' },
    { id: 'PWR', label: 'Electrical Power', icon: 'bi-lightning-charge-fill', status: 'PENDING' },
    { id: 'FUEL', label: 'Fuel System', icon: 'bi-fuel-pump-fill', status: 'PENDING' },
    { id: 'AVIO', label: 'Avionics', icon: 'bi-cpu-fill', status: 'PENDING' },
    { id: 'COMM', label: 'Comms/Datalink', icon: 'bi-broadcast-pin', status: 'PENDING' },
    { id: 'NAV', label: 'Navigation', icon: 'bi-compass', status: 'PENDING' },
    { id: 'WEAP', label: 'Stores/Safing', icon: 'bi-shield-lock-fill', status: 'PENDING' },
  ]);

  const readyPercentage = useMemo(() => {
    const okCount = subsystems.filter(s => s.status === 'OK').length;
    return Math.round((okCount / subsystems.length) * 100);
  }, [subsystems]);

  const handleVoiceCmd = async () => {
    setIsListening(true);
    setTimeout(async () => {
      setIsListening(false);
      const mockCmd = "Run full system check";
      const resp = await processViperIntent(mockCmd);
      setReasoning(resp);
      // Auto-trigger pre-flight if commanded
      runFullCheck();
    }, 1500);
  };

  const runFullCheck = () => {
    setReasoning("ViperOS: Initiating automated BIT (Built-In Test) sequence...");
    subsystems.forEach((sub, idx) => {
      setTimeout(() => {
        setSubsystems(prev => prev.map(s => s.id === sub.id ? { ...s, status: 'OK' } : s));
        if (idx === subsystems.length - 1) {
          addBlock('F16', 'FULL_PREFLIGHT_VERIFIED');
          setReasoning("ViperOS: All systems NOMINAL. Flight envelope released.");
        }
      }, (idx + 1) * 400);
    });
  };

  return (
    <div className="h-full w-full bg-slate-50 text-slate-900 font-sans flex overflow-hidden select-none relative">
      
      {/* TIGHT LEFT NAVIGATION (Tesla Style) */}
      <div className="w-20 bg-[#0a0a0a] border-r border-white/5 flex flex-col items-center py-10 gap-8 z-50 shrink-0 shadow-2xl">
        <div className="mb-4 cursor-pointer hover:scale-110 transition-transform" onClick={() => setActiveView(ViperView.OVERVIEW)}>
          <div className="w-12 h-12 rounded-2xl bg-cyan-500 flex items-center justify-center shadow-lg">
            <i className="bi bi-airplane-fill text-black text-2xl rotate-[-45deg]"></i>
          </div>
        </div>

        {[
          { id: ViperView.OVERVIEW, icon: 'bi-house-fill', label: 'Home' },
          { id: ViperView.FLIGHT, icon: 'bi-airplane-fill', label: 'Flight' },
          { id: ViperView.READINESS, icon: 'bi-clipboard-check-fill', label: 'Readiness' },
          { id: ViperView.OPERATIONS, icon: 'bi-crosshair', label: 'Ops' },
          { id: ViperView.SENSING, icon: 'bi-eye-fill', label: 'Sensing' },
          { id: ViperView.COMMS, icon: 'bi-broadcast-pin', label: 'Comms' },
          { id: ViperView.DIAGNOSTICS, icon: 'bi-wrench-adjustable', label: 'Maint' },
        ].map((btn) => (
          <button
            key={btn.id}
            onClick={() => setActiveView(btn.id)}
            className={`flex flex-col items-center gap-1 group transition-all duration-300 ${activeView === btn.id ? 'opacity-100' : 'opacity-20 hover:opacity-50'}`}
          >
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl transition-all ${activeView === btn.id ? 'bg-white/10 text-cyan-400' : 'text-white'}`}>
              <i className={`bi ${btn.icon}`}></i>
            </div>
            <span className="text-[7px] font-black uppercase tracking-widest text-white">{btn.label}</span>
          </button>
        ))}

        <div className="mt-auto space-y-6">
          <button 
            onClick={handleVoiceCmd}
            className={`w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all ${isListening ? 'bg-red-500 border-red-400 shadow-xl animate-pulse' : 'bg-black border-white/10 hover:border-cyan-500'}`}
          >
            <i className={`bi ${isListening ? 'bi-mic-fill' : 'bi-mic'} text-xl text-white`}></i>
          </button>
          <MercutioBadge compact />
        </div>
      </div>

      {/* MAIN CANVAS */}
      <div className="flex-1 flex flex-col relative overflow-hidden bg-white">
        
        {/* VIEW RENDERER: HOME SCREEN (Tesla Configurator Style) */}
        {activeView === ViperView.OVERVIEW && (
          <div className="h-full flex animate-in fade-in duration-1000">
            {/* Hero Section */}
            <div className="flex-1 flex flex-col items-center justify-center p-20 relative bg-slate-50/50">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[500px] opacity-[0.02] pointer-events-none">
                <i className="bi bi-airplane-fill text-[600px] text-slate-900 rotate-[45deg]"></i>
              </div>

              {/* F-16 Hero Asset */}
              <div className="relative z-10 w-full flex justify-center">
                <img 
                  src="https://images.unsplash.com/photo-1517031121101-4434ba265e31?q=80&w=2070&auto=format&fit=crop" 
                  className="w-[85%] h-auto object-contain drop-shadow-[0_40px_70px_rgba(0,0,0,0.12)] filter saturate-[0.8] contrast-[1.05]"
                  alt="F-16 Viper High-Key"
                />
                <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 w-[70%] h-12 bg-black/5 blur-3xl rounded-full"></div>
              </div>

              {/* Nav Chevrons */}
              <button className="absolute left-8 top-1/2 -translate-y-1/2 w-16 h-16 flex items-center justify-center text-slate-300 hover:text-slate-900 transition-all">
                <i className="bi bi-chevron-left text-4xl"></i>
              </button>
              <button className="absolute right-8 top-1/2 -translate-y-1/2 w-16 h-16 flex items-center justify-center text-slate-300 hover:text-slate-900 transition-all">
                <i className="bi bi-chevron-right text-4xl"></i>
              </button>

              {/* Dot Pagination */}
              <div className="absolute bottom-16 flex gap-4">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className={`w-2.5 h-2.5 rounded-full transition-all ${i === 1 ? 'bg-slate-900 scale-125' : 'bg-slate-200'}`}></div>
                ))}
              </div>
            </div>

            {/* Right Status Panel */}
            <div className="w-[480px] bg-white border-l border-slate-100 flex flex-col p-12 z-20 overflow-y-auto custom-scrollbar shadow-[-20px_0_40px_rgba(0,0,0,0.02)]">
              <div className="mb-12">
                <h2 className="text-5xl font-black tracking-tighter text-slate-900 mb-4 uppercase">F-16 Viper</h2>
                <div className="grid grid-cols-3 gap-8 mt-10">
                  <div className="text-center">
                    <div className="text-3xl font-black text-slate-900 tracking-tight">{readyPercentage}%</div>
                    <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">Readiness</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-black text-slate-900 tracking-tight">1.2k</div>
                    <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">Range (NM)</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-black text-red-500 tracking-tight">0</div>
                    <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">Alerts</div>
                  </div>
                </div>
              </div>

              {/* Segmented Control */}
              <div className="bg-slate-100 p-1.5 rounded-2xl flex mb-12 shadow-inner">
                <button 
                  onClick={() => setOpsMode('OPS')}
                  className={`flex-1 py-4 text-[11px] font-black uppercase tracking-[0.2em] rounded-xl transition-all ${opsMode === 'OPS' ? 'bg-white shadow-lg text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  Operations
                </button>
                <button 
                  onClick={() => setOpsMode('MAINT')}
                  className={`flex-1 py-4 text-[11px] font-black uppercase tracking-[0.2em] rounded-xl transition-all ${opsMode === 'MAINT' ? 'bg-white shadow-lg text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  Maintenance
                </button>
              </div>

              {/* System Integrity List */}
              <div className="space-y-6 mb-12">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-6 border-b border-slate-100 pb-2">Integrated Subsystems</h3>
                {subsystems.map(item => (
                  <div key={item.id} className="flex items-center justify-between group cursor-pointer" onClick={() => setActiveView(ViperView.READINESS)}>
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-cyan-50 group-hover:text-cyan-600 group-hover:border-cyan-200 transition-all">
                        <i className={`bi ${item.icon} text-lg`}></i>
                      </div>
                      <span className="text-sm font-bold text-slate-700 group-hover:text-slate-900">{item.label}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-[10px] font-black uppercase tracking-widest ${item.status === 'OK' ? 'text-emerald-500' : 'text-slate-300'}`}>
                        {item.status}
                      </span>
                      <i className="bi bi-chevron-right text-slate-200 text-xs"></i>
                    </div>
                  </div>
                ))}
              </div>

              {/* Action Bar */}
              <div className="mt-auto pt-8 border-t border-slate-100">
                <div className="text-[10px] text-slate-400 font-mono mb-6 text-center tracking-widest opacity-60">BUILD: VIPER_v7.2 // AF-88-0421</div>
                <div className="flex flex-col gap-4">
                  <button 
                    onClick={() => setActiveView(ViperView.FLIGHT)}
                    className="w-full py-6 bg-slate-900 hover:bg-black text-white font-black uppercase tracking-[0.4em] rounded-[1.5rem] transition-all shadow-xl shadow-slate-200 active:scale-95"
                  >
                    Enter Ops
                  </button>
                  <button 
                    onClick={runFullCheck}
                    className="w-full py-6 bg-slate-100 hover:bg-slate-200 text-slate-900 font-black uppercase tracking-[0.4em] rounded-[1.5rem] transition-all active:scale-95"
                  >
                    Run Pre-flight
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* REASONING BUS (Overlay at bottom) */}
        <div className="absolute bottom-10 left-10 right-10 z-[60] pointer-events-none">
          <div className="max-w-3xl mx-auto pointer-events-auto">
            <AIReasoningBus reasoning={reasoning} source="VIPER_AOS_L7" color={activeView === ViperView.READINESS && readyPercentage < 100 ? 'amber' : 'cyan'} />
          </div>
        </div>

        {/* Global UI Overlays (Top) */}
        <div className="absolute top-8 left-8 right-8 flex justify-between items-start pointer-events-none z-50">
           <div className="flex items-center gap-4 pointer-events-auto">
              <BlackBoxBadge appId="F16" />
           </div>
           <div className="pointer-events-auto">
              <span className="text-[10px] font-black bg-slate-900 text-white px-4 py-2 rounded-full shadow-2xl tracking-[0.3em] uppercase">ViperOS Live</span>
           </div>
        </div>

      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0, 0, 0, 0.05); border-radius: 10px; }
        .custom-scrollbar:hover::-webkit-scrollbar-thumb { background: rgba(0, 0, 0, 0.1); }
      `}</style>
    </div>
  );
};

export default F16Display;