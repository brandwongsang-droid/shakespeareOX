import React, { useState, useEffect } from 'react';
import { useOS } from '../contexts/OSContext';
import { SYSTEM_MODULES } from '../config/apps';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BiometricCommandSystem, 
  BiometricSurfaceId, 
  BiometricSurfaceState, 
  OperatorRole, 
  SeatState, 
  ChallengeResponseState, 
  BehaviorMonitoringState, 
  AuditEventType,
  SURFACE_ALLOWED_ROLES,
  OperatorProfile,
  BiometricFeatures,
  BiometricSurfaceSession,
  BiometricDecision,
  CommandIntentType
} from '../services/biometricCommandSystem';

const SettingsApp: React.FC = () => {
  const { launchApp } = useOS();
  const [activeTab, setActiveTab] = useState('modules');
  const [accentColor, setAccentColor] = useState('blue');
  const [scanlineDensity, setScanlineDensity] = useState('medium');
  const [gridOverlay, setGridOverlay] = useState(true);

  // Biometric Command System Instance
  const [biometricSystem] = useState(() => new BiometricCommandSystem());

  // Active Operator Profile Form & State
  const [operatorId, setOperatorId] = useState('CAP-749');
  const [displayName, setDisplayName] = useState('Sarah Walker');
  const [activeRole, setActiveRole] = useState<OperatorRole>(OperatorRole.CAPTAIN);
  const [credentialId, setCredentialId] = useState('CRD-WALK-9021');
  const [operatorActive, setOperatorActive] = useState(true);
  const [isSaved, setIsSaved] = useState(false);

  // Biometric Signal Features Controls
  const [confidence, setConfidence] = useState(0.95);
  const [handprintMatch, setHandprintMatch] = useState(true);
  const [pulseDetected, setPulseDetected] = useState(true);
  const [palmPressureValid, setPalmPressureValid] = useState(true);
  const [gripBehaviorValid, setGripBehaviorValid] = useState(true);
  const [contactDurationMs, setContactDurationMs] = useState(1000);
  const [selectedSeatState, setSelectedSeatState] = useState<SeatState>(SeatState.STRAPPED_IN);
  const [operatorPresence, setOperatorPresence] = useState(true);
  const [behaviorState, setBehaviorState] = useState<BehaviorMonitoringState>(BehaviorMonitoringState.NORMAL);
  const [challengeResponseState, setChallengeResponseState] = useState<ChallengeResponseState>(ChallengeResponseState.NOT_REQUIRED);

  // Threat & Fault Vectors (Simulation Overrides)
  const [deadHandDetected, setDeadHandDetected] = useState(false);
  const [forcedContactDetected, setForcedContactDetected] = useState(false);
  const [unconsciousContactDetected, setUnconsciousContactDetected] = useState(false);
  const [elbowContactDetected, setElbowContactDetected] = useState(false);

  // Selected Surface and Intent for Authentication Pipeline
  const [selectedSurfaceId, setSelectedSurfaceId] = useState<BiometricSurfaceId>(BiometricSurfaceId.CAPTAIN_CENTRAL);
  const [simCommandIntent, setSimCommandIntent] = useState<CommandIntentType>(CommandIntentType.ENGINE_POWER_STAGE_AUTHORIZATION);
  const [dualAuthPresent, setDualAuthPresent] = useState(false);
  const [authDecisionMsg, setAuthDecisionMsg] = useState<{
    decision: BiometricDecision | 'ERROR';
    reason: string;
    surfaceId: string;
    commandId?: string;
    timestamp: string;
  } | null>(null);

  // Cached state views for reactive rendering
  const [surfaceSessions, setSurfaceSessions] = useState<Record<string, BiometricSurfaceSession | null>>({});
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  // Function to gather fresh status snapshots from the telemetry classes
  const refreshBiometricsSnapshot = () => {
    setSurfaceSessions(biometricSystem.listSurfaceStates());
    setAuditLogs([...biometricSystem.auditEvents()].reverse());
  };

  // Run on mount
  useEffect(() => {
    refreshBiometricsSnapshot();
  }, []);

  // Handler to register the Operator profile (logs to audit log too)
  const handleRegisterProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);

    // Push an audit event log for Operator Profile registration
    biometricSystem.audit.log(
      AuditEventType.IDENTITY_VERIFIED,
      BiometricSurfaceId.CAPTAIN_CENTRAL,
      null,
      operatorId,
      null,
      { 
        action: "profile_registered_simulated", 
        role: activeRole, 
        displayName, 
        credentialId, 
        activeStatus: operatorActive 
      }
    );
    refreshBiometricsSnapshot();
  };

  // Handler to simulate placing manual hand print contact on a specific surface
  const handleConnectContact = (surfaceId: BiometricSurfaceId) => {
    const profile: OperatorProfile = {
      operatorId,
      displayName,
      role: activeRole,
      credentialId,
      active: operatorActive
    };

    const features: BiometricFeatures = {
      handprintMatch,
      palmPressureValid,
      pulseDetected,
      gripBehaviorValid,
      contactDurationMs,
      seatState: selectedSeatState,
      operatorPresence,
      behaviorState,
      challengeResponseState,
      confidence,
      deadHandDetected,
      forcedContactDetected,
      unconsciousContactDetected,
      elbowContactDetected
    };

    try {
      biometricSystem.startSurfaceSession(surfaceId, profile, features);
    } catch (err: any) {
      console.warn("Biometric contact failed to bind session:", err.message);
    }
    refreshBiometricsSnapshot();
  };

  // Handler to release contact
  const handleReleaseContact = (surfaceId: BiometricSurfaceId) => {
    // Delete session pointer internally to clear touch reference
    biometricSystem.surfaces[surfaceId]['session'] = null;
    
    biometricSystem.audit.log(
      AuditEventType.HARD_CONTROL_DISABLED,
      surfaceId,
      null,
      operatorId,
      null,
      { reason: "Simulation contact released by operator command" }
    );
    refreshBiometricsSnapshot();
  };

  // Trigger surface lockout override/revocation
  const handleOverrideLockout = (surfaceId: BiometricSurfaceId) => {
    try {
      biometricSystem.revokeSurface(surfaceId, "MANUAL DISPENSATION OF EMERGENCY LOCAL LOCKOUT");
    } catch (err: any) {
      // Create independent audit event if no active session
      biometricSystem.audit.log(
        AuditEventType.AUTHORITY_REVOKED,
        surfaceId,
        null,
        null,
        null,
        { reason: "Manual system lock override triggered" }
      );
    }
    refreshBiometricsSnapshot();
  };

  // Simulated flight action processing authorization result
  const handleAuthorizeAction = () => {
    const features: BiometricFeatures = {
      handprintMatch,
      palmPressureValid,
      pulseDetected,
      gripBehaviorValid,
      contactDurationMs,
      seatState: selectedSeatState,
      operatorPresence,
      behaviorState,
      challengeResponseState,
      confidence,
      deadHandDetected,
      forcedContactDetected,
      unconsciousContactDetected,
      elbowContactDetected
    };

    const intent = {
      commandId: `CMD-${Math.floor(Math.random() * 90000) + 10000}`,
      intentType: simCommandIntent,
      requestedByOperatorId: operatorId,
      surfaceId: selectedSurfaceId,
      createdAt: new Date()
    };

    try {
      const res = biometricSystem.requestAuthority(intent, features, dualAuthPresent);
      setAuthDecisionMsg({
        decision: res.decision,
        reason: res.reason,
        surfaceId: res.surfaceId,
        commandId: res.commandId || undefined,
        timestamp: new Date().toLocaleTimeString()
      });
    } catch (err: any) {
      setAuthDecisionMsg({
        decision: 'ERROR',
        reason: err.message || "Contact connection/session is missing or inactive on target surface.",
        surfaceId: selectedSurfaceId,
        timestamp: new Date().toLocaleTimeString()
      });
    }
    refreshBiometricsSnapshot();
  };
  
  const tabs = [
    { id: 'modules', icon: 'bi-grid-fill', label: 'Modules' },
    { id: 'biometrics', icon: 'bi-fingerprint', label: 'Biometrics' },
    { id: 'system', icon: 'bi-display', label: 'System' },
    { id: 'appearance', icon: 'bi-lightning-charge', label: 'Appearance' },
  ];

  return (
    <div className="flex h-full text-slate-200 font-sans select-none">
      <div className="w-48 bg-slate-900/50 border-r border-white/10 p-3 flex flex-col gap-1">
        <div className="px-3 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Settings</div>
        {tabs.map(tab => (
          <button 
            key={tab.id}
            id={`tab-btn-${tab.id}`}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === tab.id ? 'bg-white/10 text-white shadow-sm' : 'hover:bg-white/5 text-slate-400'}`}
          >
            <i className={`bi ${tab.icon} ${activeTab === tab.id ? 'text-blue-400' : 'text-slate-500'}`}></i>
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 bg-slate-900/80 p-6 overflow-y-auto relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="space-y-4"
          >
            <h2 className="text-xl font-bold text-white tracking-tight">{tabs.find(t => t.id === activeTab)?.label}</h2>

            
            {activeTab === 'modules' && (
              <div className="grid grid-cols-3 gap-4 pt-1">
                {SYSTEM_MODULES.map(mod => (
                  <button 
                    key={mod.id}
                    onClick={() => launchApp(mod)}
                    className="flex flex-col items-center justify-center p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-blue-500/50 transition-all group"
                  >
                    <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                      <i className={`bi ${mod.icon} text-2xl text-slate-400 group-hover:text-blue-400`}></i>
                    </div>
                    <span className="text-xs font-bold text-slate-300 group-hover:text-white">{mod.name}</span>
                  </button>
                ))}
              </div>
            )}

            {activeTab === 'biometrics' && (
              <div id="biometrics-tab-container" className="grid grid-cols-1 xl:grid-cols-12 gap-6 pt-1 font-mono text-xs">
                
                {/* COLUMN 1: Profiles & Touch Characteristics */}
                <div className="xl:col-span-5 space-y-4">
                  
                  {/* Operator Registry Form */}
                  <div id="operator-registry-card" className="bg-slate-950/60 p-4 rounded-xl border border-white/10 shadow-md">
                    <div className="flex items-center gap-2 mb-3 pb-2 border-b border-white/5">
                      <i className="bi bi-person-badge text-blue-400 text-lg"></i>
                      <h3 className="font-bold text-white uppercase text-[12px] tracking-wider">Simulated Operator Profile</h3>
                    </div>
                    
                    <form onSubmit={handleRegisterProfile} className="space-y-3">
                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase tracking-widest mb-1">Display Name</label>
                        <input
                          type="text"
                          id="op-displayName-input"
                          value={displayName}
                          onChange={(e) => setDisplayName(e.target.value)}
                          className="w-full bg-slate-900 border border-white/10 rounded px-2 py-1 text-slate-200 outline-none focus:border-blue-500"
                          placeholder="e.g. Sarah Walker"
                          required
                        />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] text-slate-400 uppercase tracking-widest mb-1">Operator ID</label>
                          <input
                            type="text"
                            id="op-id-input"
                            value={operatorId}
                            onChange={(e) => setOperatorId(e.target.value)}
                            className="w-full bg-slate-900 border border-white/10 rounded px-2 py-1 text-slate-200 outline-none focus:border-blue-500"
                            placeholder="CAP-749"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-400 uppercase tracking-widest mb-1">Credential Hash</label>
                          <input
                            type="text"
                            id="op-cred-input"
                            value={credentialId}
                            onChange={(e) => setCredentialId(e.target.value)}
                            className="w-full bg-slate-900 border border-white/10 rounded px-2 py-1 text-slate-200 outline-none focus:border-blue-500"
                            placeholder="CRD-WALK-9021"
                            required
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] text-slate-400 uppercase tracking-widest mb-1">Security Role</label>
                          <select
                            id="op-role-select"
                            value={activeRole}
                            onChange={(e) => setActiveRole(e.target.value as OperatorRole)}
                            className="w-full bg-slate-900 border border-white/10 rounded px-2 py-1 text-slate-200 outline-none focus:border-blue-500 text-xs"
                          >
                            <option value={OperatorRole.CAPTAIN}>Captain (DAL-A Central)</option>
                            <option value={OperatorRole.COMMANDER}>Commander</option>
                            <option value={OperatorRole.FIRST_OFFICER}>First Officer</option>
                            <option value={OperatorRole.MAINTENANCE_OPERATOR}>Maintenance Engineer</option>
                            <option value={OperatorRole.MILITARY_HIGH_AUTHORITY}>Military Authority</option>
                            <option value={OperatorRole.AUTONOMOUS_SAFE_STATE_AUTHORITY}>Autonomous Flight Core</option>
                            <option value={OperatorRole.GROUND_OPERATOR}>Ground Operator</option>
                            <option value={OperatorRole.OBSERVER}>Observer</option>
                            <option value={OperatorRole.NO_AUTHORITY}>Revoked / Suspended</option>
                          </select>
                        </div>
                        <div className="flex items-end pb-1.5">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              id="op-active-checkbox"
                              checked={operatorActive}
                              onChange={(e) => setOperatorActive(e.target.checked)}
                              className="accent-blue-500"
                            />
                            <span className="text-[10px] text-slate-400 uppercase">Active Status Limit</span>
                          </label>
                        </div>
                      </div>

                      <button
                        type="submit"
                        id="op-register-submit-btn"
                        className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-1.5 rounded transition-all flex items-center justify-center gap-2"
                      >
                        <i className={`bi ${isSaved ? 'bi-check-lg text-emerald-300' : 'bi-save-fill'}`}></i>
                        {isSaved ? 'Registered Operations Profile!' : 'Register Profile & Generate Tokens'}
                      </button>
                    </form>
                  </div>

                  {/* Surface Features Input Sliders */}
                  <div id="biometrics-vitals-card" className="bg-slate-950/60 p-4 rounded-xl border border-white/10 shadow-md space-y-3">
                    <div className="flex items-center gap-2 pb-2 border-b border-white/5">
                      <i className="bi bi-heart-pulse text-rose-500 text-lg"></i>
                      <h3 className="font-bold text-white uppercase text-[12px] tracking-wider">Touch Vitals & Signal Feeds</h3>
                    </div>

                    <div className="space-y-2">
                      <div>
                        <div className="flex justify-between items-center text-[10px] uppercase text-slate-400">
                          <span>Biometric Match Confidence</span>
                          <span className={confidence >= 0.85 ? 'text-green-400 font-bold' : 'text-rose-400 font-bold'}>
                            {(confidence * 100).toFixed(0)}% (Min 85%)
                          </span>
                        </div>
                        <input
                          type="range"
                          min="0.50"
                          max="1.00"
                          step="0.01"
                          id="confidence-range"
                          value={confidence}
                          onChange={(e) => setConfidence(parseFloat(e.target.value))}
                          className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between items-center text-[10px] uppercase text-slate-400">
                          <span>Contact Duration</span>
                          <span className={contactDurationMs >= 750 ? 'text-green-400 font-bold' : 'text-rose-400 font-bold'}>
                            {contactDurationMs}ms (Min 750ms)
                          </span>
                        </div>
                        <input
                          type="range"
                          min="100"
                          max="2500"
                          step="50"
                          id="duration-range"
                          value={contactDurationMs}
                          onChange={(e) => setContactDurationMs(parseInt(e.target.value))}
                          className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 pt-1 text-[10px] text-slate-400 uppercase">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={handprintMatch}
                            onChange={(e) => setHandprintMatch(e.target.checked)}
                            className="accent-blue-500"
                          />
                          <span>Handprint Match</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={pulseDetected}
                            onChange={(e) => setPulseDetected(e.target.checked)}
                            className="accent-blue-500"
                          />
                          <span>Active Pulse Feed</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={palmPressureValid}
                            onChange={(e) => setPalmPressureValid(e.target.checked)}
                            className="accent-blue-500"
                          />
                          <span>Palm Pressure nominal</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={gripBehaviorValid}
                            onChange={(e) => setGripBehaviorValid(e.target.checked)}
                            className="accent-blue-500"
                          />
                          <span>Grip Pattern OK</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={operatorPresence}
                            onChange={(e) => setOperatorPresence(e.target.checked)}
                            className="accent-blue-500"
                          />
                          <span>Presence Sensor</span>
                        </label>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/5">
                        <div>
                          <label className="block text-[9px] uppercase text-slate-400 mb-1">Vessel Seat State</label>
                          <select
                            value={selectedSeatState}
                            onChange={(e) => setSelectedSeatState(e.target.value as SeatState)}
                            className="w-full bg-slate-900 border border-white/10 rounded px-1.5 py-0.5 text-xs text-slate-300 outline-none"
                          >
                            <option value={SeatState.STRAPPED_IN}>Strapped In</option>
                            <option value={SeatState.OCCUPIED}>Occupied</option>
                            <option value={SeatState.EMPTY}>Empty State</option>
                            <option value={SeatState.UNKNOWN}>Sensor Offline</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[9px] uppercase text-slate-400 mb-1">Behavior Analytics</label>
                          <select
                            value={behaviorState}
                            onChange={(e) => setBehaviorState(e.target.value as BehaviorMonitoringState)}
                            className="w-full bg-slate-900 border border-white/10 rounded px-1.5 py-0.5 text-xs text-slate-300 outline-none"
                          >
                            <option value={BehaviorMonitoringState.NORMAL}>Normal Behavior</option>
                            <option value={BehaviorMonitoringState.STRESS_FLAG}>Stress Symptoms</option>
                            <option value={BehaviorMonitoringState.COERCION_FLAG}>Hostage/Coerced Force</option>
                            <option value={BehaviorMonitoringState.UNCONSCIOUS_FLAG}>Unconscious Contact</option>
                            <option value={BehaviorMonitoringState.HOSTILE_FLAG}>Malicious / Hostile</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Anti-Gravity Threat Overrides / Sim Anomaly */}
                  <div id="anomaly-overrides-card" className="bg-slate-950/40 p-4 rounded-xl border border-white/5 shadow-sm space-y-2">
                    <div className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest pb-1 border-b border-white/5 flex justify-between">
                      <span>Simulate Anomaly Overrides</span>
                      <span className="text-rose-500 animate-pulse text-[9px]">CRITICAL TESTS</span>
                    </div>
                    <div className="grid grid-cols-2 gap-y-1.5 text-[10px] text-slate-400 uppercase">
                      <label className="flex items-center gap-2 cursor-pointer hover:text-white transition-colors">
                        <input
                          type="checkbox"
                          checked={deadHandDetected}
                          onChange={(e) => setDeadHandDetected(e.target.checked)}
                          className="accent-red-500"
                        />
                        <span className={deadHandDetected ? 'text-red-400 font-bold' : ''}>Dead-Hand Touch</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer hover:text-white transition-colors">
                        <input
                          type="checkbox"
                          checked={forcedContactDetected}
                          onChange={(e) => setForcedContactDetected(e.target.checked)}
                          className="accent-red-500"
                        />
                        <span className={forcedContactDetected ? 'text-red-400 font-bold' : ''}>Forced Grab</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer hover:text-white transition-colors">
                        <input
                          type="checkbox"
                          checked={unconsciousContactDetected}
                          onChange={(e) => setUnconsciousContactDetected(e.target.checked)}
                          className="accent-red-500"
                        />
                        <span className={unconsciousContactDetected ? 'text-red-400 font-bold' : ''}>Unconscious Grab</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer hover:text-white transition-colors">
                        <input
                          type="checkbox"
                          checked={elbowContactDetected}
                          onChange={(e) => setElbowContactDetected(e.target.checked)}
                          className="accent-red-500"
                        />
                        <span className={elbowContactDetected ? 'text-red-400 font-bold' : ''}>Elbow/Arm lean</span>
                      </label>
                    </div>
                  </div>

                </div>

                {/* COLUMN 2: Connected Surfaces & Auth Actions */}
                <div className="xl:col-span-7 space-y-4">
                  
                  {/* Real-time Connection Status & Surface Availability Grid */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Active Flight deck Surfaces & Eligibility</span>
                    
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { 
                          id: BiometricSurfaceId.CAPTAIN_CENTRAL, 
                          name: "Central Captain Plate", 
                          icon: "bi-shield-check",
                          desc: "RTCA DO-178C Level A Clearance",
                          limits: "Captain, High Military / Safe State Devs Only."
                        },
                        { 
                          id: BiometricSurfaceId.LEFT_COMMANDER, 
                          name: "Left Stick Commander", 
                          icon: "bi-joystick",
                          desc: "Multirole Flight Authority stick",
                          limits: "Captain, Commanders, FO Cockpit access."
                        },
                        { 
                          id: BiometricSurfaceId.RIGHT_COMMANDER_FIRST_OFFICER, 
                          name: "Right Co-Pilot Stick", 
                          icon: "bi-joystick",
                          desc: "Co-Pilot/Secondary flight input",
                          limits: "Captain, Commanders, FO flight delegation."
                        }
                      ].map(surface => {
                        const session = surfaceSessions[surface.id];
                        const isEligible = SURFACE_ALLOWED_ROLES[surface.id].has(activeRole);
                        
                        let stateBg = "bg-slate-950/60 border-white/5";
                        let badgeColor = "text-slate-500 bg-slate-900 border-white/10";
                        let badgeText = "Standalone Offline";
                        let glowDot = "bg-slate-700";

                        if (session) {
                          if (session.state === BiometricSurfaceState.AUTHORITY_GRANTED || session.state === BiometricSurfaceState.HARD_CONTROL_ENABLED) {
                            stateBg = "bg-emerald-950/20 border-emerald-500/40";
                            badgeColor = "text-emerald-400 bg-emerald-950/50 border-emerald-800/30";
                            badgeText = "Vessels Active";
                            glowDot = "bg-emerald-500 animate-ping";
                          } else if (session.state === BiometricSurfaceState.AUTHORITY_REVOKED) {
                            stateBg = "bg-red-950/30 border-red-500/40";
                            badgeColor = "text-red-400 bg-red-950/50 border-red-800/30";
                            badgeText = "Revoked / Locked";
                            glowDot = "bg-red-500";
                          } else if (session.state === BiometricSurfaceState.DUAL_AUTHORIZATION) {
                            stateBg = "bg-amber-950/20 border-amber-500/40";
                            badgeColor = "text-amber-400 bg-amber-950/50 border-amber-800/30";
                            badgeText = "Dual Auth Request";
                            glowDot = "bg-amber-500 animate-pulse";
                          } else {
                            stateBg = "bg-blue-950/20 border-blue-500/40";
                            badgeColor = "text-blue-400 bg-blue-950/50 border-blue-800/30";
                            badgeText = "Armed Touch";
                            glowDot = "bg-blue-500 animate-pulse";
                          }
                        }

                        const isSelectedInPipeline = selectedSurfaceId === surface.id;

                        return (
                          <div
                            key={surface.id}
                            id={`surface-card-${surface.id}`}
                            onClick={() => setSelectedSurfaceId(surface.id)}
                            className={`p-3 rounded-xl border transition-all text-left flex flex-col justify-between h-[155px] cursor-pointer ${stateBg} ${
                              isSelectedInPipeline ? 'ring-2 ring-blue-500 border-transparent shadow shadow-blue-500/20' : 'hover:border-white/15'
                            }`}
                          >
                            <div className="space-y-1">
                              <div className="flex justify-between items-start">
                                <span className="text-[10px] text-slate-100 font-bold block leading-tight">{surface.name}</span>
                                <span className="flex h-2 w-2 relative">
                                  <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${glowDot}`}></span>
                                  <span className={`relative inline-flex rounded-full h-2 w-2 ${glowDot.replace('animate-pulse', '').replace('animate-ping', '')}`}></span>
                                </span>
                              </div>
                              <span className="text-[8px] text-slate-400 leading-3 block">{surface.desc}</span>
                            </div>

                            <div className="space-y-1.5 pt-1">
                              {/* Status badge */}
                              <div className={`px-1.5 py-0.5 rounded border text-[8px] text-center font-bold tracking-wider uppercase ${badgeColor}`}>
                                {badgeText}
                              </div>

                              {/* Role validation feedback */}
                              <div className="flex items-center font-sans gap-1 text-[8.5px]">
                                {isEligible ? (
                                  <span className="text-emerald-400 flex items-center gap-1">
                                    <i className="bi bi-shield-check"></i> Role Clear
                                  </span>
                                ) : (
                                  <span className="text-amber-400/80 flex items-center gap-1">
                                    <i className="bi bi-shield-slash"></i> Role Denied
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Connection Control Buttons */}
                            <div className="flex gap-1.5 mt-2 pt-1.5 border-t border-white/5">
                              {!session ? (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleConnectContact(surface.id);
                                  }}
                                  className="w-full py-0.5 bg-blue-600/30 hover:bg-blue-600/50 text-[9px] font-bold rounded transition-all text-white"
                                >
                                  Touch Surface
                                </button>
                              ) : (
                                <div className="flex w-full gap-1">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleReleaseContact(surface.id);
                                    }}
                                    className="flex-1 py-0.5 bg-slate-800 hover:bg-slate-700 text-[9px] font-bold rounded transition-all text-amber-300"
                                  >
                                    Release
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleOverrideLockout(surface.id);
                                    }}
                                    title="Trigger Emergency Lockout"
                                    className="p-1 px-1.5 bg-red-950/80 border border-red-500/20 hover:bg-red-800 rounded transition-all text-red-100"
                                  >
                                    <i className="bi bi-lock-fill"></i>
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Simulated Action Request Pipeline */}
                  <div className="bg-slate-950/60 p-4 rounded-xl border border-white/10 shadow-md">
                    <div className="flex items-center gap-2 mb-3 pb-2 border-b border-white/5">
                      <i className="bi bi-shield-lock text-yellow-500 text-lg"></i>
                      <h3 className="font-bold text-white uppercase text-[11px] tracking-wider">Simulated Command Intent authorization</h3>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <div>
                          <label className="block text-[10px] text-slate-405 uppercase tracking-widest mb-1">Target Surface Active stick</label>
                          <select
                            value={selectedSurfaceId}
                            onChange={(e) => setSelectedSurfaceId(e.target.value as BiometricSurfaceId)}
                            className="w-full bg-slate-900 border border-white/10 rounded px-2 py-1 text-slate-200 outline-none focus:border-blue-500 text-xs"
                          >
                            <option value={BiometricSurfaceId.CAPTAIN_CENTRAL}>Central Captain Plate</option>
                            <option value={BiometricSurfaceId.LEFT_COMMANDER}>Left Stick Commander</option>
                            <option value={BiometricSurfaceId.RIGHT_COMMANDER_FIRST_OFFICER}>Right Co-Pilot Stick</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10px] text-slate-405 uppercase tracking-widest mb-1">Command Action Intent</label>
                          <select
                            value={simCommandIntent}
                            onChange={(e) => setSimCommandIntent(e.target.value as CommandIntentType)}
                            className="w-full bg-slate-900 border border-white/10 rounded px-2 py-1 text-slate-200 outline-none focus:border-blue-500 text-xs"
                          >
                            <option value={CommandIntentType.ENGINE_POWER_STAGE_AUTHORIZATION}>Authorize Core Engine Power ignition</option>
                            <option value={CommandIntentType.STABILIZER_TEST_AUTHORIZATION}>Actuate Tail Stabilizer testing sweep</option>
                            <option value={CommandIntentType.FLIGHT_SURFACE_TEST_AUTHORIZATION}>Toggle Wing deflector hydraulic pressure</option>
                            <option value={CommandIntentType.TAKEOFF_READY_CONFIRMATION}>Approve ATC Takeoff Readiness flags</option>
                            <option value={CommandIntentType.LANDING_WORKFLOW_CONFIRMATION}>Confirm Gears deployment velocity check</option>
                            <option value={CommandIntentType.SAFE_STATE_CONFIRMATION}>Force Safe State Parachute sequence</option>
                            <option value={CommandIntentType.AUTHORITY_TRANSFER}>Execute Stick Handover takeover</option>
                          </select>
                        </div>

                        <div className="pt-1.5">
                          <label className="flex items-center gap-2 cursor-pointer text-slate-400 hover:text-white transition-colors">
                            <input
                              type="checkbox"
                              checked={dualAuthPresent}
                              onChange={(e) => setDualAuthPresent(e.target.checked)}
                              className="accent-blue-500"
                            />
                            <span className="text-[10px] uppercase">Co-pilot Dual Signoff active</span>
                          </label>
                        </div>
                      </div>

                      <div className="flex flex-col justify-between">
                        <p className="text-[10px] text-slate-400 leading-relaxed font-sans">
                          Process critical cockpit actions under RTCA DO-178C standards. Selecting an active contact surface and authorized Operator Role will dispatch hard telemetry control overrides.
                        </p>

                        <button
                          type="button"
                          id="btn-process-biometric-audit"
                          onClick={handleAuthorizeAction}
                          className="w-full mt-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-2 rounded transition-all text-xs"
                        >
                          Execute Biometric Core Verification
                        </button>
                      </div>
                    </div>

                    {/* Decision output response box */}
                    {authDecisionMsg && (
                      <div 
                        id="auth-decision-output-box" 
                        className={`mt-3 p-3 rounded-lg border text-xs leading-relaxed ${
                          authDecisionMsg.decision === BiometricDecision.APPROVE 
                            ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300' 
                            : authDecisionMsg.decision === BiometricDecision.REQUIRE_DUAL_AUTHORIZATION
                            ? 'bg-amber-950/20 border-amber-500/40 text-amber-300'
                            : 'bg-red-950/20 border-red-500/40 text-rose-300'
                        }`}
                      >
                        <div className="flex justify-between items-center pb-1 border-b border-white/5 font-extrabold uppercase mb-1 flex-wrap text-[10px]">
                          <span>Verification Result: {authDecisionMsg.decision}</span>
                          <span className="text-slate-400 font-medium font-mono lowercase">{authDecisionMsg.timestamp}</span>
                        </div>
                        <p className="font-mono text-[11px] leading-relaxed">
                          {authDecisionMsg.reason}
                        </p>
                        {authDecisionMsg.commandId && (
                          <div className="mt-1 text-[9px] text-slate-400 font-mono">
                            VERIFICATION TICKET ID: {authDecisionMsg.commandId} // INTERFACE: {authDecisionMsg.surfaceId}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Flight Deck Audit Telemetry Panel */}
                  <div id="biometrics-audit-logs" className="bg-slate-950 text-[10.5px] p-3 rounded-xl border border-white/10">
                    <div className="flex items-center justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-white/5 pb-2 mb-2">
                      <span>Biometric Command System Audit Trail</span>
                      <button
                        onClick={() => {
                          biometricSystem.audit.listEvents().splice(0);
                          refreshBiometricsSnapshot();
                        }}
                        className="text-[9px] hover:text-rose-400 text-slate-500 transition-colors uppercase font-mono"
                      >
                        Purge Log history
                      </button>
                    </div>

                    <div className="space-y-1.5 h-36 overflow-y-auto scrollbar-thin max-h-[144px] pr-1 font-mono text-[10px] select-text">
                      {auditLogs.length > 0 ? (
                        auditLogs.map((evt, idx) => (
                          <div key={evt.auditId || idx} className="flex gap-2 items-start hover:bg-white/5 p-1 rounded transition-colors select-text">
                            <span className="text-slate-500 select-none">[{new Date(evt.createdAt).toLocaleTimeString([], { hour12: false })}]</span>
                            <span className={
                              evt.eventType === AuditEventType.SURFACE_SESSION_STARTED ? "text-blue-400 font-bold" :
                              evt.eventType === AuditEventType.AUTHORITY_GRANTED ? "text-emerald-400 font-black text-[10px]" :
                              evt.eventType === AuditEventType.AUTHORITY_DENIED || evt.eventType === AuditEventType.BAD_BIOMETRIC_SIGNAL || evt.eventType === AuditEventType.AUTHORITY_REVOKED ? "text-red-400 font-bold animate-pulse" :
                              evt.eventType === AuditEventType.DUAL_AUTHORIZATION_REQUIRED ? "text-amber-400 font-bold" :
                              "text-indigo-400"
                            }>
                              {evt.eventType.toUpperCase()}
                            </span>
                            <span className="text-slate-300">
                              on <span className="text-white font-medium">{evt.surfaceId.replace('_biometric_surface', '')}</span>: 
                              {evt.details?.reason || evt.details?.action || "Established hardware parameters binding."}
                              {evt.operatorId && <span className="text-slate-500 text-[9px]"> (Operator: {evt.operatorId})</span>}
                            </span>
                          </div>
                        ))
                      ) : (
                        <div className="flex flex-col items-center justify-center p-8 text-center text-slate-550 space-y-1 h-24 font-mono select-none">
                          <i className="bi bi-terminal opacity-30 text-xl"></i>
                          <span className="text-xs">Audit telemetry queue standing by</span>
                        </div>
                      )}
                    </div>
                  </div>

                </div>

              </div>
            )}

            {activeTab === 'system' && (
              <div className="space-y-4 pt-1">
                <div className="bg-white/5 p-4 rounded-xl border border-white/10 backdrop-blur-md">
                  <h3 className="font-semibold mb-3 text-white text-sm">About ShakespeareOS</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="text-[10px] text-slate-400 mb-1 uppercase tracking-wider">Version</div>
                      <div className="font-mono text-blue-300">v2.7.0 (NAS Integration)</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400 mb-1 uppercase tracking-wider">Flight Core</div>
                      <div className="font-mono text-green-400">Nominal</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400 mb-1 uppercase tracking-wider">FAA SWIM</div>
                      <div className="font-mono text-green-400">Connected</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'appearance' && (
              <div className="space-y-4 pt-1">
                <div className="bg-white/5 p-4 rounded-xl border border-white/10 backdrop-blur-md space-y-4">
                  <div>
                    <h3 className="font-semibold text-white text-sm mb-1">Color Theme Preset</h3>
                    <p className="text-xs text-slate-400 mb-3">Adjust primary active accent lights throughout ShakespeareXOS.</p>
                    <div className="flex gap-2">
                      {[
                        { id: 'blue', color: 'bg-blue-500', name: 'Tactical Blue' },
                        { id: 'emerald', color: 'bg-emerald-500', name: 'Emerald Vector' },
                        { id: 'amber', color: 'bg-amber-500', name: 'Amber Radar' }
                      ].map(theme => (
                        <button
                          key={theme.id}
                          onClick={() => setAccentColor(theme.id)}
                          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-mono transition-all ${
                            accentColor === theme.id 
                              ? 'bg-white/10 border-blue-500 text-white' 
                              : 'bg-slate-950/40 border-white/5 text-slate-400 hover:text-slate-200 hover:bg-white/5'
                          }`}
                        >
                          <span className={`w-2.5 h-2.5 rounded-full ${theme.color}`}></span>
                          {theme.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-white/5 pt-4">
                    <h3 className="font-semibold text-white text-sm mb-1">Overlay Scanlines</h3>
                    <p className="text-xs text-slate-400 mb-3">Modify display filter overlay scanline transparency configuration.</p>
                    <div className="flex gap-2 font-mono text-xs">
                      {['low', 'medium', 'high'].map(level => (
                        <button
                          key={level}
                          onClick={() => setScanlineDensity(level)}
                          className={`px-3 py-1 rounded-lg border uppercase transition-all ${
                            scanlineDensity === level 
                              ? 'bg-blue-600/20 border-blue-500 text-blue-300' 
                              : 'bg-slate-950/40 border-white/5 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {level}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-white/5 pt-4 flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-white text-sm mb-0.5">Atmospheric Vector Grid</h3>
                      <p className="text-xs text-slate-400">Toggle underlying geometric reference grids on display terminals.</p>
                    </div>
                    <button
                      onClick={() => setGridOverlay(!gridOverlay)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out outline-none ${
                        gridOverlay ? 'bg-blue-600' : 'bg-slate-800'
                      }`}
                    >
                      <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        gridOverlay ? 'translate-x-5' : 'translate-x-0'
                      }`} />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default SettingsApp;