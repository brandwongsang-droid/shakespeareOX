import React, { useState, useEffect } from 'react';
import { useOS } from './contexts/OSContext';
import { useBlackBox } from './contexts/BlackBoxContext';
import { DOCK_APPS, getAppById } from './config/apps';
import BootScreen from './components/BootScreen';
import SettingsApp from './components/SettingsApp';
import FileExplorer from './components/FileExplorer';

// App Imports
import NavigationMap from './components/NavigationMap';
import FlightGauges from './components/FlightGauges';
import SystemHealth from './components/SystemHealth';
import CommsLog from './components/CommsLog';
import SecurityMonitor from './components/SecurityMonitor';
import DataLog from './components/DataLog';
import Terminal from './components/Terminal';
import F14Display from './components/F14Display';
import F15Display from './components/F15Display';
import F16Display from './components/F16Display';
import CH47Display from './components/CH47Display';
import T7ADisplay from './components/T7ADisplay';
import V22Display from './components/V22Display';
import Q117Display from './components/Q117Display';
import AESDisplay from './components/AESDisplay';
import AESPortal from './components/AESPortal';
import TSADisplay from './components/TSADisplay';
import ATSDisplay from './components/ATSDisplay';
import ATMDisplay from './components/ATMDisplay';
import MacArthurDisplay from './components/MacArthurDisplay';
import DoolittleDisplay from './components/DoolittleDisplay';
import EisenhowerDisplay from './components/EisenhowerDisplay';
import GrokDisplay from './components/GrokDisplay';
import EdgeNpuADisplay from './components/EdgeNpuADisplay';
import PattonDisplay from './components/PattonDisplay';
import BradleyDisplay from './components/BradleyDisplay';
import TunnerDisplay from './components/TunnerDisplay';
import WainwrightDisplay from './components/WainwrightDisplay';
import EarhartDisplay from './components/EarhartDisplay';
import YeagerDisplay from './components/YeagerDisplay';
import ComplianceDisplay from './components/ComplianceDisplay';
import StilwellDisplay from './components/StilwellDisplay';
import ArnoldDisplay from './components/ArnoldDisplay';
import SwimConnection from './components/SwimConnection';
import CredentialHub from './components/CredentialHub';
import SentinelDisplay from './components/SentinelDisplay';
import SystemArchitecture from './components/SystemArchitecture';
import BlackOakDisplay from './components/BlackOakDisplay';
import AIDiagnosticsDisplay from './components/AIDiagnosticsDisplay';
import GoddardRegulationEngine from './components/GoddardRegulationEngine';
import ArmstrongMissionEngine from './components/ArmstrongMissionEngine';
import VanceExportEngine from './components/VanceExportEngine';
import HILDisplay from './components/HILDisplay';
import MercutioVault from './components/MercutioVault';
import BlackBoxDisplay from './components/BlackBoxDisplay';
import ClockWidget from './components/ClockWidget';
import C1701Display from './components/C1701Display';
import GlobalSystemConsole from './components/GlobalSystemConsole';
import EngineeringDiagnosticsConsole from './components/EngineeringDiagnosticsConsole';
import ComplianceProductizationConsole from './components/ComplianceProductizationConsole';
import { motion, AnimatePresence } from 'motion/react';
import NotificationCenter from './components/NotificationCenter';
import WorkspaceController from './components/WorkspaceController';

const WindowControls = ({ onClose, onMinimize, onMaximize }: { onClose: () => void, onMinimize: () => void, onMaximize: () => void }) => (
  <div className="flex gap-2 group">
    <button onClick={onClose} className="w-3 h-3 rounded-full bg-[#FF5F56] hover:bg-[#FF5F56]/80 border border-transparent flex items-center justify-center transition-all shadow-inner"></button>
    <button onClick={onMinimize} className="w-3 h-3 rounded-full bg-[#FFBD2E] hover:bg-[#FFBD2E]/80 border border-transparent flex items-center justify-center transition-all shadow-inner"></button>
    <button onClick={onMaximize} className="w-3 h-3 rounded-full bg-[#27C93F] hover:bg-[#27C93F]/80 border border-transparent flex items-center justify-center transition-all shadow-inner"></button>
  </div>
);

