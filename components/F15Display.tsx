import React, { useState, useEffect, useMemo } from 'react';
import { useBlackBox } from '../contexts/BlackBoxContext';
import MercutioBadge from './MercutioBadge';
import BlackBoxBadge from './BlackBoxBadge';
import AIReasoningBus from './AIReasoningBus';
import { FlyByWireCore, FlightData } from '../services/fbwCore';

enum MissionLayer {
  SUMMARY = 'AIRFRAME_SUMMARY',
  COGNITION = 'SHAKESPEARE_AOS',
  COMMAND = 'C2_ARBITRATOR',
  CONTROL = 'FAFBW_KERNEL',
  ACTUATION = 'QUAD_FBW_L7',
  SURFACES = 'PROPULSION_SURFACES'
}

const F15Display: React.FC = () => {
  const { addBlock } = useBlackBox();
  const fbwCore = useMemo(() => new FlyByWireCore(), []);

  const [activeLayer, setActiveLayer] = useState<MissionLayer>(MissionLayer.SUMMARY);
  const [isArmed, setIsArmed] = useState(false);
  const [radarSweep, setRadarSweep] = useState(0);
  const [reasoning, setReasoning] = useState<string>("Initializing AOS... Correlating multi-spectral data streams.");

  const [telemetry, setTelemetry] = useState<FlightData>({
    pitch_stick: 0, roll_stick: 0, yaw_stick: 0,
    ias_kt: 450, pitch_rate_dps: 0, roll_rate_dps: 0, yaw_rate_dps: 0,
    nz_g: 1.0, alpha_deg: 2.5, beta_deg: 0.1,
    pitch_att_deg: 2, roll_att_deg: 0, gear_down: false
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setRadarSweep(s => (s + 2) % 360);
      setTelemetry(prev => ({
        ...prev,
        ias_kt: prev.ias_kt + (Math.random() - 0.5) * 2,
        nz_g: 1.0 + (Math.random() - 0.5) * 0.05,
      }));

      if (Math.random() > 0.97) {
        const thoughts = [
          "AOS: Detected infrared spike in Sector 4. Correlating with LEO tracks.",
          "C2: Proposing formation change to 'Finger-Four' for optimal sensor overlap.",
          "FAFBW: Buffeting detected. Active damping engaged on horizontal stabs.",
          "SUMMARY: All hydraulic reservoirs at 98% nominal. Filter life sufficient."
        ];
        setReasoning(thoughts[Math.floor(Math.random() * thoughts.length)]);
      }
    }, 50);
    return () => clearInterval(interval);
  }, []);

  const toggleArm = () => {
    setIsArmed(!isArmed);
    addBlock('F15', `MASTER_ARM_${!isArmed ? 'ENGAGED' : 'SAFE'}`);
  };

  return (
    <div className="h-full w-full bg-[#020406] text-slate-300 font-warfighter flex flex-col relative overflow-hidden select-none">
      <div className="absolute inset-0 pointer-events-none opacity-10 z-[60] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(59,130,246,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,3px_100%]"></div>

      {/* Header */}
      <div className="h-20 bg-slate-950/80 backdrop-blur-3xl border-b border-white/5 flex items-center justify-between px-8 z-[70] shrink-0">
        <div className="flex items-center gap-6">
          <div className="flex flex-col">
            <h1 className="text-2xl font-black tracking-[0.4em] text-white uppercase italic leading-none">
              Eagle <span className="text-blue-500">F-15C</span>
            </h1>
            <div className="text-[8px] text-slate-500 font-mono tracking-[0.5em] mt-2 uppercase opacity-50">Command State: {activeLayer}</div>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <BlackBoxBadge appId="F15" />
          <button onClick={toggleArm} className={`px-6 py-2 rounded-sm border font-black text-[10px] tracking-[0.3em] uppercase transition-all duration-500 ${isArmed ? 'bg-red-600 border-red-400 text-white shadow-[0_0_30px_rgba(220,38,38,0.5)] animate-pulse' : 'bg-slate-900 border-slate-700 text-slate-500 hover:text-white'}`}>
            Master_Arm: {isArmed ? 'ARMED' : 'SAFE'}
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden p-6 gap-6 relative z-50">
        
        {/* Navigation Sidebar */}
        <div className="w-80 flex flex-col gap-6 shrink-0">
          <div className="flex-1 bg-slate-900/40 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-6 flex flex-col shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-400/20 to-transparent"></div>
            <h3 className="text-[10px] font-black text-slate-500 uppercase mb-8 tracking-[0.4em]">Tactical_Layers</h3>
            
            <div className="space-y-3 flex-1 overflow-y-auto custom-scrollbar pr-2">
              {Object.values(MissionLayer).map((layer) => (
                <button 
                  key={layer}
                  onClick={() => setActiveLayer(layer)}
                  className={`w-full p-4 rounded-2xl border text-left transition-all duration-300 ${activeLayer === layer ? 'bg-blue-600/20 border-blue-500 text-white shadow-lg' : 'bg-black/20 border-white/5 text-slate-500 hover:border-white/10'}`}
                >
                  <div className="text-[10px] font-black uppercase tracking-widest">{layer.replace('_', ' ')}</div>
                  <div className="text-[7px] font-mono opacity-50 mt-1 uppercase">Process Node: L{Object.values(MissionLayer).indexOf(layer) + 1}</div>
                </button>
              ))}
            </div>

            <div className="mt-6">
              <MercutioBadge />
            </div>
          </div>
        </div>

        {/* Tactical Hub */}
        <div className="flex-1 flex flex-col gap-6">
          <div className="flex-1 bg-slate-950/80 rounded-[4rem] border border-white/10 relative overflow-hidden shadow-[inset_0_0_150px_rgba(0,0,0,1)] flex flex-col items-center justify-center">
            
            {activeLayer === MissionLayer.SUMMARY ? (
              <div className="text-center animate-in fade-in zoom-in duration-1000">
                <i className="bi bi-airplane text-[120px] text-white/5 mb-4 block"></i>
                <div className="flex gap-12">
                   <div className="text-center">
                      <div className="text-6xl font-black italic text-white tracking-tighter">{Math.round(telemetry.ias_kt)}</div>
                      <div className="text-xs font-black text-blue-500 uppercase tracking-widest mt-2">Knots_IAS</div>
                   </div>
                   <div className="text-center">
                      <div className="text-6xl font-black italic text-white tracking-tighter">{(telemetry.ias_kt * 10).toFixed(0)}</div>
                      <div className="text-xs font-black text-blue-500 uppercase tracking-widest mt-2">Feet_ALT</div>
                   </div>
                </div>
              </div>
            ) : (
              <div className="relative w-[500px] h-[500px] border border-white/5 rounded-full flex items-center justify-center">
                <div className="absolute inset-0 origin-center" style={{ transform: `rotate(${radarSweep}deg)` }}>
                  <div className="w-1/2 h-full bg-gradient-to-r from-blue-500/10 to-transparent blur-xl"></div>
                </div>
                <div className="w-4 h-4 bg-blue-500 rounded-full shadow-[0_0_20px_cyan]"></div>
              </div>
            )}

            {/* Reasoning Bus (Floating at bottom) */}
            <div className="absolute bottom-12 left-1/2 -translate-x-1/2 w-[600px]">
              <AIReasoningBus reasoning={reasoning} source="F15_AOS_L7" color="cyan" />
            </div>
          </div>

          {/* Redundancy Bus */}
          <div className="h-48 flex gap-6 shrink-0">
             <div className="flex-1 bg-slate-900/40 border border-white/10 rounded-[2.5rem] p-6 grid grid-cols-4 gap-4">
                {['FCC_1', 'FCC_2', 'FCC_3', 'FCC_4'].map(ch => (
                  <div key={ch} className="bg-black/60 rounded-2xl border border-white/5 p-4 flex flex-col items-center justify-center gap-1 group hover:border-blue-500/30 transition-all">
                    <span className="text-[8px] font-black text-slate-600 tracking-widest uppercase">{ch}</span>
                    <span className="text-xl font-mono font-bold text-white tracking-tighter">SYNC_OK</span>
                    <div className="w-full h-1 bg-slate-800 rounded-full mt-2">
                       <div className="h-full bg-blue-500 shadow-[0_0_10px_cyan]" style={{ width: '99%' }}></div>
                    </div>
                  </div>
                ))}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default F15Display;