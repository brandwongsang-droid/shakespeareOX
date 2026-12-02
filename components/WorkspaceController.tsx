import React, { useEffect } from 'react';
import { useOS } from '../contexts/OSContext';
import { getAppById } from '../config/apps';
import { motion } from 'motion/react';

export const WorkspaceController: React.FC = () => {
  const { activeDesktop, setActiveDesktop, windows, focusWindow } = useOS();

  const sectors = [
    { id: 0, code: 'SEC_01', name: 'AVIONICS', color: 'text-emerald-400 border-emerald-500/20' },
    { id: 1, code: 'SEC_02', name: 'COM_NAV', color: 'text-cyan-400 border-cyan-500/20' },
    { id: 2, code: 'SEC_03', name: 'TACTICAL', color: 'text-amber-400 border-amber-500/20' },
    { id: 3, code: 'SEC_04', name: 'SYS_NET', color: 'text-indigo-400 border-indigo-500/20' },
  ];

  // Global hotkeys to switch sector: Alt+1, Alt+2, Alt+3, Alt+4
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && ['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        const index = parseInt(e.key, 10) - 1;
        setActiveDesktop(index);
        
        // Auto-focus the last active window on that desktop if available
        const desktopWindows = windows.filter(w => (w.desktopIndex ?? 0) === index && !w.isMinimized);
        if (desktopWindows.length > 0) {
          const sorted = [...desktopWindows].sort((a, b) => b.zIndex - a.zIndex);
          focusWindow(sorted[0].id);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeDesktop, windows]);

  // Count apps on each desktop to render live micro node meters
  const getAppsForDesktop = (idx: number) => {
    return windows.filter(w => (w.desktopIndex ?? 0) === idx && w.isOpen);
  };

  return (
    <div 
      id="workspace-sector-controller"
      className="absolute top-4 left-4 z-40 pointer-events-auto bg-slate-950/70 border border-white/10 backdrop-blur-md p-2.5 rounded-2xl select-none shadow-lg shadow-black/40 flex items-center gap-2 text-xs font-mono"
    >
      <div className="flex flex-col pr-3 border-r border-white/10 select-none">
        <span className="text-[8px] text-slate-500 font-bold uppercase tracking-widest font-mono leading-none">SECTORS</span>
        <span className="text-[10px] font-bold text-white font-mono mt-1">WORKSPACE</span>
      </div>

      <div className="flex gap-1.5">
        {sectors.map((sector) => {
          const isActive = activeDesktop === sector.id;
          const sectorApps = getAppsForDesktop(sector.id);

          return (
            <button
              key={sector.id}
              onClick={() => setActiveDesktop(sector.id)}
              className={`relative px-3 py-2 rounded-xl border text-left transition-all duration-300 min-w-[76px] ${
                isActive 
                  ? 'bg-white/10 border-blue-500 text-white shadow-[0_0_12px_rgba(59,130,246,0.15)]' 
                  : 'bg-slate-950/40 border-white/5 text-slate-400 hover:bg-slate-900/40 hover:text-slate-200'
              }`}
              title={`Switch to workspace sector ${sector.id + 1} (Alt + ${sector.id + 1})`}
            >
              {/* Sector Name */}
              <div className="flex justify-between items-center gap-2">
                <span className={`text-[9px] font-extrabold tracking-wider ${isActive ? 'text-blue-400' : 'text-slate-500'}`}>
                  {sector.code}
                </span>
                
                {/* Active Sector indicator */}
                {isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-ping"></span>
                )}
              </div>
              <div className="text-[10px] font-bold tracking-tight uppercase leading-none mt-1">
                {sector.name}
              </div>

              {/* Micro application thumbnail nodes */}
              <div className="flex gap-1 mt-1.5 h-1">
                {sectorApps.length > 0 ? (
                  sectorApps.map((w, appIdx) => {
                    const isWinActive = w.zIndex >= 90 && !w.isMinimized && isActive;
                    return (
                      <span 
                        key={w.id} 
                        className={`w-1.5 h-[3px] rounded-[1px] transition-all ${
                          isWinActive 
                            ? 'bg-blue-400 shadow-[0_0_4px_rgba(59,130,246,0.8)]' 
                            : w.isMinimized 
                              ? 'bg-slate-600/50' 
                              : 'bg-slate-400'
                        }`}
                        title={w.title}
                      />
                    );
                  })
                ) : (
                  <span className="w-1.5 h-[3px] rounded-[1px] bg-slate-800" title="Sector Empty" />
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col pl-3 border-l border-white/10 gap-1 text-[8px] text-slate-500 text-right leading-none select-none">
        <span>SWIPE CTRL</span>
        <span className="font-semibold text-slate-400">[ALT+1..4]</span>
      </div>
    </div>
  );
};

export default WorkspaceController;
