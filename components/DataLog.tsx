import React, { useState } from 'react';

interface LogEntry {
  id: string;
  time: string;
  event: string;
  tags: string[];
  verified: boolean;
}

const INITIAL_LOGS: LogEntry[] = [
  { id: '1', time: '08:00:00', event: 'System Initialization Complete', tags: ['INFO', 'SYS'], verified: true },
  { id: '2', time: '08:15:30', event: 'Pre-flight Check: All Green', tags: ['CHECK'], verified: true },
  { id: '3', time: '09:45:12', event: 'Main Engine Ignition Sequence', tags: ['ENG', 'CRIT'], verified: true },
  { id: '4', time: '10:30:00', event: 'Orbit Achievement: Stable', tags: ['NAV'], verified: true },
];

const DataLog: React.FC = () => {
  const [logs] = useState<LogEntry[]>(INITIAL_LOGS);
  const [activeTab, setActiveTab] = useState<'logbook' | 'recorder'>('logbook');

  return (
    <div className="flex flex-col h-full border-2 border-royal-gold/30 bg-slate-900/50 backdrop-blur-sm rounded-lg relative overflow-hidden">
      <div className="absolute top-0 left-0 bg-royal-gold/20 px-3 py-1 rounded-br-lg border-r border-b border-royal-gold/30 z-10 flex gap-4">
         <button 
           onClick={() => setActiveTab('logbook')}
           className={`text-sm font-tech tracking-widest ${activeTab === 'logbook' ? 'text-royal-gold font-bold' : 'text-royal-gold/50'}`}
         >
           DIGITAL LOGBOOK
         </button>
         <span className="text-royal-gold/30">|</span>
         <button 
           onClick={() => setActiveTab('recorder')}
           className={`text-sm font-tech tracking-widest ${activeTab === 'recorder' ? 'text-royal-gold font-bold' : 'text-royal-gold/50'}`}
         >
           DATA RECORDER
         </button>
      </div>

      <div className="flex-1 p-4 pt-12 overflow-y-auto">
        {activeTab === 'logbook' && (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-xs text-slate-500 border-b border-royal-gold/20">
                <th className="p-2">TIME</th>
                <th className="p-2">EVENT</th>
                <th className="p-2">TAGS</th>
                <th className="p-2">VERIFICATION</th>
              </tr>
            </thead>
            <tbody className="font-mono text-sm">
              {logs.map(log => (
                <tr key={log.id} className="border-b border-white/5 hover:bg-white/5">
                  <td className="p-2 text-slate-400">{log.time}</td>
                  <td className="p-2 text-parchment">{log.event}</td>
                  <td className="p-2">
                    <div className="flex gap-1">
                      {log.tags.map(tag => (
                        <span key={tag} className="px-1.5 py-0.5 bg-blue-500/20 text-blue-300 text-[10px] rounded border border-blue-500/30">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="p-2">
                    {log.verified && (
                      <span className="text-teal-400 flex items-center gap-1 text-xs">
                        <i className="bi bi-patch-check-fill"></i> Verified
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeTab === 'recorder' && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {['Flight_Data_001.enc', 'Voice_Rec_A.enc', 'Telemetry_Dump_Pre.enc', 'Sys_Config_Backup.enc'].map((file, i) => (
                    <div key={i} className="bg-slate-800/50 border border-royal-gold/20 p-4 rounded flex flex-col items-center justify-center gap-2 hover:bg-royal-gold/10 transition-colors cursor-pointer group">
                        <i className="bi bi-file-earmark-lock2 text-3xl text-slate-500 group-hover:text-royal-gold transition-colors"></i>
                        <span className="text-xs font-mono text-slate-300">{file}</span>
                        <span className="text-[10px] text-teal-500/70">Encrypted (EvoShield)</span>
                    </div>
                ))}
            </div>
        )}
      </div>
    </div>
  );
};

export default DataLog;