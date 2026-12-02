import React, { useState, useEffect } from 'react';
import { useCrypto } from '../contexts/CryptoContext';

const SecurityMonitor: React.FC = () => {
  const { crypto } = useCrypto();
  const [logs, setLogs] = useState<string[]>([]);
  const [threatLevel, setThreatLevel] = useState<'Low' | 'Medium' | 'High'>('Low');
  
  // seL4 Guard State
  const [verificationHz, setVerificationHz] = useState(1000);
  const [capTable, setCapTable] = useState<boolean[]>(new Array(16).fill(true));
  
  // Predictive Modeling State
  const [poisoningProb, setPoisoningProb] = useState(0.01);
  const [recommendedAction, setRecommendedAction] = useState<string | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      // --- seL4 Logic ---
      setVerificationHz(995 + Math.floor(Math.random() * 10)); // Jitter around 1kHz
      setCapTable(prev => prev.map(() => Math.random() > 0.02)); // Mostly valid caps

      // --- Predictive Modeling Logic ---
      let newProb = poisoningProb;
      if (Math.random() > 0.92) {
          newProb = 0.6 + Math.random() * 0.35; 
      } else {
          newProb = Math.max(0.01, newProb * 0.85);
      }
      setPoisoningProb(newProb);

      // Determine State & Logs
      let newLog = "";
      if (newProb > 0.75) {
          setThreatLevel('High');
          setRecommendedAction("EVO SHIELD ISOLATE + GROK RED-TEAM");
          newLog = `[CRIT] Adversary Head: Poisoning Prob ${(newProb * 100).toFixed(1)}%`;
      } else if (newProb > 0.4) {
          setThreatLevel('Medium');
          setRecommendedAction("INCREASE SAMPLING RATE");
          newLog = `[WARN] Tensor Gradient Anomaly Detected`;
      } else {
          setThreatLevel('Low');
          setRecommendedAction(null);
          if (Math.random() > 0.7) {
              newLog = `[INFO] seL4 Guard: Proof Verified (${verificationHz}Hz)`;
          }
      }

      if (newLog) {
          setLogs(prev => [`${new Date().toLocaleTimeString()} - ${newLog}`, ...prev.slice(0, 15)]);
      }

    }, 800);

    return () => clearInterval(interval);
  }, [poisoningProb]);

  return (
    <div className="flex flex-col h-full border-2 border-[#d4af37]/30 bg-[#06080c] backdrop-blur-md rounded-lg relative overflow-hidden font-sans">
      <div className="absolute top-0 left-0 bg-[#d4af37]/10 px-4 py-2 rounded-br-2xl border-r border-b border-[#d4af37]/30 z-10 flex items-center gap-3">
        <i className="bi bi-shield-lock-fill text-[#d4af37] animate-pulse"></i>
        <h3 className="text-xs font-black tracking-[0.3em] text-[#d4af37] uppercase">Fortress Defense Matrix</h3>
      </div>

      <div className="flex-1 p-6 flex flex-col gap-6 pt-16 overflow-y-auto custom-scrollbar">
        
        {/* Top Section: Zero-Key Attestation Hub */}
        <div className={`p-4 rounded-2xl border transition-all duration-500 ${crypto.vaultState === 'ENTROPY_COLLAPSE' ? 'bg-red-950/20 border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.2)]' : 'bg-slate-900/40 border-white/5 shadow-2xl'}`}>
             <div className="flex justify-between items-center mb-4">
                 <div>
                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Hardware Attestation Layer</h4>
                    <div className="text-sm font-bold text-white uppercase">{crypto.vaultState}</div>
                 </div>
                 <i className={`bi ${crypto.vaultState === 'DECRYPTED' ? 'bi-lock-fill text-emerald-500' : 'bi-shield-slash-fill text-red-500'} text-2xl`}></i>
             </div>
             
             <div className="grid grid-cols-2 gap-4">
                 <div className="bg-black/40 p-3 rounded-xl border border-white/5">
                    <div className="text-[8px] text-slate-600 uppercase font-black mb-1">Silicon Signature</div>
                    <div className="text-[10px] font-mono text-[#d4af37] truncate">{crypto.fingerprint}</div>
                 </div>
                 <div className="bg-black/40 p-3 rounded-xl border border-white/5">
                    <div className="text-[8px] text-slate-600 uppercase font-black mb-1">Encryption Mode</div>
                    <div className="text-[10px] font-mono text-blue-400">XTS-AES-512-PQ</div>
                 </div>
             </div>
        </div>

        {/* Middle Section: seL4 Guard */}
        <div className="bg-slate-900/50 border border-blue-500/20 rounded-2xl p-4 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-1.5 bg-blue-900/20 text-[8px] text-blue-400 font-black border-l border-b border-blue-500/20 uppercase tracking-widest">
                 seL4 Microkernel
             </div>
             
             <div className="flex items-center gap-6">
                 <div className="flex flex-col items-center">
                     <div className="text-[9px] text-slate-500 uppercase font-black tracking-tighter">Formal Proofs</div>
                     <div className="text-2xl font-mono text-blue-400 font-bold">{verificationHz} <span className="text-xs text-slate-500 font-normal">Hz</span></div>
                 </div>
                 
                 <div className="flex-1">
                     <div className="text-[9px] text-slate-500 uppercase font-black tracking-tighter mb-2">Resource Isolation Table</div>
                     <div className="flex gap-1 h-8">
                         {capTable.map((valid, i) => (
                             <div key={i} className={`flex-1 rounded-sm transition-all duration-300 ${valid ? 'bg-blue-500/30 border border-blue-400/20 shadow-[inset_0_0_10px_rgba(59,130,246,0.2)]' : 'bg-red-500/80 border border-red-400 animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.5)]'}`}></div>
                         ))}
                     </div>
                 </div>
             </div>
        </div>

        {/* Predictive Adversary Detection */}
        <div className={`bg-slate-900/50 border rounded-2xl p-5 transition-colors duration-500 ${poisoningProb > 0.75 ? 'border-red-500/50 bg-red-950/10 shadow-[0_0_30px_rgba(239,68,68,0.1)]' : 'border-white/5'}`}>
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                        <i className="bi bi-cpu text-purple-400"></i>
                        Tensor Integrity Inference
                    </h4>
                    <div className="text-[8px] text-slate-600 font-mono mt-1">2MB INT8 • VECTOR SHIELD v4.0</div>
                </div>
                {recommendedAction && (
                    <div className="px-3 py-1 bg-red-600 text-white font-black text-[9px] animate-pulse rounded-lg shadow-lg">
                        {recommendedAction}
                    </div>
                )}
            </div>

            <div className="space-y-3">
                <div className="flex justify-between text-[10px] font-mono font-black uppercase tracking-widest">
                    <span className="text-slate-500">Tamper Probability</span>
                    <span className={poisoningProb > 0.75 ? 'text-red-400 animate-pulse' : 'text-emerald-500'}>
                        {(poisoningProb * 100).toFixed(2)}%
                    </span>
                </div>
                <div className="h-2 bg-slate-800/80 rounded-full overflow-hidden relative border border-white/5 shadow-inner">
                    <div 
                        className={`absolute top-0 bottom-0 left-0 transition-all duration-500 ${poisoningProb > 0.75 ? 'bg-red-500 shadow-[0_0_15px_#ef4444]' : poisoningProb > 0.4 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                        style={{ width: `${poisoningProb * 100}%` }}
                    ></div>
                    <div className="absolute top-0 bottom-0 w-[1px] bg-white/20 z-10" style={{ left: '75%' }}></div>
                </div>
            </div>
        </div>

        {/* Audit Stream */}
        <div className="flex-1 bg-black/40 border border-white/5 rounded-2xl p-4 overflow-hidden flex flex-col min-h-[150px] shadow-2xl">
          <h4 className="text-[9px] font-black text-[#d4af37] mb-3 border-b border-white/5 pb-2 uppercase tracking-widest">Kernel Security Event Log</h4>
          <div className="flex-1 overflow-y-auto font-mono text-[9px] space-y-1.5 custom-scrollbar">
            {logs.map((log, i) => (
              <div key={i} className={`animate-in slide-in-from-left-2 duration-300 ${log.includes('CRIT') ? 'text-red-400 font-black' : log.includes('WARN') ? 'text-amber-400' : 'text-slate-600'}`}>
                <span className="opacity-40">{log.split(' - ')[0]}</span> - {log.split(' - ')[1]}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecurityMonitor;
