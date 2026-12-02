import React, { useState, useEffect, useMemo } from 'react';
import { FlyByWireCore, FlightData } from '../services/fbwCore';
import MercutioBadge from './MercutioBadge';
import BlackBoxBadge from './BlackBoxBadge';
import AIReasoningBus from './AIReasoningBus';
import { useBlackBox } from '../contexts/BlackBoxContext';

enum QView {
  OVERVIEW = 'OVERVIEW',
  FLIGHT = 'NEURAL_FLIGHT',
  READINESS = 'SYSTEM_GATE',
  AWARENESS = 'SENSING_FUSION',
  STORES = 'PAYLOAD_MGR',
  MAINT = 'HEALTH_CORE'
}

interface QSystem {
  id: string;
  label: string;
  status: 'NOMINAL' | 'DEGRADED' | 'CHECK';
}

const Q117Display: React.FC = () => {
  const { addBlock } = useBlackBox();
  const [activeView, setActiveView] = useState<QView>(QView.OVERVIEW);
  const [reasoning, setReasoning] = useState("Eagle Neural Core: Synchronizing pilot intention... Datalink secure.");
  const [isArmed, setIsArmed] = useState(false);

  const [systems] = useState<QSystem[]>([
    { id: 'PEG', label: 'Pegasus Core', status: 'NOMINAL' },
    { id: 'FLT', label: 'Law Arbitration', status: 'NOMINAL' },
    { id: 'SEN', label: 'Sensor Mesh', status: 'NOMINAL' },
    { id: 'POW', label: 'Energy Bus', status: 'NOMINAL' },
    { id: 'COM', label: 'Secure Link', status: 'NOMINAL' },
  ]);

  return (
    <div className="h-full w-full bg-slate-50 text-slate-900 font-sans flex overflow-hidden select-none relative">
      
      {/* LEFT NAVIGATION RAIL */}
      <div className="w-20 bg-slate-950 border-r border-white/5 flex flex-col items-center py-12 gap-8 z-50 shrink-0 shadow-2xl">
        <div className="mb-6 cursor-pointer" onClick={() => setActiveView(QView.OVERVIEW)}>
          <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center shadow-lg transform rotate-[-45deg] hover:scale-110 transition-transform">
            <i className="bi bi-airplane-fill text-black text-2xl"></i>
          </div>
        </div>

        {[
          { id: QView.OVERVIEW, icon: 'bi-house-fill', label: 'Home' },
          { id: QView.FLIGHT, icon: 'bi-cpu-fill', label: 'Neural' },
          { id: QView.READINESS, icon: 'bi-shield-check', label: 'Gate' },
          { id: QView.AWARENESS, icon: 'bi-radar', label: 'Fusion' },
          { id: QView.STORES, icon: 'bi-crosshair', label: 'Payload' },
          { id: QView.MAINT, icon: 'bi-activity', label: 'Health' },
        ].map((btn) => (
          <button
            key={btn.id}
            onClick={() => setActiveView(btn.id)}
            className={`flex flex-col items-center gap-1 group transition-all duration-300 ${activeView === btn.id ? 'opacity-100' : 'opacity-20 hover:opacity-50'}`}
          >
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl transition-all ${activeView === btn.id ? 'bg-cyan-500/20 text-cyan-400' : 'text-white'}`}>
              <i className={`bi ${btn.icon}`}></i>
            </div>
            <span className="text-[7px] font-black uppercase tracking-widest text-white">{btn.label}</span>
          </button>
        ))}

        <div className="mt-auto space-y-6">
           <BlackBoxBadge appId="Q117" />
           <MercutioBadge compact />
        </div>
      </div>

      {/* MAIN VIEW */}
      <div className="flex-1 flex bg-white relative overflow-hidden">
        
        {activeView === QView.OVERVIEW && (
          <div className="h-full flex-1 flex animate-in fade-in duration-1000">
            {/* Hero Render */}
            <div className="flex-1 flex flex-col items-center justify-center p-20 relative bg-slate-50/30">
               <img 
                 src="https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=2070&auto=format&fit=crop" 
                 className="w-[85%] h-auto object-contain drop-shadow-[0_40px_80px_rgba(0,0,0,0.15)] filter grayscale brightness-[1.05] contrast-[1.1]"
                 alt="Q-117 Eagle Hero"
               />
               <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 w-[70%] h-12 bg-black/5 blur-3xl rounded-full"></div>
               
               <div className="absolute bottom-20 flex gap-4">
                  {[1, 2, 3].map(i => <div key={i} className={`w-2.5 h-2.5 rounded-full ${i === 1 ? 'bg-slate-900 scale-125' : 'bg-slate-200'}`}></div>)}
               </div>
            </div>

            {/* Right Spec Block */}
            <div className="w-[450px] bg-white border-l border-slate-100 flex flex-col p-12 shadow-2xl z-20">
               <div className="mb-10">
                 <h2 className="text-5xl font-black tracking-tighter text-slate-900 leading-none">Q-117 <span className="text-cyan-600 italic">Eagle</span></h2>
                 <div className="grid grid-cols-2 gap-8 mt-12">
                   <div>
                     <div className="text-3xl font-black text-slate-900">4,200</div>
                     <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Estimated Range</div>
                   </div>
                   <div>
                     <div className="text-3xl font-black text-slate-900">MACH 2.5</div>
                     <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Cruise Limit</div>
                   </div>
                 </div>
               </div>

               <div className="bg-slate-100 p-1.5 rounded-2xl flex mb-10">
                 <button className="flex-1 py-4 bg-white shadow-md text-slate-900 rounded-xl text-[10px] font-black uppercase tracking-widest">Active</button>
                 <button className="flex-1 py-4 text-slate-500 rounded-xl text-[10px] font-black uppercase tracking-widest">Config</button>
               </div>

               <div className="space-y-6 flex-1 overflow-y-auto custom-scrollbar">
                 <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-4">Neural Gate Checks</h3>
                 {systems.map(s => (
                   <div key={s.id} className="flex justify-between items-center border-b border-slate-50 pb-4 last:border-0 group cursor-pointer">
                     <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 group-hover:text-cyan-500 group-hover:bg-cyan-50 transition-all">
                           <i className="bi bi-cpu text-lg"></i>
                        </div>
                        <span className="text-sm font-bold text-slate-700">{s.label}</span>
                     </div>
                     <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">{s.status}</span>
                   </div>
                 ))}
               </div>

               <div className="mt-12 pt-8 border-t border-slate-100">
                 <div className="text-[9px] text-slate-400 font-mono text-center mb-6 tracking-[0.2em]">PLATFORM_v9.2_EAGLE // SN_0991</div>
                 <div className="flex flex-col gap-4">
                   <button className="w-full py-6 bg-slate-900 hover:bg-black text-white font-black uppercase tracking-[0.4em] rounded-[1.5rem] shadow-xl active:scale-95 transition-all">Command Auth</button>
                   <button className="w-full py-6 bg-slate-50 hover:bg-slate-100 text-slate-900 font-black uppercase tracking-[0.4em] rounded-[1.5rem] active:scale-95 transition-all">Diagnostic BIT</button>
                 </div>
               </div>
            </div>
          </div>
        )}

        {/* Fixed HUD Logic overlay at bottom */}
        <div className="absolute bottom-10 left-10 right-10 z-50 pointer-events-none">
          <div className="max-w-3xl mx-auto pointer-events-auto">
            <AIReasoningBus reasoning={reasoning} source="EAGLE_NEURAL_v4.2" color="cyan" />
          </div>
        </div>

      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0, 0, 0, 0.05); border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default Q117Display;