import React from 'react';

interface AIReasoningBusProps {
  reasoning: string;
  source?: string;
  color?: 'cyan' | 'red' | 'emerald' | 'amber';
}

const AIReasoningBus: React.FC<AIReasoningBusProps> = ({ 
  reasoning, 
  source = "AOS_CORE_L7", 
  color = "cyan" 
}) => {
  const colors = {
    cyan: 'bg-cyan-500 border-cyan-500/50 text-cyan-100/70 shadow-cyan-500/20',
    red: 'bg-red-500 border-red-500/50 text-red-100/70 shadow-red-500/20',
    emerald: 'bg-emerald-500 border-emerald-500/50 text-emerald-100/70 shadow-emerald-500/20',
    amber: 'bg-amber-500 border-amber-500/50 text-amber-100/70 shadow-amber-500/20',
  };

  return (
    <div className="w-full bg-slate-950/90 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden group hover:border-white/20 transition-all duration-500">
      <div className={`absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-${color}-500/50 to-transparent`}></div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-2.5 h-2.5 rounded-full ${colors[color].split(' ')[0]} animate-pulse shadow-[0_0_10px_rgba(0,0,0,0.5)]`}></div>
          <span className="text-[10px] font-black tracking-[0.5em] uppercase text-slate-500">Reasoning_Bus</span>
        </div>
        <span className="text-[8px] font-mono text-slate-700 tracking-widest">{source}</span>
      </div>
      <div className="bg-black/60 rounded-2xl p-5 min-h-[70px] border border-white/5 font-mono text-xs italic leading-relaxed shadow-inner flex items-center px-8 transition-colors group-hover:bg-black/80">
        <span className={colors[color].split(' ')[2]}>"{reasoning}"</span>
      </div>
    </div>
  );
};

export default AIReasoningBus;