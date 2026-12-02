import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useOS } from '../contexts/OSContext';
import { useBlackBox } from '../contexts/BlackBoxContext';

interface SystemNotification {
  id: string;
  source: string;
  type: 'INFO' | 'WARNING' | 'CRITICAL' | 'SECURITY';
  message: string;
  timestamp: Date;
  read: boolean;
  meta?: Record<string, string | number>;
}

export const NotificationCenter: React.FC = () => {
  const { telemetry, healthData } = useOS();
  const { chain } = useBlackBox();

  const [isOpen, setIsOpen] = useState(false);
  const [localNotifications, setLocalNotifications] = useState<SystemNotification[]>([]);
  const [selectedNotificationId, setSelectedNotificationId] = useState<string | null>(null);
  const [activeTypeFilter, setActiveTypeFilter] = useState<'ALL' | 'CRITICAL' | 'WARNING' | 'INFO' | 'SECURITY'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Track initial fuel alert state or other threshold states to avoid duplicated triggers
  const [triggeredAlerts, setTriggeredAlerts] = useState<Record<string, boolean>>({});

  // 1. Initial base set of historical alerts to start with
  useEffect(() => {
    const now = new Date();
    const initial: SystemNotification[] = [
      {
        id: 'init-1',
        source: 'SWIM_GATEWAY',
        type: 'INFO',
        message: 'FAA SWIM gateway synchronized with sector airspace.',
        timestamp: new Date(now.getTime() - 1000 * 60 * 12),
        read: true,
        meta: { channel: 'NAS-NODE-03', packet: 'SWIM_A_51A', lat: 38.897, lon: -77.036 }
      },
      {
        id: 'init-2',
        source: 'ITAR_COMPLIANCE',
        type: 'SECURITY',
        message: 'Aviation security clearances validated for F-15C, F-16, Q-117 frames.',
        timestamp: new Date(now.getTime() - 1000 * 60 * 10),
        read: true,
        meta: { certificate: 'ITAR-US-2026-X', clearance: 'LEVEL_ALPHA' }
      },
      {
        id: 'init-3',
        source: 'AVIONICS_BUS',
        type: 'WARNING',
        message: 'Minor calibration offset detected on secondary atmospheric probe.',
        timestamp: new Date(now.getTime() - 1000 * 60 * 5),
        read: false,
        meta: { yaw_offset: '+0.12°', pitch_offset: '-0.04°' }
      }
    ];
    setLocalNotifications(initial);
  }, []);

  // 2. Continuous Telemetry threshold trigger checker
  useEffect(() => {
    // Check fuel limits
    if (telemetry.fuel < 84.9 && !triggeredAlerts['fuel_85']) {
      addNotification({
        source: 'FUEL_MONITOR',
        type: 'WARNING',
        message: `ENGINE STATUS: Fuel reserves drops below 85% (${telemetry.fuel.toFixed(2)}%). Check auxiliary tank balance.`,
        meta: { fuel_level: `${telemetry.fuel.toFixed(3)}%`, range_est: '340 NMI' }
      });
      setTriggeredAlerts(prev => ({ ...prev, fuel_85: true }));
    }
    if (telemetry.fuel < 84.5 && !triggeredAlerts['fuel_84_5']) {
      addNotification({
        source: 'FUEL_MONITOR',
        type: 'CRITICAL',
        message: 'ALERT: Fuel containment flow optimization triggered. Secondary fuel pumps set to balance mode.',
        meta: { fuel_level: `${telemetry.fuel.toFixed(3)}%`, drain_rate: '0.005/sec' }
      });
      setTriggeredAlerts(prev => ({ ...prev, fuel_84_5: true }));
    }

    // Check engine temperature thresholds
    if (telemetry.engineTemp > 750 && !triggeredAlerts['temp_high']) {
      addNotification({
        source: 'AVIONICS_THERMALS',
        type: 'WARNING',
        message: `Avionics temperature surge: Core registered ${Math.floor(telemetry.engineTemp)}°C. Check radiant vents.`,
        meta: { temp: `${Math.floor(telemetry.engineTemp)}°C`, limit: '1000°C' }
      });
      setTriggeredAlerts(prev => ({ ...prev, temp_high: true }));
    } else if (telemetry.engineTemp <= 750 && triggeredAlerts['temp_high']) {
      // Temperature stabilized
      addNotification({
        source: 'AVIONICS_THERMALS',
        type: 'INFO',
        message: `Core temperatures stabilized to baseline: ${Math.floor(telemetry.engineTemp)}°C.`,
        meta: { temp: `${Math.floor(telemetry.engineTemp)}°C` }
      });
      setTriggeredAlerts(prev => ({ ...prev, temp_high: false }));
    }
  }, [telemetry.fuel, telemetry.engineTemp]);

  // 3. Keep local notifications list synced with new cryptographically validated BlackBox blocks!
  useEffect(() => {
    if (chain.length === 0) return;
    const latestBlock = chain[chain.length - 1];
    
    // Check if we already incorporated this block in notifications
    setLocalNotifications(prev => {
      const alreadyHas = prev.some(n => n.id === `block-${latestBlock.index}`);
      if (alreadyHas) return prev;

      // Classify type based on contents of the block
      let type: 'INFO' | 'WARNING' | 'CRITICAL' | 'SECURITY' = 'INFO';
      const upperData = latestBlock.data.toUpperCase();
      if (upperData.includes('ALERT') || upperData.includes('WARN')) type = 'WARNING';
      if (upperData.includes('CRITICAL') || upperData.includes('THREAT')) type = 'CRITICAL';
      if (upperData.includes('SECURITY') || upperData.includes('COMPLIANCE') || upperData.includes('LAUNCH_INIT')) type = 'SECURITY';

      const blockNotif: SystemNotification = {
        id: `block-${latestBlock.index}`,
        source: latestBlock.appId.toUpperCase(),
        type,
        message: latestBlock.data,
        timestamp: new Date(latestBlock.timestamp),
        read: false,
        meta: {
          block_idx: latestBlock.index,
          hash: latestBlock.hash,
          prev_hash: latestBlock.prevHash,
          seal_status: latestBlock.status
        }
      };

      // Toast flash / play animation if it's hot-added
      return [blockNotif, ...prev];
    });
  }, [chain]);

  // Method to add a new customized notification manually or inside threshold check
  const addNotification = (notif: Omit<SystemNotification, 'id' | 'timestamp' | 'read'>) => {
    const newNotif: SystemNotification = {
      ...notif,
      id: `sys-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date(),
      read: false
    };
    setLocalNotifications(prev => [newNotif, ...prev]);
  };

  // Generate simulated tactical SWIM warnings for users to interact/review
  const triggerManualSimulation = () => {
    const sources = ['SECURE_VAULT', 'ARMSTRONG_ENGINE', 'TSA_RADAR', 'FAA_SWIM', 'NPU_NEXUS'];
    const alerts: Omit<SystemNotification, 'id' | 'timestamp' | 'read'>[] = [
      {
        source: 'FAA_SWIM',
        type: 'WARNING',
        message: 'Aviation traffic congestion high inside Washington Sect 1. Delay expected.',
        meta: { holding_point: 'VOR_DULL', altitude_slot: 'FL240', conflict_pax: 15 }
      },
      {
        source: 'SECURE_VAULT',
        type: 'SECURITY',
        message: 'Mercutio secret keys queried asynchronously. Integrity verified.',
        meta: { node: 'M_CRYPT_09', key_id: 'AES-GCM-256' }
      },
      {
        source: 'NPU_NEXUS',
        type: 'CRITICAL',
        message: 'Copilot AI NPU temperature throttling imminent. Balancing multi-plane compute.',
        meta: { throttle_level: '15%', speed: '3.4 TFLOPS' }
      },
      {
        source: 'ARMSTRONG_ENGINE',
        type: 'INFO',
        message: 'Automated fuel burn calculations adjusted to headwind component.',
        meta: { wind_component: '45 KTS', adjust_pct: '-0.3%' }
      }
    ];

    const chosen = alerts[Math.floor(Math.random() * alerts.length)];
    addNotification(chosen);
  };

  // Mark all notifications as read
  const handleMarkAllRead = () => {
    setLocalNotifications(prev => prev.map(n => ({ ...prev, ...n, read: true })));
  };

  // Clear all notifications
  const handleClearAll = () => {
    setLocalNotifications([]);
    setSelectedNotificationId(null);
  };

  // Toggle single read state
  const handleToggleRead = (id: string) => {
    setLocalNotifications(prev => prev.map(n => n.id === id ? { ...n, read: !n.read } : n));
  };

  // Compute final lists
  const filteredNotifications = useMemo(() => {
    return localNotifications
      .filter(n => {
        const matchesType = activeTypeFilter === 'ALL' || n.type === activeTypeFilter;
        const matchesQuery = n.message.toLowerCase().includes(searchQuery.toLowerCase()) || 
                             n.source.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesType && matchesQuery;
      })
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()); // Chronological (newest first)
  }, [localNotifications, activeTypeFilter, searchQuery]);

  const unreadCount = useMemo(() => {
    return localNotifications.filter(n => !n.read).length;
  }, [localNotifications]);

  const getSeverityStyles = (type: SystemNotification['type']) => {
    switch (type) {
      case 'CRITICAL':
        return {
          border: 'border-red-500/30 hover:border-red-500/50',
          bg: 'bg-red-950/20',
          text: 'text-red-400',
          pulse: 'bg-red-500',
          icon: 'bi-exclamation-octagon-fill'
        };
      case 'WARNING':
        return {
          border: 'border-yellow-500/30 hover:border-yellow-500/50',
          bg: 'bg-yellow-950/20',
          text: 'text-yellow-400',
          pulse: 'bg-yellow-500',
          icon: 'bi-exclamation-triangle-fill'
        };
      case 'SECURITY':
        return {
          border: 'border-indigo-500/30 hover:border-indigo-500/50',
          bg: 'bg-indigo-950/20',
          text: 'text-indigo-400',
          pulse: 'bg-indigo-500',
          icon: 'bi-shield-lock-fill'
        };
      default:
        return {
          border: 'border-cyan-500/30 hover:border-cyan-500/40',
          bg: 'bg-cyan-950/10',
          text: 'text-cyan-400',
          pulse: 'bg-cyan-500',
          icon: 'bi-info-circle-fill'
        };
    }
  };

  return (
    <>
      {/* 1. Tactical Navigation-Bar Trigger Button (Mounted in absolute layout next to clock) */}
      <div 
        id="sys-notification-trigger"
        onClick={() => setIsOpen(true)}
        className="absolute top-4 right-72 z-40 pointer-events-auto bg-slate-950/70 hover:bg-slate-900/90 border border-white/10 hover:border-blue-500/30 backdrop-blur-md px-4 py-3 rounded-2xl flex items-center justify-center gap-3 select-none transition-all duration-300 cursor-pointer shadow-lg shadow-black/40 group h-[78px] min-w-[78px]"
        title="Tactical Alarm System & Alerts"
      >
        <div className="relative">
          <i className={`bi bi-bell text-2xl transition-transform ${unreadCount > 0 ? 'text-blue-400 animate-bounce' : 'text-slate-400 group-hover:text-white'}`}></i>
          {unreadCount > 0 && (
            <div className="absolute -top-1.5 -right-1.5 h-5 min-w-[20px] px-1 rounded-full bg-red-500 border-2 border-slate-950 flex items-center justify-center text-[9px] font-mono font-bold text-white shadow-md animate-pulse">
              {unreadCount}
            </div>
          )}
        </div>
        <div className="hidden md:flex flex-col text-left font-mono">
          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider font-mono">SEPA_ALARM</span>
          <span className={`text-xs font-semibold ${unreadCount > 0 ? 'text-red-400 font-bold' : 'text-slate-300'}`}>
            {unreadCount > 0 ? 'ALARM_ACTIVE' : 'NOMINAL_BUS'}
          </span>
        </div>
      </div>

      {/* 2. Slide-out Side Sheet (Right Canvas Panel) */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop lock */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs z-[200] cursor-pointer"
            />

            {/* Slide Sheet Content container */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="absolute right-0 top-0 bottom-0 w-[460px] max-w-full bg-slate-950/95 backdrop-blur-3xl border-l border-white/10 shadow-2xl flex flex-col z-[201] select-none text-slate-200"
            >
              {/* Header */}
              <div className="p-6 border-b border-white/5 bg-slate-900/20 shrink-0">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-blue-500/10 rounded-xl text-blue-400 border border-blue-500/20">
                      <i className="bi bi-shield-exclamation text-lg"></i>
                    </div>
                    <div>
                      <h2 className="text-sm font-semibold tracking-wider font-mono text-white">TACTICAL ALERTS MONITOR</h2>
                      <p className="text-[10px] text-slate-500 font-mono">SYSTEM WIDE CHRONOLOGY LOG</p>
                    </div>
                  </div>
                  
                  {/* Close button */}
                  <button 
                    onClick={() => setIsOpen(false)}
                    className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/5 hover:border-white/20 transition-all text-slate-400 hover:text-white"
                  >
                    <i className="bi bi-x-lg text-xs"></i>
                  </button>
                </div>

                {/* Sub controls (Read, Clear, Sim) */}
                <div className="flex items-center justify-between gap-2 text-[10px] font-mono pt-1">
                  <div className="flex gap-1.5">
                    <button
                      onClick={handleMarkAllRead}
                      className="px-2.5 py-1.5 rounded bg-slate-900 border border-white/5 hover:border-cyan-500/30 hover:text-cyan-300 transition-colors"
                    >
                      MARK ALL READ
                    </button>
                    <button
                      onClick={handleClearAll}
                      className="px-2.5 py-1.5 rounded bg-slate-900 border border-white/5 hover:border-red-500/30 hover:text-red-300 transition-colors"
                    >
                      CLEAR ALL
                    </button>
                  </div>

                  <button
                    onClick={triggerManualSimulation}
                    className="px-2.5 py-1.5 rounded bg-blue-600/10 border border-blue-500/30 text-blue-400 hover:bg-blue-600/20 hover:text-blue-200 transition-colors"
                  >
                    <i className="bi bi-lightning-fill mr-1 animate-pulse"></i>
                    INJECT ALARM
                  </button>
                </div>
              </div>

              {/* Filters & Search Dashboard */}
              <div className="px-6 py-4 border-b border-white/5 bg-slate-950/40 shrink-0 space-y-3">
                {/* Search */}
                <div className="relative font-mono">
                  <i className="bi bi-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-xs"></i>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter alerts, nodes..."
                    className="w-full bg-slate-900 border border-white/5 focus:border-blue-500/30 focus:ring-1 focus:ring-blue-500/20 text-xs font-mono rounded-xl pl-8 pr-4 py-2 text-white outline-none placeholder-slate-500"
                  />
                </div>

                {/* Severity Categories tabs */}
                <div className="flex gap-1 overflow-x-auto pb-1 font-mono text-[10px]">
                  {['ALL', 'CRITICAL', 'WARNING', 'SECURITY', 'INFO'].map(filter => (
                    <button
                      key={filter}
                      onClick={() => setActiveTypeFilter(filter as any)}
                      className={`px-2.5 py-1 rounded-lg uppercase border transition-all shrink-0 ${
                        activeTypeFilter === filter
                          ? 'bg-blue-600/20 border-blue-500/40 text-blue-300'
                          : 'bg-slate-900/60 border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                      }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              </div>

              {/* List body (Main Scrolling Area) */}
              <div className="flex-1 overflow-y-auto min-h-0 p-6 space-y-3 bg-black/10">
                {filteredNotifications.length > 0 ? (
                  filteredNotifications.map(notif => {
                    const styles = getSeverityStyles(notif.type);
                    const isSelected = selectedNotificationId === notif.id;

                    return (
                      <div
                        key={notif.id}
                        className={`border rounded-2xl p-4 transition-all duration-300 relative flex flex-col gap-2 cursor-pointer ${
                          styles.border
                        } ${styles.bg} ${
                          !notif.read ? 'ring-1 ring-white/10' : 'opacity-80'
                        } ${isSelected ? 'shadow-[inset_0_0_12px_rgba(255,255,255,0.05)] ' : ''}`}
                        onClick={() => setSelectedNotificationId(isSelected ? null : notif.id)}
                      >
                        {/* Notification Header line */}
                        <div className="flex items-center justify-between select-none">
                          <div className="flex items-center gap-2">
                            <i className={`bi ${styles.icon} ${styles.text} text-sm`}></i>
                            <span className="text-[10px] uppercase font-bold tracking-wider font-mono text-slate-300">
                              {notif.source}
                            </span>
                            {!notif.read && (
                              <span className="flex h-1.5 w-1.5 relative">
                                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${styles.pulse}`}></span>
                                <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${styles.pulse}`}></span>
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2 font-mono text-[9px] text-slate-500">
                            <span>{notif.timestamp.toLocaleTimeString([], { hour12: false })}</span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleRead(notif.id);
                              }}
                              className="hover:text-white transition-colors"
                              title={notif.read ? 'Mark Unread' : 'Mark Read'}
                            >
                              <i className={`bi ${notif.read ? 'bi-circle' : 'bi-check-circle-fill'}`}></i>
                            </button>
                          </div>
                        </div>

                        {/* Message body */}
                        <p className="text-xs leading-relaxed text-slate-200">
                          {notif.message}
                        </p>

                        {/* Expanded details checklist/hash view */}
                        <AnimatePresence>
                          {isSelected && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="overflow-hidden"
                            >
                              <div className="border-t border-white/5 pt-2 mt-2 font-mono text-[9px] text-slate-400 space-y-1.5 leading-snug">
                                <div className="text-[8px] text-slate-500 uppercase tracking-widest font-bold">CRYPTO SECURITY PARAMS:</div>
                                
                                {notif.meta && Object.entries(notif.meta).map(([k, v]) => (
                                  <div key={k} className="flex justify-between border-b border-white/[0.02] pb-0.5">
                                    <span className="uppercase text-slate-500">{k}:</span>
                                    <span className="text-slate-300 select-all max-w-[200px] truncate">{String(v)}</span>
                                  </div>
                                ))}

                                <div className="flex justify-between border-b border-white/[0.02] pb-0.5">
                                  <span className="uppercase text-slate-500">HASH_ID:</span>
                                  <span className="text-cyan-400 select-all max-w-[200px] truncate">{notif.id}</span>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })
                ) : (
                  <div className="py-20 text-center text-slate-500 text-xs font-mono select-none">
                    <i className="bi bi-shield-fill-check text-3xl opacity-35 mb-2 block text-emerald-400 animate-pulse"></i>
                    NO UNRESOLVED EVENTS FOUND IN BUFFER
                    <p className="text-[10px] text-slate-600 font-mono mt-1">ALL INTEGRATIONS NOMINAL</p>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="p-6 border-t border-white/5 bg-slate-900/30 text-[10px] font-mono text-slate-500 text-center select-none flex justify-between shrink-0">
                <span>BUFFER STATUS: 100% SECURE</span>
                <span>TOTAL LOGGED: {localNotifications.length}</span>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default NotificationCenter;
