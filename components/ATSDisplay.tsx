import React, { useState, useEffect } from 'react';

const ATSDisplay: React.FC = () => {
  const [sectors, setSectors] = useState([
    { id: 'SEC-01', load: 45, status: 'NORMAL' },
    { id: 'SEC-02', load: 82, status: 'HEAVY' },
    { id: 'SEC-03', load: 12, status: 'LIGHT' },
  ]);

  const [alerts, setAlerts] = useState([
    { id: 1, type: 'CONFLICT', msg: 'UAL223 / DAL992 - 20nm separation' },
    { id: 2, type: 'WEATHER', msg: 'Severe turbulence FL330 Sector 2' }
  ]);

  return (
    <div className="h-full w-full bg-[#0b0c10] text-cyan-400 font-mono flex flex-col overflow-hidden">
      {/* Top Bar */}
      <div className="h-14 border-b border-cyan-900/50 bg-[#111217] flex items-center justify-between px-6">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded bg-cyan-900/30 flex items-center justify-center border border-cyan-500/30">
            <i className="bi bi-broadcast text-cyan-400"></i>
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-widest text-white">ATS CONTROL</h1>
            <div className="text-[10px] text-cyan-600 uppercase">Air Traffic Services // NAS Regulator</div>
          </div>
        </div>
        <div className="flex items-center gap-6 text-xs">
           <div className="flex flex-col items-end">
             <span className="text-slate-500">SYSTEM TIME</span>
             <span className="text-white font-bold">{new Date().toLocaleTimeString()}</span>
           </div>
           <div className="flex flex-col items-end">
             <span className="text-slate-500">ACTIVE FLIGHTS</span>
             <span className="text-green-400 font-bold">4,211</span>
           </div>
        </div>
      </div>

      <div className="flex-1 flex">
        {/* Left: Sector Status */}
        <div className="w-64 bg-[#0f1015] border-r border-cyan-900/30 flex flex-col">
           <div className="p-4 border-b border-cyan-900/30">
             <h3 className="text-xs font-bold text-slate-500 uppercase mb-3">Sector Load</h3>
             <div className="space-y-4">
               {sectors.map(s => (
                 <div key={s.id} className="space-y-1">
                   <div className="flex justify-between text-xs">
                     <span className="text-white">{s.id}</span>
                     <span className={s.status === 'HEAVY' ? 'text-red-400' : 'text-cyan-400'}>{s.load}%</span>
                   </div>
                   <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                     <div className={`h-full ${s.status === 'HEAVY' ? 'bg-red-500' : 'bg-cyan-500'}`} style={{ width: `${s.load}%` }}></div>
                   </div>
                 </div>
               ))}
             </div>
           </div>
           
           <div className="p-4 flex-1">
             <h3 className="text-xs font-bold text-slate-500 uppercase mb-3">Alerts</h3>
             <div className="space-y-2">
               {alerts.map(a => (
                 <div key={a.id} className={`p-2 rounded border text-[10px] ${a.type === 'CONFLICT' ? 'bg-red-900/10 border-red-900/50 text-red-300' : 'bg-yellow-900/10 border-yellow-900/50 text-yellow-300'}`}>
                   <div className="font-bold mb-1">[{a.type}]</div>
                   <div>{a.msg}</div>
                 </div>
               ))}
             </div>
           </div>
        </div>

        {/* Center: Scope */}
        <div className="flex-1 relative bg-black overflow-hidden group">
           {/* Radar Grid */}
           <div className="absolute inset-0 opacity-20" style={{ 
             backgroundImage: 'radial-gradient(circle, #06b6d4 1px, transparent 1px)', 
             backgroundSize: '40px 40px' 
           }}></div>
           
           {/* Sweep */}
           <div className="absolute inset-0 bg-[conic-gradient(from_0deg,transparent_0deg,transparent_270deg,rgba(6,182,212,0.1)_360deg)] animate-[spin_4s_linear_infinite]"></div>

           {/* Central Hub */}
           <div className="absolute top-1/2 left-1/2 w-4 h-4 bg-cyan-500/20 rounded-full border border-cyan-500 -translate-x-1/2 -translate-y-1/2"></div>
           
           {/* Random Planes */}
           {[1,2,3,4,5,6].map(i => (
             <div key={i} className="absolute flex flex-col items-center" style={{ 
               top: `${20 + Math.random() * 60}%`, 
               left: `${20 + Math.random() * 60}%` 
             }}>
               <div className="w-2 h-2 bg-white rounded-full shadow-[0_0_10px_white]"></div>
               <div className="text-[9px] text-cyan-300 mt-1 font-mono bg-black/50 px-1">
                 UAL{100+i}<br/>
                 FL3{i}0
               </div>
               <div className="h-8 w-px bg-white/20 -mt-6 -z-10 transform rotate-45 origin-bottom"></div>
             </div>
           ))}
        </div>

        {/* Right: Tools */}
        <div className="w-64 bg-[#0f1015] border-l border-cyan-900/30 flex flex-col p-4">
           <h3 className="text-xs font-bold text-slate-500 uppercase mb-4">Controller Tools</h3>
           <div className="grid grid-cols-2 gap-3 mb-6">
             <button className="p-3 bg-cyan-900/20 border border-cyan-500/30 hover:bg-cyan-900/40 rounded flex flex-col items-center gap-2 transition-all">
               <i className="bi bi-mic-fill text-xl text-cyan-400"></i>
               <span className="text-[10px] text-cyan-200">PTT ALL</span>
             </button>
             <button className="p-3 bg-cyan-900/20 border border-cyan-500/30 hover:bg-cyan-900/40 rounded flex flex-col items-center gap-2 transition-all">
               <i className="bi bi-slash-circle text-xl text-red-400"></i>
               <span className="text-[10px] text-red-200">CLOSE AIR</span>
             </button>
             <button className="p-3 bg-cyan-900/20 border border-cyan-500/30 hover:bg-cyan-900/40 rounded flex flex-col items-center gap-2 transition-all">
               <i className="bi bi-wind text-xl text-yellow-400"></i>
               <span className="text-[10px] text-yellow-200">WX REROUTE</span>
             </button>
             <button className="p-3 bg-cyan-900/20 border border-cyan-500/30 hover:bg-cyan-900/40 rounded flex flex-col items-center gap-2 transition-all">
               <i className="bi bi-arrow-repeat text-xl text-green-400"></i>
               <span className="text-[10px] text-green-200">HANDOFF</span>
             </button>
           </div>

           <div className="flex-1 bg-black/30 rounded border border-cyan-900/30 p-2">
             <div className="text-[10px] text-slate-500 mb-2">AI PREDICTIONS</div>
             <div className="text-xs text-cyan-300 font-mono">
               &gt; Sector 2 Saturation in 15m<br/>
               &gt; Suggest holding SWA99 at waypoint VOR_A<br/>
               &gt; Flow rate optimal for Runway 04L
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default ATSDisplay;