const App: React.FC = () => {
  const { 
    booted, setBooted, 
    windows, activeWindowId, 
    launchApp, closeWindow, focusWindow, toggleMinimize, toggleMaximize,
    activeDesktop, moveWindowToDesktop,
    telemetry, healthData, messages, addMessage 
  } = useOS();
  
  const { addBlock } = useBlackBox();

  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [draggedWindowId, setDraggedWindowId] = useState<string | null>(null);
  const [bouncingAppId, setBouncingAppId] = useState<string | null>(null);
  const [snapIndicator, setSnapIndicator] = useState<'left' | 'right' | null>(null);
  const [dragTrigger, setDragTrigger] = useState(0);

  useEffect(() => {
    if (activeWindowId) {
        const win = windows.find(w => w.id === activeWindowId);
        if (win) addBlock(win.appId, `MODULE_FOCUS_SHIFT: ${win.title.toUpperCase()}`);
    }
  }, [activeWindowId]);

  const handleMouseDown = (e: React.MouseEvent, winId: string) => {
    focusWindow(winId);
    const win = windows.find(w => w.id === winId);
    if (win && !win.isMaximized) {
        setDraggedWindowId(winId);
        setIsDragging(true);
        
        if (win.snapped) {
            // Restore window size and position so it centers under the mouse cursor
            const oldWidth = win.preSnapSize?.width || win.size.width;
            const oldHeight = win.preSnapSize?.height || win.size.height;
            win.snapped = null;
            win.size = { width: oldWidth, height: oldHeight };
            win.position = {
                x: e.clientX - oldWidth / 2,
                y: e.clientY - 20
            };
            setDragOffset({
                x: oldWidth / 2,
                y: 20
            });
            addBlock(win.appId, 'WINDOW_UNSNAP_EVENT: FLOATINGMODE_RESTORATION');
        } else {
            setDragOffset({
                x: e.clientX - win.position.x,
                y: e.clientY - win.position.y
            });
        }
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && draggedWindowId) {
      const win = windows.find(w => w.id === draggedWindowId);
      if (win) {
          win.position.x = e.clientX - dragOffset.x;
          win.position.y = e.clientY - dragOffset.y;
          
          // Detect snap coordinates
          if (e.clientX < 24) {
              setSnapIndicator('left');
          } else if (e.clientX > window.innerWidth - 24) {
              setSnapIndicator('right');
          } else {
              setSnapIndicator(null);
          }
          
          setDragTrigger(prev => prev + 1);
      }
    }
  };

  const handleMouseUp = () => {
    if (isDragging && draggedWindowId) {
      const win = windows.find(w => w.id === draggedWindowId);
      if (win) {
          if (snapIndicator === 'left' || snapIndicator === 'right') {
              if (!win.snapped) {
                  win.preSnapPosition = { x: win.position.x, y: win.position.y };
                  win.preSnapSize = { width: win.size.width, height: win.size.height };
              }
              
              win.snapped = snapIndicator;
              
              const padding = 12;
              const snapWidth = Math.floor(window.innerWidth / 2) - 18;
              const snapHeight = window.innerHeight - 144;
              
              if (snapIndicator === 'left') {
                  win.position = { x: padding, y: padding };
              } else {
                  win.position = { x: Math.floor(window.innerWidth / 2) + 6, y: padding };
              }
              win.size = { width: snapWidth, height: snapHeight };
              
              addBlock(win.appId, `WINDOW_SNAP_EVENT: AUTO_RESPONSIVE_HALF_${snapIndicator.toUpperCase()}`);
          }
      }
    }
    
    setIsDragging(false);
    setDraggedWindowId(null);
    setSnapIndicator(null);
  };

  const handleLaunch = (appId: string) => {
      const app = getAppById(appId);
      if (app) {
          setBouncingAppId(appId);
          setTimeout(() => setBouncingAppId(null), 1000);
          launchApp(app);
          addBlock('KERNEL', `APP_LAUNCH_INIT: ${app.name}`);
      }
  };

  if (!booted) {
      return <BootScreen onComplete={() => {
        setBooted(true);
        addBlock('KERNEL', 'OS_BOOT_SEQUENCE_COMPLETE');
      }} />;
  }

  return (
    <div 
      className="h-screen w-screen relative overflow-hidden flex flex-col font-sans bg-slate-900"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    >
      <div 
        className="absolute inset-0 z-0 opacity-60"
        style={{
          backgroundImage: 'url("https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?q=80&w=2074&auto=format&fit=crop")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      ></div>

      <div className="absolute inset-0 z-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-slate-900/10 pointer-events-none"></div>
      
      <div className="flex-1 relative z-10 p-4">
        <ClockWidget />
        <NotificationCenter />
        <WorkspaceController />

        {/* Snap Ghost Indicator Panels */}
        <AnimatePresence>
          {snapIndicator && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              className={`absolute z-[2] rounded-[2.5rem] pointer-events-none border backdrop-blur-xs flex flex-col items-center justify-center font-mono`}
              style={{
                left: snapIndicator === 'left' ? 12 : window.innerWidth / 2 + 6,
                top: 12,
                width: window.innerWidth / 2 - 18,
                height: window.innerHeight - 144,
                borderColor: snapIndicator === 'left' 
                  ? 'rgba(6, 182, 212, 0.4)' 
                  : 'rgba(16, 185, 129, 0.4)', 
                backgroundColor: snapIndicator === 'left'
                  ? 'rgba(6, 182, 212, 0.05)'
                  : 'rgba(16, 185, 129, 0.05)',
                boxShadow: snapIndicator === 'left'
                  ? '0 0 25px rgba(6, 182, 212, 0.15) inset, 0 0 20px rgba(6, 182, 212, 0.05)'
                  : '0 0 25px rgba(16, 185, 129, 0.15) inset, 0 0 20px rgba(16, 185, 129, 0.05)'
              }}
            >
              {/* Corner crosshairs Decors */}
              <div className="absolute top-6 left-6 w-4 h-4 border-t border-l border-white/20"></div>
              <div className="absolute top-6 right-6 w-4 h-4 border-t border-r border-white/20"></div>
              <div className="absolute bottom-6 left-6 w-4 h-4 border-b border-l border-white/20"></div>
              <div className="absolute bottom-6 right-6 w-4 h-4 border-b border-r border-white/20"></div>

              {/* Technical scan/grid lines pattern */}
              <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[linear-gradient(rgba(255,255,255,1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,1)_1px,transparent_1px)] bg-[size:16px_16px]"></div>

              <div className="flex flex-col items-center gap-2">
                <i className={`bi ${snapIndicator === 'left' ? 'bi-chevron-double-left' : 'bi-chevron-double-right'} text-2xl ${snapIndicator === 'left' ? 'text-cyan-400' : 'text-emerald-400'} animate-pulse`}></i>
                <div className={`text-[10px] font-bold tracking-[0.2em] font-mono ${snapIndicator === 'left' ? 'text-cyan-300' : 'text-emerald-300'}`}>
                  {snapIndicator === 'left' ? '[SECTOR SNAP: L_GRID]' : '[SECTOR SNAP: R_GRID]'}
                </div>
                <div className="text-[9px] text-slate-500 font-mono tracking-wider uppercase">
                  RELEASE TO ALLIGN MULTI-BUS VIEW
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        
        {windows.map(win => {
          const app = getAppById(win.appId);
          const isActive = win.id === activeWindowId;
          const isVerticallyIntegrated = ['f16', 'q117'].includes(win.appId);
          const winDesktop = win.desktopIndex ?? 0;
          const isCurrentDesktop = winDesktop === activeDesktop;
          
          return (
            <div
              key={win.id}
              className={`absolute flex flex-col overflow-hidden 
                transition-all duration-500 ease-[cubic-bezier(0.25,0.8,0.25,1)] origin-bottom
                ${isActive ? 'shadow-[0_20px_50px_rgba(0,0,0,0.6)] ring-1 ring-white/20' : 'shadow-2xl'}
                ${!isCurrentDesktop
                    ? `opacity-0 pointer-events-none blur-md scale-[0.9] ${winDesktop < activeDesktop ? '-translate-x-[150px]' : 'translate-x-[150px]'}`
                    : win.isMinimized 
                        ? 'opacity-0 scale-[0.1] translate-y-[400px] blur-xl pointer-events-none' 
                        : `opacity-100 scale-100 translate-y-0 blur-0 ${!isActive && 'opacity-90 grayscale-[0.3]'}`
                }
                ${win.isMaximized ? 'rounded-none border-0' : 'rounded-[2.5rem]'}
                ${isVerticallyIntegrated ? 'bg-white border-0' : 'bg-[#0f172a]/80 backdrop-blur-xl border border-white/10'}
              `}
              style={{
                left: win.isMaximized ? 0 : win.position.x,
                top: win.isMaximized ? 0 : win.position.y,
                width: win.isMaximized ? '100%' : win.size.width,
                height: win.isMaximized ? '100%' : win.size.height,
                zIndex: isActive ? 50 : win.zIndex,
              }}
            >
              <div 
                className={`h-10 flex items-center justify-between px-6 select-none cursor-grab active:cursor-grabbing
                   ${isVerticallyIntegrated ? 'bg-slate-100/50 border-b border-slate-100' : 'bg-white/5 border-b border-white/5'}
                `}
                onMouseDown={(e) => handleMouseDown(e, win.id)}
                onDoubleClick={() => toggleMaximize(win.id)}
              >
                 <div className="flex items-center w-20">
                    <WindowControls 
                      onClose={() => closeWindow(win.id)}
                      onMinimize={() => toggleMinimize(win.id)}
                      onMaximize={() => toggleMaximize(win.id)}
                    />
                 </div>
                 <div className={`font-semibold text-[10px] tracking-[0.4em] uppercase font-mono drop-shadow-sm ${isVerticallyIntegrated ? 'text-slate-500' : 'text-slate-300'}`}>
                   {win.title}
                 </div>
                 <div className="flex justify-end items-center gap-3 text-slate-500">
                    {/* Workspace Dispatcher buttons */}
                    <div 
                      className={`flex items-center gap-1 bg-black/45 border rounded-lg px-2 py-0.5 transition-colors ${
                        isVerticallyIntegrated ? 'border-slate-200 bg-slate-100/50' : 'border-white/5 bg-slate-950/20'
                      }`} 
                      title="Dispatch window to distinct workspace sector"
                    >
                      <span className="text-[7px] text-slate-500 font-bold uppercase tracking-wider select-none pr-1">SECTOR:</span>
                      {[0, 1, 2, 3].map(idx => (
                        <button
                          key={idx}
                          onMouseDown={(e) => e.stopPropagation()}
                          onClick={(e) => {
                            e.stopPropagation();
                            moveWindowToDesktop(win.id, idx);
                            addBlock(win.appId, `WORKSPACE_DISPATCH: SENT_TO_SECTOR_0${idx + 1}`);
                          }}
                          className={`text-[8px] font-mono font-black h-3.5 w-3.5 rounded flex items-center justify-center transition-all ${
                            winDesktop === idx
                              ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                              : 'text-slate-500 hover:text-white hover:bg-white/5'
                          }`}
                        >
                          {idx + 1}
                        </button>
                      ))}
                    </div>
                    <i className="bi bi-arrows-angle-expand text-[10px] hover:text-white cursor-pointer" onClick={() => toggleMaximize(win.id)}></i>
                 </div>
              </div>

              <div className={`flex-1 overflow-hidden relative ${isVerticallyIntegrated ? 'bg-white' : 'bg-black/20'}`}>
                 {app?.component === 'files' && <FileExplorer />}
                 {app?.component === 'settings' && <SettingsApp />}
                 {app?.component === 'comms' && <CommsLog messages={messages} addMessage={addMessage} />}
                 {app?.component === 'navigation' && <NavigationMap />}
                 {app?.component === 'gauges' && <FlightGauges telemetry={telemetry} />}
                 {app?.component === 'health' && <SystemHealth data={healthData} />}
                 {app?.component === 'security' && <SecurityMonitor />}
                 {app?.component === 'logs' && <DataLog />}
                 {app?.component === 'terminal' && <Terminal />}
                 {app?.component === 'f14' && <F14Display />}
                 {app?.component === 'f15' && <F15Display />}
                 {app?.component === 'f16' && <F16Display />}
                 {app?.component === 'ch47' && <CH47Display />}
                 {app?.component === 't7a' && <T7ADisplay />}
                 {app?.component === 'v22' && <V22Display />}
                 {app?.component === 'q117' && <Q117Display />}
                  {app?.component === 'c1701' && <C1701Display />}
                 {app?.component === 'aes' && <AESDisplay />}
                 {app?.component === 'aes-portal' && <AESPortal />}
                 {app?.component === 'tsa' && <TSADisplay />}
                 {app?.component === 'ats' && <ATSDisplay />}
                 {app?.component === 'atm' && <ATMDisplay />}
                 {app?.component === 'macarthur' && <MacArthurDisplay />}
                 {app?.component === 'doolittle' && <DoolittleDisplay />}
                 {app?.component === 'eisenhower' && <EisenhowerDisplay />}
                 {app?.component === 'grok' && <GrokDisplay />}
                 {app?.component === 'npu_a' && <EdgeNpuADisplay />}
                 {app?.component === 'patton' && <PattonDisplay />}
                 {app?.component === 'bradley' && <BradleyDisplay />}
                 {app?.component === 'tunner' && <TunnerDisplay />}
                 {app?.component === 'wainwright' && <WainwrightDisplay />}
                 {app?.component === 'earhart' && <EarhartDisplay />}
                 {app?.component === 'yeager' && <YeagerDisplay />}
                 {app?.component === 'compliance' && <ComplianceDisplay />}
                 {app?.component === 'stilwell' && <StilwellDisplay />}
                 {app?.component === 'arnold' && <ArnoldDisplay />}
                 {app?.component === 'swim' && <SwimConnection />}
                 {app?.component === 'hughes' && <CredentialHub />}
                 {app?.component === 'sentinel' && <SentinelDisplay />}
                 {app?.component === 'sys_arch' && <SystemArchitecture />}
                 {app?.component === 'blackoak' && <BlackOakDisplay />}
                 {app?.component === 'ai_diag' && <AIDiagnosticsDisplay />}
                 {app?.component === 'goddard' && <GoddardRegulationEngine />}
                 {app?.component === 'armstrong' && <ArmstrongMissionEngine />}
                 {app?.component === 'vance' && <VanceExportEngine />}
                 {app?.component === 'hil' && <HILDisplay />}
                 {app?.component === 'mercutio' && <MercutioVault />}
                 {app?.component === 'blackbox' && <BlackBoxDisplay />}
                 {app?.component === 'global_console' && <GlobalSystemConsole />}
                 {app?.component === 'engineering_diagnostics' && <EngineeringDiagnosticsConsole />}
                 {app?.component === 'compliance_productization' && <ComplianceProductizationConsole />}
              </div>
            </div>
          );
        })}
      </div>

      <div className="h-32 w-full flex justify-center items-end pb-4 z-[100] pointer-events-none">
        <div className="bg-slate-950/80 backdrop-blur-2xl border border-white/10 shadow-[0_12px_40px_0_rgba(0,0,0,0.7)] rounded-[2.2rem] px-5 py-2 flex gap-3.5 pointer-events-auto items-center hover:bg-slate-950/90 transition-all duration-300 max-w-[95%] overflow-x-auto scrollbar-none">
            {DOCK_APPS.map(app => {
              const shortName = app.name
                .replace(' Globemaster', '')
                .replace(' Tomcat', '')
                .replace(' Falcon', '')
                .replace(' Osprey', '')
                .replace(' Red Hawk', '')
                .replace(' Chinook', '')
                .replace(' Eagle', '')
                .replace(' Access', '')
                .replace('Globe ', '')
                .replace('Navigation', 'Nav');
              
              return (
                <button 
                  key={app.id}
                  onClick={() => handleLaunch(app.id)}
                  className={`group relative flex flex-col items-center gap-1 transition-all duration-300 hover:-translate-y-2 hover:scale-105 shrink-0 ${bouncingAppId === app.id ? 'animate-bounce' : ''}`}
                >
                  {/* Dynamic Tooltip on Hover */}
                  <div className="absolute -top-10 left-1/2 -translate-x-1/2 px-2.5 py-1 bg-slate-950 border border-white/15 text-[9px] font-mono font-bold text-cyan-400 rounded-lg shadow-xl opacity-0 scale-95 pointer-events-none group-hover:opacity-100 group-hover:scale-100 transition-all duration-200 whitespace-nowrap z-[110]">
                    {app.name}
                  </div>

                  <div className="w-13 h-13 flex items-center justify-center rounded-2xl bg-gradient-to-b from-white/11 to-white/5 shadow-lg group-hover:shadow-blue-500/30 group-hover:ring-1 group-hover:ring-white/30 transition-all border border-white/5">
                     <i className={`bi ${app.icon} text-2xl text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] group-hover:text-blue-200`}></i>
                  </div>

                  {/* Under-icon Text Label */}
                  <span className="text-[8px] font-mono font-black text-slate-400 tracking-tight text-center max-w-[62px] truncate group-hover:text-cyan-300 transition-colors uppercase leading-none mt-0.5">
                    {shortName}
                  </span>

                  {windows.some(w => w.appId === app.id && !w.isMinimized) && (
                     <div className="absolute top-1 left-1.5 w-1.5 h-1.5 bg-blue-400 rounded-full shadow-[0_0_8px_rgba(59,130,246,0.8)]"></div>
                  )}
                </button>
              );
            })}
        </div>
      </div>
    </div>
  );
};

export default App;