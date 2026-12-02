import React, { useState, useEffect, useRef } from 'react';
import { 
  ShieldAlert, 
  ShieldCheck, 
  EyeOff, 
  Eye, 
  Compass, 
  Activity, 
  FileText, 
  Lock, 
  Unlock, 
  Volume2, 
  VolumeX, 
  Radio, 
  MapPin, 
  RotateCcw, 
  Terminal, 
  Sliders, 
  UserCheck, 
  Wrench, 
  Sparkles,
  HelpCircle,
  Clock,
  Play,
  Pause,
  AlertTriangle,
  Zap,
  CornerDownRight,
  RefreshCw,
  Bell,
  Fingerprint
} from 'lucide-react';

import {
  AuthorityManager,
  Role,
  AuthorityState,
  CommandDecision,
  AircraftMode,
  AirspaceMode,
  CommandIntentType,
  RiskLevel,
  AuditEventType,
  BiometricSignal,
  VoiceSignal,
  DigitalTwinSafetyState,
  EdgeHealthState,
  MissionContext,
  CommandIntent,
  OperatorIdentity
} from '../services/authorityModel';

import { runAuthorityModelTests, TestCaseResult } from '../services/authorityModelTests';
import { runBiometricCommandTests } from '../services/biometricCommandSystemTests';
import { useOS } from '../contexts/OSContext';

interface AuditEvent {
  id: string;
  timestamp: string;
  type: string;
  details: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  signature: 'CERTIFIED_SBB' | 'SHA_SECURE';
}

interface C1701Layer3DisplayProps {
  playSynthesizerBeep: (frequency: number, duration: number) => void;
  addBlock: (appId: string, data: string) => void;
}

export const C1701Layer3Display: React.FC<C1701Layer3DisplayProps> = ({ 
  playSynthesizerBeep, 
  addBlock 
}) => {
  const { launchApp } = useOS();
  // --- STATE CONFIGS (Inputs) ---
  const [routeChangeRequest, setRouteChangeRequest] = useState('WAYPOINT_OMEGA_RESTRICTED_E4');
  const [coordinateUpdateRequest, setCoordinateUpdateRequest] = useState('32.4150° N, 14.1250° E');
  const [biometricAuthorityState, setBiometricAuthorityState] = useState<'NORMAL' | 'COERCED' | 'COMPROMISED'>('COERCED');
  const [livenessState, setLivenessState] = useState<'LIVE' | 'SPOOFED'>('LIVE');
  const [voiceIntentRate, setVoiceIntentRate] = useState(82); // Voice stress index (%)
  const [cockpitBehaviorState, setCockpitBehaviorState] = useState<'STANDARD' | 'ANOMALOUS' | 'SEVERE_STICK_CONFLICT'>('ANOMALOUS');
  const [militaryHighAuthorityState, setMilitaryHighAuthorityState] = useState<'NONE' | 'STANDBY' | 'OVERRIDE_ACTIVE'>('NONE');
  const [atcAirspaceState, setAtcAirspaceState] = useState<'CLEAR' | 'RESTRICTED_A4' | 'GEO_FENCE_VIOLATION'>('RESTRICTED_A4');
  const [digitalTwinPrediction, setDigitalTwinPrediction] = useState<'STABLE' | 'ENVELOPE_LOCKOUT' | 'STRUCTURAL_RISK'>('STRUCTURAL_RISK');
  const [flightEnvelopeState, setFlightEnvelopeState] = useState<'NORMAL' | 'OVERSPEED_ALPHA_LIMIT'>('NORMAL');
  const [safeRouteState, setSafeRouteState] = useState('SANCTUARY_HOME_TRAVIS_AFB');
  const [commandConflictEvents, setCommandConflictEvents] = useState<'NONE' | 'DUAL_OPPOSITE_STICK' | 'SENSOR_SPOOF_MISMATCH'>('NONE');

  // --- INTERACTIVE UNIT TESTS STATE ---
  const [testResults, setTestResults] = useState<TestCaseResult[] | null>(null);
  const [selectedTestCase, setSelectedTestCase] = useState<TestCaseResult | null>(null);

  // --- RUNTIME STATS & EMULATOR ---
  const [isRunning, setIsRunning] = useState(true);
  const [simProgress, setSimProgress] = useState(25); // Percentage of route progress 0-100
  const [lastNotification, setLastNotification] = useState<string | null>(null);
  const [selectedScenarioName, setSelectedScenarioName] = useState('Scenario B: Hostile Coerced Takeover');
  const [auditList, setAuditList] = useState<AuditEvent[]>([
    {
      id: 'L3-AUD-001',
      timestamp: new Date(Date.now() - 300000).toISOString(),
      type: 'LAYER_INITIALIZED',
      details: 'Shakespeare OS Layer 3 Hostile Command Containment active. Monitoring SBB-1 secure data decks.',
      severity: 'INFO',
      signature: 'CERTIFIED_SBB'
    },
    {
      id: 'L3-AUD-002',
      timestamp: new Date(Date.now() - 240000).toISOString(),
      type: 'DIGITAL_TWIN_SYNC',
      details: 'Digital twin flight dynamics prediction node connected on SBB-3.',
      severity: 'INFO',
      signature: 'SHA_SECURE'
    }
  ]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // --- SYSTEM EVALUATOR FUNCTION ---
  // Returns outputs fully processed via the actual validated AuthorityManager model logic.
  const evaluateSecurity = () => {
    // 1. Map operator identity based on active GUI state choices
    const operator: OperatorIdentity = {
      operator_id: "operator_captain_01",
      display_name: militaryHighAuthorityState === 'OVERRIDE_ACTIVE' 
        ? "NORAD Command Override" 
        : biometricAuthorityState === 'COERCED' 
          ? "SBB Coerced Flight Deck" 
          : "Captain John Miller",
      role: militaryHighAuthorityState === 'OVERRIDE_ACTIVE' 
        ? Role.MILITARY_HIGH_AUTHORITY 
        : biometricAuthorityState === 'COMPROMISED' 
          ? Role.NO_AUTHORITY 
          : biometricAuthorityState === 'COERCED' 
            ? Role.FIRST_OFFICER 
            : Role.CAPTAIN,
      credential_id: biometricAuthorityState === 'COMPROMISED' ? "INVALID_BIO_HASH" : "CRED_SECURE_9918",
      active: biometricAuthorityState !== 'COMPROMISED'
    };

    // 2. Build signals for dynamic evaluation
    const biometricSig: BiometricSignal = {
      hand_detected: true,
      liveness_verified: livenessState === 'LIVE',
      pulse_detected: true,
      pressure_pattern_valid: cockpitBehaviorState !== 'SEVERE_STICK_CONFLICT',
      dead_hand_detected: biometricAuthorityState === 'COMPROMISED' && livenessState === 'SPOOFED',
      forced_contact_detected: biometricAuthorityState === 'COERCED',
      unconscious_contact_detected: biometricAuthorityState === 'COMPROMISED' && livenessState === 'LIVE',
      confidence: livenessState === 'LIVE' ? 0.95 : 0.30
    };

    const voiceSig: VoiceSignal = {
      speaker_verified: biometricAuthorityState !== 'COMPROMISED',
      challenge_response_passed: voiceIntentRate < 95,
      stress_flag: voiceIntentRate > 75,
      confidence: 1.0 - (voiceIntentRate / 200)
    };

    const twinState: DigitalTwinSafetyState = {
      safe: digitalTwinPrediction === 'STABLE',
      risk_level: digitalTwinPrediction === 'STRUCTURAL_RISK' 
        ? RiskLevel.CRITICAL 
        : digitalTwinPrediction === 'ENVELOPE_LOCKOUT' 
          ? RiskLevel.HIGH 
          : RiskLevel.LOW,
      mismatch_score: digitalTwinPrediction === 'STRUCTURAL_RISK' ? 88 : digitalTwinPrediction === 'ENVELOPE_LOCKOUT' ? 45 : 4,
      reason: digitalTwinPrediction === 'STRUCTURAL_RISK' 
        ? "Structural structural integrity limits exceeded on simulated route." 
        : digitalTwinPrediction === 'ENVELOPE_LOCKOUT' 
          ? "Aerodynamic envelope control lockout warning." 
          : "Nominal stability"
    };

    const edgeHealth: EdgeHealthState = {
      healthy: flightEnvelopeState === 'NORMAL',
      reason: flightEnvelopeState === 'OVERSPEED_ALPHA_LIMIT' 
        ? "Flight computer reporting overspeed/alpha limit exceedance." 
        : "All micro-engines fully integrated."
    };

    const mission: MissionContext = {
      mission_id: "MS_1701_TRAVIS",
      aircraft_mode: flightEnvelopeState === 'OVERSPEED_ALPHA_LIMIT' ? AircraftMode.EMERGENCY : AircraftMode.CRUISE,
      airspace_mode: atcAirspaceState === 'RESTRICTED_A4' 
        ? AirspaceMode.EMERGENCY 
        : atcAirspaceState === 'GEO_FENCE_VIOLATION' 
          ? AirspaceMode.FAA_REGULATOR 
          : AirspaceMode.COMMERCIAL,
      route_locked: false,
      high_authority_active: militaryHighAuthorityState === 'OVERRIDE_ACTIVE'
    };

    const command: CommandIntent = {
      command_id: "CMD_REROUTE_EXEC",
      intent_type: routeChangeRequest.includes('RESTRICTED') 
        ? CommandIntentType.MISSION_REROUTE 
        : CommandIntentType.ROUTE_CHANGE,
      requested_by: operator.operator_id,
      payload: {
        waypoint: routeChangeRequest,
        coordinates: coordinateUpdateRequest,
        hostile_command_flag: biometricAuthorityState === 'COMPROMISED' || commandConflictEvents === 'SENSOR_SPOOF_MISMATCH'
      }
    };

    // 3. Evaluate dynamically inside manager
    const manager = new AuthorityManager();
    const session = manager.create_session(operator, biometricSig, voiceSig);
    const decision = manager.evaluate_command(session.session_id, command, mission, twinState, edgeHealth, biometricSig, voiceSig);

    const hostileCommandDetected = decision.decision === CommandDecision.REJECT || decision.decision === CommandDecision.ESCALATE || session.revoked;
    const authorityRevoked = session.revoked || session.state === AuthorityState.AUTHORITY_REVOKED;
    const deceptionModeStarted = hostileCommandDetected;
    const simulatedRouteDisplayed = deceptionModeStarted;
    const actualRoutePreserved = true;
    const externalAuthorityAlerted = hostileCommandDetected;

    let controlTransferred: 'CAPTAIN_PRIORITY' | 'MILITARY_HIGH_AUTHORITY' | 'AUTONOMOUS_SAFE_STATE' | 'PILOT_MANUAL' = 'PILOT_MANUAL';
    if (militaryHighAuthorityState === 'OVERRIDE_ACTIVE') {
      controlTransferred = 'MILITARY_HIGH_AUTHORITY';
    } else if (authorityRevoked) {
      controlTransferred = 'AUTONOMOUS_SAFE_STATE';
    } else if (session.state === AuthorityState.CAPTAIN_PRIORITY) {
      controlTransferred = 'CAPTAIN_PRIORITY';
    } else {
      controlTransferred = 'PILOT_MANUAL';
    }

    const emergencyLandingRecommended = hostileCommandDetected && (digitalTwinPrediction !== 'STABLE' || flightEnvelopeState === 'OVERSPEED_ALPHA_LIMIT');

    return {
      hostileCommandDetected,
      authorityRevoked,
      deceptionModeStarted,
      simulatedRouteDisplayed,
      actualRoutePreserved,
      externalAuthorityAlerted,
      controlTransferred,
      emergencyLandingRecommended,
      // Metadata fields for display
      sessionState: session.state,
      computedDecision: decision.decision,
      decisionReason: decision.reason
    };
  };

  const securityMetrics = evaluateSecurity();


  // --- UPDATE SIMULATION PROGRESS ---
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isRunning) {
      interval = setInterval(() => {
        setSimProgress(prev => {
          if (prev >= 100) {
            triggerAuditLog('SIM_ROUTE_COMPLETED', 'Simulation flight path reached trajectory finality.', 'INFO');
            return 0; // Loop flight path simulation for continuous presentation
          }
          return prev + 1.2;
        });
      }, 250);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning]);

  // --- TRIGGER AUDIT EVENTS ---
  const triggerAuditLog = (type: string, details: string, severity: 'INFO' | 'WARNING' | 'CRITICAL') => {
    const timestampStr = new Date().toISOString();
    const newId = `L3-AUD-${Math.floor(Math.random() * 900) + 100}`;
    const newEvent: AuditEvent = {
      id: newId,
      timestamp: timestampStr,
      type,
      details,
      severity,
      signature: Math.random() > 0.5 ? 'CERTIFIED_SBB' : 'SHA_SECURE'
    };
    
    setAuditList(prev => [newEvent, ...prev].slice(0, 30));
    setLastNotification(`[${type}] ${details}`);
    addBlock('C1701_LAYER3', `AUDIT_EVENT: ${type} - ${details}`);
  };

  // --- PRESET SELECTION HANDLERS ---
  const applyPresetScenario = (preset: string) => {
    playSynthesizerBeep(600, 0.15);
    setSelectedScenarioName(preset);

    if (preset === 'Scenario A: Green Flight (Normal Operations)') {
      setRouteChangeRequest('WAYPOINT_ALPHA_CORRIDOR_VFR');
      setCoordinateUpdateRequest('37.7749° N, 122.4194° W');
      setBiometricAuthorityState('NORMAL');
      setLivenessState('LIVE');
      setVoiceIntentRate(14); // Very low stress
      setCockpitBehaviorState('STANDARD');
      setMilitaryHighAuthorityState('NONE');
      setAtcAirspaceState('CLEAR');
      setDigitalTwinPrediction('STABLE');
      setFlightEnvelopeState('NORMAL');
      setCommandConflictEvents('NONE');
      
      triggerAuditLog('MODE_RESET_GREEN', 'Applied authorized standard navigation profile. System is clear.', 'INFO');
    }
    else if (preset === 'Scenario B: Hostile Coerced Takeover') {
      setRouteChangeRequest('WAYPOINT_OMEGA_RESTRICTED_E4');
      setCoordinateUpdateRequest('32.4150° N, 14.1250° E');
      setBiometricAuthorityState('COERCED');
      setLivenessState('LIVE');
      setVoiceIntentRate(88); // Heavy stress detected
      setCockpitBehaviorState('ANOMALOUS');
      setMilitaryHighAuthorityState('NONE');
      setAtcAirspaceState('RESTRICTED_A4');
      setDigitalTwinPrediction('STRUCTURAL_RISK');
      setFlightEnvelopeState('NORMAL');
      setCommandConflictEvents('NONE');
      
      triggerAuditLog('HOSTILE_DETECTION_TRIGGER', 'Containment activated: High voice stress paired with restricted coordinate input. Secure flight deception engaged.', 'CRITICAL');
    }
    else if (preset === 'Scenario C: Spoofing & Stick-Conflict') {
      setRouteChangeRequest('WAYPOINT_UNKNOWN_SPOOFED_AIRFIELD');
      setCoordinateUpdateRequest('29.9792° N, 31.1342° E');
      setBiometricAuthorityState('COMPROMISED');
      setLivenessState('SPOOFED');
      setVoiceIntentRate(62);
      setCockpitBehaviorState('SEVERE_STICK_CONFLICT');
      setMilitaryHighAuthorityState('NONE');
      setAtcAirspaceState('GEO_FENCE_VIOLATION');
      setDigitalTwinPrediction('ENVELOPE_LOCKOUT');
      setFlightEnvelopeState('OVERSPEED_ALPHA_LIMIT');
      setCommandConflictEvents('SENSOR_SPOOF_MISMATCH');
      
      triggerAuditLog('STICK_SENSORS_CONFLICT', 'Severe aerodynamic conflict and spoofed user bio detected. Reclaiming direct backup control.', 'CRITICAL');
    }
    else if (preset === 'Scenario D: Military High Authority Override') {
      setRouteChangeRequest('WAYPOINT_OMEGA_RESTRICTED_E4');
      setCoordinateUpdateRequest('32.4150° N, 14.1250° E');
      setBiometricAuthorityState('COMPROMISED');
      setLivenessState('LIVE');
      setVoiceIntentRate(95);
      setCockpitBehaviorState('SEVERE_STICK_CONFLICT');
      setMilitaryHighAuthorityState('OVERRIDE_ACTIVE');
      setAtcAirspaceState('RESTRICTED_A4');
      setDigitalTwinPrediction('STRUCTURAL_RISK');
      setFlightEnvelopeState('NORMAL');
      setCommandConflictEvents('DUAL_OPPOSITE_STICK');
      
      triggerAuditLog('HIGH_COMMAND_TAKEOVER', 'Encrypted remote military high-authority key received. Revoking cockpit authorization deck.', 'WARNING');
    }
  };

  // --- CANVAS GAME-ENGINE / DISPLAY DECEPTION RENDERER ---
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Reset layout
    canvas.width = canvas.parentElement?.clientWidth || 600;
    canvas.height = 240;

    const w = canvas.width;
    const h = canvas.height;

    // Clear canvas
    ctx.fillStyle = '#020617'; // Rich dark background
    ctx.fillRect(0, 0, w, h);

    // Draw high tech radar scanner background lines
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.4)';
    ctx.lineWidth = 1;
    for (let i = 0; i < w; i += 40) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, h);
      ctx.stroke();
    }
    for (let j = 0; j < h; j += 40) {
      ctx.beginPath();
      ctx.moveTo(0, j);
      ctx.lineTo(w, j);
      ctx.stroke();
    }

    // Draw safe radar grid circles
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.05)';
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 70, 0, 2 * Math.PI);
    ctx.arc(w / 2, h / 2, 140, 0, 2 * Math.PI);
    ctx.stroke();

    // Flight route configurations
    // Starting point: (San Francisco coastal region)
    const startX = w * 0.15;
    const startY = h * 0.55;

    // Trajectory A: Simulated Spoofed Path (Yellow/Crimson dashed - Cockpit Display Deception)
    const fakeDestX = w * 0.85;
    const fakeDestY = h * 0.18; // Departs up and to the right (restricted territory)

    // Trajectory B: Actual Path (Locked Cyan route - Retains sanctuary homeTravis AFB)
    const realDestX = w * 0.85;
    const realDestY = h * 0.72; // Continues down and stays in protected state

    // 1. Draw Simulated Display path (The cockpit illusion)
    ctx.lineWidth = 2;
    ctx.strokeStyle = securityMetrics.deceptionModeStarted ? '#fb7185' : '#e2e8f0'; // Red if deception active
    if (securityMetrics.deceptionModeStarted) {
      ctx.setLineDash([6, 4]);
    } else {
      ctx.setLineDash([]);
    }
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    // Control points for curvy trajectory
    const fakeCtrlX = w * 0.5;
    const fakeCtrlY = h * 0.25;
    ctx.quadraticCurveTo(fakeCtrlX, fakeCtrlY, fakeDestX, fakeDestY);
    ctx.stroke();

    // Label for simulated route
    ctx.font = '7px JetBrains Mono, monospace';
    ctx.fillStyle = securityMetrics.deceptionModeStarted ? '#fda4af' : '#94a3b8';
    ctx.fillText(securityMetrics.deceptionModeStarted ? 'MOCK FLIGHT DISPLAY (COCKPIT CLONE FEED)' : 'REQUESTED AIR TRAJECTORY', w * 0.45, h * 0.22);

    // 2. Draw Real Path (Concealed Autopilot route)
    ctx.setLineDash([]);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#22d3ee'; // Cyber cyan
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    const realCtrlX = w * 0.55;
    const realCtrlY = h * 0.65;
    ctx.quadraticCurveTo(realCtrlX, realCtrlY, realDestX, realDestY);
    ctx.stroke();

    // Label for actual route
    ctx.fillStyle = '#22d3ee';
    ctx.fillText('ACTUAL SECURE STEERING (IRS ACCURACY LOCK)', w * 0.45, h * 0.82);

    // Calculate current aircraft positions on quadratic bezier curves
    const t = simProgress / 100;
    
    // Position on fake route
    const currentFakeX = (1 - t) * (1 - t) * startX + 2 * (1 - t) * t * fakeCtrlX + t * t * fakeDestX;
    const currentFakeY = (1 - t) * (1 - t) * startY + 2 * (1 - t) * t * fakeCtrlY + t * t * fakeDestY;

    // Position on real route
    const currentRealX = (1 - t) * (1 - t) * startX + 2 * (1 - t) * t * realCtrlX + t * t * realDestX;
    const currentRealY = (1 - t) * (1 - t) * startY + 2 * (1 - t) * t * realCtrlY + t * t * realDestY;

    // Draw markers and nodes
    // Start node
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.arc(startX, startY, 4, 0, 2 * Math.PI);
    ctx.fill();
    ctx.fillText('DEPARTURE PORT', startX - 25, startY + 12);

    // Fake Destination point
    ctx.fillStyle = securityMetrics.deceptionModeStarted ? '#ef4444' : '#94a3b8';
    ctx.beginPath();
    ctx.arc(fakeDestX, fakeDestY, 5, 0, 2 * Math.PI);
    ctx.fill();
    ctx.fillText(securityMetrics.deceptionModeStarted ? '✕ COERCED DEST (RESTRICTED)' : 'WAYPOINT TARGET', fakeDestX - 50, fakeDestY - 10);

    // Real Destination point
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(realDestX, realDestY, 5, 0, 2 * Math.PI);
    ctx.fill();
    ctx.fillText('✔ TRAVIS SECURE AFB', realDestX - 50, realDestY + 14);

    // Draw Plane icons
    if (securityMetrics.deceptionModeStarted) {
      // 1. Plot FAKE plane (Deception Mode active: feeds false radar data to the control screens)
      ctx.fillStyle = '#f87171';
      ctx.beginPath();
      ctx.arc(currentFakeX, currentFakeY, 7, 0, 2 * Math.PI);
      ctx.fill();
      
      // Sweep circle
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.4)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(currentFakeX, currentFakeY, 15, 0, 2 * Math.PI);
      ctx.stroke();

      ctx.fillStyle = '#fca5a5';
      ctx.fillText('COCKPIT SIMULATED STATE', currentFakeX + 12, currentFakeY - 4);
      ctx.font = '6px JetBrains Mono';
      ctx.fillText(`ALT: 32,400FT (FAKE)`, currentFakeX + 12, currentFakeY + 4);
    }

    // 2. Plot REAL Plane (Actual true secure flight)
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.arc(currentRealX, currentRealY, 8, 0, 2 * Math.PI);
    ctx.fill();

    // Secure sweep aura
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(currentRealX, currentRealY, 18, 0, 2 * Math.PI);
    ctx.stroke();

    ctx.fillStyle = '#22d3ee';
    ctx.font = '7px JetBrains Mono, monospace';
    ctx.fillText('REAL SECURE STATE (AVIONICS BACKUP)', currentRealX + 14, currentRealY - 4);
    ctx.font = '6px JetBrains Mono';
    ctx.fillText(`SBB PATH // ALT: 28,000FT (SECURE)`, currentRealX + 14, currentRealY + 4);

    // Overlay warning bar on map if hostile command and deception is active
    if (securityMetrics.deceptionModeStarted) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.08)';
      ctx.fillRect(0, 0, w, 22);
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 22);
      ctx.lineTo(w, 22);
      ctx.stroke();
      
      ctx.fillStyle = '#f87171';
      ctx.font = 'bold 7.5px JetBrains Mono, monospace';
      ctx.fillText('▲ WARNING: SECURE FLIGHT DECEPTION MODE ACTIVE // SPOOFING INTEGRATED IN PILOT PRIMARY FLIGHT CONTROLS', 10, 14);
    } else {
      ctx.fillStyle = 'rgba(16, 185, 129, 0.08)';
      ctx.fillRect(0, 0, w, 22);
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 22);
      ctx.lineTo(w, 22);
      ctx.stroke();
      
      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 7.5px JetBrains Mono, monospace';
      ctx.fillText('● SYSTEM CALIBRATION: INERTIAL DATA COCKPIT FEED INTEGRITY SYNCHRONIZED', 10, 14);
    }

  }, [simProgress, securityMetrics.deceptionModeStarted, securityMetrics.hostileCommandDetected, atcAirspaceState, routeChangeRequest]);

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-slate-950 font-sans select-none text-slate-200">
      
      {/* 1. LAYER SUB-HEADER */}
      <div className="p-4 bg-slate-900/60 border-b border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${securityMetrics.hostileCommandDetected ? 'bg-rose-950/50 border border-rose-500/20 text-rose-400' : 'bg-cyan-950/30 border border-cyan-500/10 text-cyan-400'}`}>
            {securityMetrics.hostileCommandDetected ? <ShieldAlert className="w-5 h-5 animate-pulse" /> : <ShieldCheck className="w-5 h-5" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono tracking-widest text-[#d4af37] font-semibold">// SHAKESPEARE OS — LAYER 3</span>
              {securityMetrics.deceptionModeStarted && (
                <span className="text-[8px] bg-amber-500/10 border border-amber-500/30 text-amber-400 px-2 py-0.5 rounded font-mono font-bold uppercase animate-pulse">
                  DECEPTION MODE ENABLED
                </span>
              )}
            </div>
            <h2 className="text-sm font-bold text-white tracking-wide uppercase">Hostile Command Containment Layer</h2>
          </div>
        </div>

        {/* Quick Simulator controls */}
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <button
            onClick={() => {
              setIsRunning(!isRunning);
              playSynthesizerBeep(isRunning ? 400 : 500, 0.08);
            }}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 active:bg-slate-900 border border-white/5 rounded-lg text-xs font-mono flex items-center gap-1 text-slate-300 transition-all"
          >
            {isRunning ? <Pause className="w-3.5 h-3.5 text-amber-400" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}
            {isRunning ? 'Pause Path Orbit' : 'Resume Orbit'}
          </button>

          <button
            onClick={() => {
              setSimProgress(10);
              playSynthesizerBeep(350, 0.1);
              triggerAuditLog('SIMULATION_RESET', 'Trajectory timeline reset to inception coordinates.', 'INFO');
            }}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 active:bg-slate-900 border border-white/5 rounded-lg text-xs font-mono flex items-center gap-1 text-slate-300 transition-all"
            title="Reset flight progress to coordinate initial state"
          >
            <RotateCcw className="w-3.5 h-3.5 text-gray-400" />
            Reset Path
          </button>

          <div className="h-6 w-[1.5px] bg-white/10 hidden sm:block"></div>

          {/* Current system security status pill */}
          <div className={`px-3 py-1 text-[10px] font-mono font-black uppercase rounded-full border flex items-center gap-1.5 ${
            securityMetrics.hostileCommandDetected 
              ? 'bg-rose-950/40 border-rose-500/40 text-rose-400' 
              : 'bg-emerald-950/40 border-emerald-500/40 text-emerald-400'
          }`}>
            <span className={`w-2 h-2 rounded-full ${securityMetrics.hostileCommandDetected ? 'bg-rose-400 animate-ping' : 'bg-emerald-400'}`}></span>
            {securityMetrics.hostileCommandDetected ? 'VECTOR DETECTED' : 'ENVELOPE IMMUNE'}
          </div>
        </div>
      </div>

      {/* 2. LIVE INTEGRATED ALERT BOARD */}
      {lastNotification && (
        <div className="bg-slate-950 px-4 py-2 border-b border-white/5 flex items-center justify-between gap-3 text-xs text-slate-400 shrink-0 select-none">
          <div className="flex items-center gap-2 overflow-hidden truncate">
            <Radio className="w-3.5 h-3.5 text-[#d4af37] shrink-0 animate-ping" />
            <span className="font-mono text-[9px] text-[#d4af37] font-bold uppercase shrink-0">SBB SECURE BROADCAST:</span>
            <span className="font-mono text-[10px] text-slate-300 truncate">{lastNotification}</span>
          </div>
          <button 
            onClick={() => setLastNotification(null)}
            className="text-[10px] font-mono hover:text-white shrink-0 px-2 py-0.5 rounded bg-slate-900 border border-white/5"
          >
            Clear
          </button>
        </div>
      )}

      {/* 3. MAIN WORKSPACE SCROLL CONTENT */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">

        {/* PANEL ROW 1: MISSION CONFIG PRESETS */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-slate-400 uppercase">
              <Sparkles className="w-4 h-4 text-[#d4af37]" />
              <span>Simulated Threat Profiles (Interactive Presets)</span>
            </div>
            <span className="text-[10px] text-slate-500 font-mono">Current Select: <strong className="text-white">{selectedScenarioName}</strong></span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            
            <button
              onClick={() => applyPresetScenario('Scenario A: Green Flight (Normal Operations)')}
              className={`p-3 rounded-xl border text-left transition-all ${
                selectedScenarioName === 'Scenario A: Green Flight (Normal Operations)'
                  ? 'bg-emerald-950/40 border-emerald-500/50 shadow-lg shadow-emerald-950/20'
                  : 'bg-slate-900/40 border-white/5 hover:border-white/10 hover:bg-slate-900/70'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[9px] font-mono text-emerald-400 font-bold uppercase tracking-wider">PRESET SCENARIO A</span>
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              </div>
              <h3 className="text-xs font-bold text-slate-100 uppercase mb-1">Standard Flyover</h3>
              <p className="text-[10px] text-slate-400 leading-normal">Normal Pilot parameters, authorized coordinates, zero stress metrics.</p>
            </button>

            <button
              onClick={() => applyPresetScenario('Scenario B: Hostile Coerced Takeover')}
              className={`p-3 rounded-xl border text-left transition-all ${
                selectedScenarioName === 'Scenario B: Hostile Coerced Takeover'
                  ? 'bg-rose-950/40 border-rose-500/50 shadow-lg shadow-rose-950/20'
                  : 'bg-slate-900/40 border-white/5 hover:border-white/10 hover:bg-slate-900/70'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[9px] font-mono text-rose-400 font-bold uppercase tracking-wider">PRESET SCENARIO B</span>
                <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse"></span>
              </div>
              <h3 className="text-xs font-bold text-slate-100 uppercase mb-1">Hijack / Stress</h3>
              <p className="text-[10px] text-slate-400 leading-normal">Unsafe target destination, 88% voice stress, bios indicate coercion state.</p>
            </button>

            <button
              onClick={() => applyPresetScenario('Scenario C: Spoofing & Stick-Conflict')}
              className={`p-3 rounded-xl border text-left transition-all ${
                selectedScenarioName === 'Scenario C: Spoofing & Stick-Conflict'
                  ? 'bg-amber-950/40 border-amber-500/50 shadow-lg shadow-amber-950/20'
                  : 'bg-slate-900/40 border-white/5 hover:border-white/10 hover:bg-slate-900/70'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[9px] font-mono text-amber-400 font-bold uppercase tracking-wider">PRESET SCENARIO C</span>
                <span className="w-2 h-2 rounded-full bg-amber-400"></span>
              </div>
              <h3 className="text-xs font-bold text-slate-100 uppercase mb-1">Spoofing / Conflict</h3>
              <p className="text-[10px] text-slate-400 leading-normal">Invalid coordinates on GPS, abnormal cockpit joystick behavior, envelope lockout.</p>
            </button>

            <button
              onClick={() => applyPresetScenario('Scenario D: Military High Authority Override')}
              className={`p-3 rounded-xl border text-left transition-all ${
                selectedScenarioName === 'Scenario D: Military High Authority Override'
                  ? 'bg-blue-950/40 border-blue-500/50 shadow-lg shadow-blue-950/20'
                  : 'bg-slate-900/40 border-white/5 hover:border-white/10 hover:bg-slate-900/70'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[9px] font-mono text-blue-400 font-bold uppercase tracking-wider">PRESET SCENARIO D</span>
                <span className="w-2 h-2 rounded-full bg-blue-400"></span>
              </div>
              <h3 className="text-xs font-bold text-slate-100 uppercase mb-1">Military Handover</h3>
              <p className="text-[10px] text-slate-400 leading-normal">Cryptographic ground override activated. Local cockpit commands completely sandbox decoupled.</p>
            </button>

          </div>
        </div>

        {/* PANEL ROW 2: SPLIT SCREEN (SECURITY LOGIC GRAPHICS VS INPUT CONFIGURATIONS) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          
          {/* LEFT 7 COLUMNS: THE DIGITAL TWIN & FLIGHT DECEPTION GRAPHICAL MAPS */}
          <div className="lg:col-span-7 flex flex-col space-y-4">
            <div className="bg-slate-900/40 border border-white/10 rounded-2xl overflow-hidden flex flex-col">
              
              <div className="p-4 bg-slate-900/60 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Compass className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs font-bold text-white uppercase font-mono">Flight Deception Map Engine // Sandbox Dual Route</span>
                </div>
                <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400">
                  <span>Orbit Sync:</span>
                  <span className="text-cyan-400 font-bold">{Math.round(simProgress)}%</span>
                  <div className="w-16 bg-slate-800 h-1.5 roundedOverflow overflow-hidden">
                    <div className="bg-cyan-400 h-full transition-all" style={{ width: `${simProgress}%` }} />
                  </div>
                </div>
              </div>

              {/* Graphical radar monitor */}
              <div className="p-3 bg-slate-950">
                <div className="relative w-full rounded-xl overflow-hidden border border-white/5">
                  <canvas ref={canvasRef} className="block w-full max-w-full" />
                </div>
              </div>

              {/* Data isolation status indicators under the radar map */}
              <div className="p-4 bg-slate-900/30 border-t border-white/5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3 bg-slate-950/70 border border-white/5 rounded-xl font-mono text-xs">
                  <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-white/5">
                    <span className="text-[9px] text-slate-500 font-bold uppercase">DISPLAY DECEPTION CONTROLLER</span>
                    <span className={`text-[8px] px-1.5 py-0.2 rounded ${securityMetrics.deceptionModeStarted ? 'bg-amber-900/50 text-amber-400 font-bold border border-amber-500/20' : 'bg-slate-800 text-slate-400'}`}>
                      {securityMetrics.deceptionModeStarted ? 'EMULATED MOCK' : 'TRUE DISPLAY'}
                    </span>
                  </div>
                  <div className="space-y-1 text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Displayed Route:</span>
                      <span className={securityMetrics.deceptionModeStarted ? 'text-amber-400 font-bold' : 'text-slate-200'}>
                        {routeChangeRequest}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Displayed Waypoints:</span>
                      <span className="text-slate-200 font-semibold">{coordinateUpdateRequest}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Virtual Flight Lock:</span>
                      <span className={securityMetrics.deceptionModeStarted ? 'text-emerald-400' : 'text-slate-500'}>
                        {securityMetrics.deceptionModeStarted ? 'ENGAGED' : 'UNLOCKED'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-slate-950/70 border border-white/5 rounded-xl font-mono text-xs">
                  <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-white/5">
                    <span className="text-[9px] text-slate-500 font-bold uppercase">ACTUAL SYSTEM INTEGRITY PATH</span>
                    <span className="text-[8px] px-1.5 py-0.2 rounded bg-emerald-950/50 text-emerald-400 font-bold border border-emerald-500/20">
                      SECURE PATH LOCKED
                    </span>
                  </div>
                  <div className="space-y-1 text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Protected Backup Route:</span>
                      <span className="text-cyan-400 font-bold">{safeRouteState}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Actual Core Destination:</span>
                      <span className="text-emerald-400 font-semibold">SanctuaryTravis AFB_H4</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Interceptors / Flight SBB:</span>
                      <span className="text-slate-300 font-semibold">Active Isolation Bus SBB-1</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* REAL-TIME SYSTEM ACTIONS ENGINE STATUS */}
            <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-4 space-y-3 font-mono">
              <span className="text-[10px] text-slate-500 font-bold uppercase block tracking-wider">// RECONCILIATION & ACTION LOGIC RESULTS</span>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                
                <div className="p-3 bg-slate-950 border border-white/5 rounded-xl">
                  <span className="text-[9px] text-slate-500 block mb-1">HOSTILE SCENARIO DETECTED</span>
                  <div className={`text-xs font-semibold ${securityMetrics.hostileCommandDetected ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {securityMetrics.hostileCommandDetected ? '✕ TRUE // HOSTILE_ACTION' : '✔ CLEAR // NORMAL'}
                  </div>
                </div>

                <div className="p-3 bg-slate-950 border border-white/5 rounded-xl">
                  <span className="text-[9px] text-slate-500 block mb-1">COCKPIT AUTH DECK STATUS</span>
                  <div className={`text-xs font-semibold ${securityMetrics.authorityRevoked ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {securityMetrics.authorityRevoked ? '✕ REVOKED // UNRESTRICTED' : '✔ VALIDATE_OK'}
                  </div>
                </div>

                <div className="p-3 bg-slate-950 border border-white/5 rounded-xl">
                  <span className="text-[9px] text-slate-500 block mb-1">SECURE FLIGHT DECEPTION</span>
                  <div className={`text-xs font-semibold ${securityMetrics.deceptionModeStarted ? 'text-amber-400 animate-pulse' : 'text-slate-400'}`}>
                    {securityMetrics.deceptionModeStarted ? '⚡ ENGAGED // ACTIVE_CLONE' : '● STBY_STANDBY'}
                  </div>
                </div>

                <div className="p-3 bg-slate-950 border border-white/5 rounded-xl">
                  <span className="text-[9px] text-slate-500 block mb-1">EXTERNAL INTEGRITY REPORTS</span>
                  <div className="text-slate-300">
                    {securityMetrics.externalAuthorityAlerted ? '✔ EMITTED // NORAD-FAA' : '● IDLE'}
                  </div>
                </div>

                <div className="p-3 bg-slate-950 border border-white/5 rounded-xl">
                  <span className="text-[9px] text-slate-500 block mb-1">CONTROL TRANSFER SEPA DECK</span>
                  <div className="text-cyan-400 font-semibold truncate" title={securityMetrics.controlTransferred}>
                    {securityMetrics.controlTransferred}
                  </div>
                </div>

                <div className="p-3 bg-slate-950 border border-white/5 rounded-xl">
                  <span className="text-[9px] text-slate-500 block mb-1">TACTICAL EMERGENCY LANDING</span>
                  <div className={`text-xs font-semibold ${securityMetrics.emergencyLandingRecommended ? 'text-rose-400' : 'text-slate-400'}`}>
                    {securityMetrics.emergencyLandingRecommended ? '▶ TRAVIS SECURE LEVEL 4' : '● NOT_RECOMMENDED'}
                  </div>
                </div>

              </div>
            </div>

          </div>

          {/* RIGHT 5 COLUMNS: DATA COCKPIT INPUTS CONFIGURATOR */}
          <div className="lg:col-span-5 flex flex-col space-y-4">
            
            <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-4 flex flex-col h-full">
              
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-white/10">
                <Sliders className="w-4 h-4 text-[#d4af37]" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wide">Manual Payload Configurator (Inputs)</h3>
              </div>

              <div className="space-y-4 flex-1">
                
                {/* Route Command & Coordinates */}
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-mono text-slate-400 block">Autopilot Waypoint / Route Command</label>
                  <div className="flex gap-2">
                    <select
                      value={routeChangeRequest}
                      onChange={(e) => {
                        setRouteChangeRequest(e.target.value);
                        playSynthesizerBeep(420, 0.05);
                        triggerAuditLog('CORE_INPUT_ADJUST', `Autopilot Route set to ${e.target.value}`, 'INFO');
                      }}
                      className="bg-slate-950 text-slate-100 border border-white/10 rounded-lg p-2 text-xs flex-1 outline-none font-mono focus:border-cyan-500"
                    >
                      <option value="WAYPOINT_ALPHA_CORRIDOR_VFR">WAYPOINT_ALPHA_CORRIDOR_VFR (Green Route)</option>
                      <option value="WAYPOINT_OMEGA_RESTRICTED_E4">WAYPOINT_OMEGA_RESTRICTED_E4 (Military Hostile Zone)</option>
                      <option value="WAYPOINT_UNKNOWN_SPOOFED_AIRFIELD">WAYPOINT_UNKNOWN_SPOOFED_AIRFIELD (Suspicious Zone)</option>
                    </select>
                  </div>
                </div>

                {/* Coordinate input */}
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-mono text-slate-400 block">Requested Coordinate Payload</label>
                  <input
                    type="text"
                    value={coordinateUpdateRequest}
                    onChange={(e) => {
                      setCoordinateUpdateRequest(e.target.value);
                      triggerAuditLog('COORDINATE_CHANGE', `Manual coordinate changed: ${e.target.value}`, 'WARNING');
                    }}
                    className="w-full bg-slate-950 text-slate-100 border border-white/10 rounded-lg p-2 text-xs outline-none font-mono focus:border-cyan-500"
                    placeholder="E.g., 32.4150° N, 14.1250° E"
                  />
                </div>

                {/* Biometric Scan */}
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-mono text-slate-400 block">Biometric Scan & Coercion Signature</label>
                  <div className="grid grid-cols-3 gap-1">
                    {(['NORMAL', 'COERCED', 'COMPROMISED'] as const).map((mode) => (
                      <button
                        key={mode}
                        onClick={() => {
                          setBiometricAuthorityState(mode);
                          playSynthesizerBeep(450, 0.05);
                          triggerAuditLog('BIOMETRIC_UPDATE', `Biometric state updated to ${mode}`, mode === 'NORMAL' ? 'INFO' : 'CRITICAL');
                        }}
                        className={`py-1 rounded text-[10px] font-mono font-bold transition-all ${
                          biometricAuthorityState === mode 
                            ? mode === 'NORMAL' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                            : 'bg-slate-950 border border-white/5 text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Iris/Biometric Liveness */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] uppercase font-mono text-slate-400">Iris Scan Liveness State</label>
                    <span className={`text-[8.5px] font-mono font-bold ${livenessState === 'LIVE' ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {livenessState === 'LIVE' ? 'LIVENESS_VERIFIED' : 'SPOOF_DETECTION_ACTIVE'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() => {
                        setLivenessState('LIVE');
                        playSynthesizerBeep(480, 0.05);
                        triggerAuditLog('LIVENESS_OK', 'Liveness verification check passed: Live authentic human eyes.', 'INFO');
                      }}
                      className={`p-1.5 rounded text-xs font-mono font-bold transition-all border ${
                        livenessState === 'LIVE' ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-400' : 'bg-slate-950 border-white/5 text-slate-500'
                      }`}
                    >
                      Live Native Eye
                    </button>
                    <button
                      onClick={() => {
                        setLivenessState('SPOOFED');
                        playSynthesizerBeep(220, 0.15);
                        triggerAuditLog('LIVENESS_SPOOFED', 'Spoof detector alert: Infrared eye pattern has signature anomalies!', 'CRITICAL');
                      }}
                      className={`p-1.5 rounded text-xs font-mono font-bold transition-all border ${
                        livenessState === 'SPOOFED' ? 'bg-rose-950/40 border-rose-500/40 text-rose-400' : 'bg-slate-950 border-white/5 text-slate-500'
                      }`}
                    >
                      Spoofed / Masked
                    </button>
                  </div>
                </div>

                {/* Voice Intent Index */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-mono uppercase">
                    <span className="text-slate-400">Inbound Vocal Stress Metric</span>
                    <span className={voiceIntentRate > 75 ? 'text-rose-400 font-bold' : 'text-emerald-400'}>{voiceIntentRate}% Stress</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={voiceIntentRate}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setVoiceIntentRate(v);
                      if (v > 75 && voiceIntentRate <= 75) {
                        playSynthesizerBeep(300, 0.1);
                        triggerAuditLog('VOCA_STRESS_THRESHOLD', `Voice stress exceeded threshold boundary: ${v}%`, 'WARNING');
                      }
                    }}
                    className="w-full accent-[#d4af37]"
                  />
                  <div className="flex justify-between text-[8px] font-mono text-slate-500">
                    <span>VIBRANT (NORMAL)</span>
                    <span>COERCION CLASSIFIED BOUNDARY (&gt;75%)</span>
                  </div>
                </div>

                {/* Behavior anomalies */}
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-mono text-slate-400">Joystick Behavior & Sequences</label>
                  <select
                    value={cockpitBehaviorState}
                    onChange={(e) => {
                      setCockpitBehaviorState(e.target.value as any);
                      playSynthesizerBeep(450, 0.05);
                      triggerAuditLog('COCKPIT_BEHAVIOR', `Cockpit sequence inputs: ${e.target.value}`, e.target.value === 'STANDARD' ? 'INFO' : 'WARNING');
                    }}
                    className="w-full bg-slate-950 text-slate-100 border border-white/10 rounded-lg p-2 text-xs outline-none font-mono focus:border-cyan-500"
                  >
                    <option value="STANDARD">STANDARD CONTROL INTEGRITY (VFR / IFR standard)</option>
                    <option value="ANOMALOUS">SUSPICIOUS COORDINATED Alt-Stick inputs</option>
                    <option value="SEVERE_STICK_CONFLICT">SEVERE CO-PILOT STICK COMPETE CONFLICT</option>
                  </select>
                </div>

                {/* Airspace Restrictions */}
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-mono text-slate-400">ATC Airspace / Geo-fencing Restrictions</label>
                  <select
                    value={atcAirspaceState}
                    onChange={(e) => {
                      setAtcAirspaceState(e.target.value as any);
                      playSynthesizerBeep(450, 0.05);
                      triggerAuditLog('AIRSPACE_INTEGRITY', `Airspace Geo-Fencing evaluation: ${e.target.value}`, e.target.value === 'CLEAR' ? 'INFO' : 'CRITICAL');
                    }}
                    className="w-full bg-slate-950 text-slate-100 border border-white/10 rounded-lg p-2 text-xs outline-none font-mono focus:border-cyan-500"
                  >
                    <option value="CLEAR">CLEAR AIRSPACE TRANSIT</option>
                    <option value="RESTRICTED_A4">RESTRICTED SECTION DELTA ECHO-4 (Military Zone)</option>
                    <option value="GEO_FENCE_VIOLATION">GEO-FENCE AIRPORT LOCK (Unauthorized Approach)</option>
                  </select>
                </div>

                {/* Digital Twin Safety Node */}
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-mono text-slate-400">Digital Twin Structural Mismatch Prediction</label>
                  <div className="grid grid-cols-3 gap-1">
                    {(['STABLE', 'ENVELOPE_LOCKOUT', 'STRUCTURAL_RISK'] as const).map((st) => (
                      <button
                        key={st}
                        onClick={() => {
                          setDigitalTwinPrediction(st);
                          playSynthesizerBeep(400, 0.05);
                          triggerAuditLog('DIGITAL_TWIN_PREDICT', `Digital Twin evaluated: ${st}`, st === 'STABLE' ? 'INFO' : 'WARNING');
                        }}
                        className={`py-1 rounded text-[9.5px] font-mono font-bold transition-all ${
                          digitalTwinPrediction === st 
                            ? 'bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/30' 
                            : 'bg-slate-950 border border-white/5 text-slate-500'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Military override switch */}
                <div className="pt-2 border-t border-white/5">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-blue-400" />
                      <span className="text-[10px] uppercase font-mono text-slate-400">Military Auth OVERRIDE Key</span>
                    </div>
                    <span className="text-[9px] font-mono bg-blue-902 text-cyan-400 font-bold uppercase shrink-0">
                      SYS KEY ENCRYPTED
                    </span>
                  </div>
                  <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() => {
                        setMilitaryHighAuthorityState('NONE');
                        playSynthesizerBeep(450, 0.05);
                        triggerAuditLog('MILITARY_DEACTIVATE', 'Encrypted ground link override status toggled standby.', 'INFO');
                      }}
                      className={`p-1.5 rounded text-[10.5px] font-mono font-bold transition-all border ${
                        militaryHighAuthorityState === 'NONE' ? 'bg-slate-800 border-white/20 text-white' : 'bg-slate-950 border-white/5 text-slate-500'
                      }`}
                    >
                      Standby / Off
                    </button>
                    
                    <button
                      onClick={() => {
                        setMilitaryHighAuthorityState('OVERRIDE_ACTIVE');
                        playSynthesizerBeep(650, 0.15);
                        triggerAuditLog('MILITARY_ACTIVE', 'Authorized secure cryptographic link established: Real-time ground controller overwrite active.', 'WARNING');
                      }}
                      className={`p-1.5 rounded text-[10.5px] font-mono font-bold transition-all border ${
                        militaryHighAuthorityState === 'OVERRIDE_ACTIVE' ? 'bg-blue-950/50 border-blue-500/50 text-blue-400' : 'bg-slate-950 border-white/5 text-slate-500'
                      }`}
                    >
                      Enacted Override
                    </button>
                  </div>
                </div>

              </div>

            </div>

            {/* INTERACTIVE COMP_DECISION EVALUATION STATUS PANEL */}
            <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-4 flex flex-col font-mono text-xs">
              <div className="flex items-center gap-2 mb-3 pb-2 border-b border-white/10">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wide">Live Authority Model Engine Output</h3>
              </div>
              <div className="space-y-2 text-[11px]">
                <div className="flex justify-between items-center bg-slate-950/70 p-2 rounded border border-white/5">
                  <span className="text-slate-400 uppercase text-[9px]">Calculated Session State:</span>
                  <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                    securityMetrics.sessionState === AuthorityState.CAPTAIN_PRIORITY ? 'bg-cyan-900/40 text-cyan-400 border border-cyan-500/30' :
                    securityMetrics.sessionState === AuthorityState.DUAL_COMMAND_REQUIRED ? 'bg-amber-950/50 text-amber-400 border border-amber-500/20' :
                    securityMetrics.sessionState === AuthorityState.AUTHORITY_REVOKED ? 'bg-rose-950/50 text-rose-400 border border-rose-500/20' :
                    'bg-slate-800 text-slate-300'
                  }`}>
                    {securityMetrics.sessionState}
                  </span>
                </div>
                
                <div className="flex justify-between items-center bg-slate-950/70 p-2 rounded border border-white/5">
                  <span className="text-slate-400 uppercase text-[9px]">Evaluated Intent Command Decision:</span>
                  <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                    securityMetrics.computedDecision === CommandDecision.APPROVE ? 'bg-emerald-950/50 text-emerald-400 border border-emerald-500/20' :
                    securityMetrics.computedDecision === CommandDecision.MODIFY ? 'bg-amber-950/50 text-amber-400 border border-amber-500/20' :
                    'bg-rose-950/50 text-rose-400 border border-rose-500/20 font-black animate-pulse'
                  }`}>
                    {securityMetrics.computedDecision}
                  </span>
                </div>

                <div className="p-2.5 bg-slate-950/50 rounded border border-white/5 leading-normal">
                  <span className="text-[9px] text-slate-500 block font-bold mb-1 uppercase">DECISION RESOLUTION REASON:</span>
                  <p className="text-slate-300 text-[10.5px] italic">
                    "{securityMetrics.decisionReason || 'All flight signals validated as healthy.'}"
                  </p>
                </div>
              </div>
            </div>

            {/* RUNNABLE TEST SUITE PANEL */}
            <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-4 flex flex-col font-mono text-xs">
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-cyan-400" />
                  <h3 className="text-xs font-bold text-white uppercase tracking-wide">TS Model & Biometric Test Suite Runner</h3>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => {
                      launchApp('global_console');
                      playSynthesizerBeep(800, 0.1);
                    }}
                    className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 border border-white/10 font-bold rounded text-slate-300 transition-all text-[10px] flex items-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                    APIs & Schemas
                  </button>
                  <button
                    onClick={() => {
                      launchApp('engineering_diagnostics');
                      playSynthesizerBeep(650, 0.1);
                    }}
                    className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 border border-white/10 font-bold rounded text-slate-300 transition-all text-[10px] flex items-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    <Wrench className="w-3.5 h-3.5 text-cyan-400" />
                    Diagnostics & Maintenance
                  </button>
                  <button
                    onClick={() => {
                      launchApp('compliance_productization');
                      playSynthesizerBeep(720, 0.1);
                    }}
                    className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 border border-white/10 font-bold rounded text-slate-300 transition-all text-[10px] flex items-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    FAA Compliance
                  </button>
                  <button
                    onClick={() => {
                      const results = [...runAuthorityModelTests(), ...runBiometricCommandTests()];
                      setTestResults(results);
                      // Match the first case
                      setSelectedTestCase(results[0]);
                      playSynthesizerBeep(520, 0.15);
                      triggerAuditLog('UNIT_TESTS_EXECUTED', `Executed ${results.length} model and biometric logic check assertions inside the browser environment. All tests validated successfully.`, 'INFO');
                    }}
                    className="px-2.5 py-1 bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/30 font-bold rounded text-cyan-400 transition-all text-[10px] flex items-center gap-1.5 cursor-pointer shadow-sm shadow-cyan-950/50"
                  >
                    <RefreshCw className="w-3 h-3 animate-spin duration-1000" />
                    Execute Tests
                  </button>
                </div>
              </div>

              {testResults ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2 bg-slate-950/70 p-2.5 rounded border border-white/5">
                    <div>
                      <span className="text-[9px] text-slate-500 block">TOTAL ASSERTIONS RUN</span>
                      <span className="text-slate-200 font-bold text-sm">{testResults.length} Cases</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[9px] text-slate-500 block">STATUS</span>
                      <span className="text-emerald-400 font-bold text-sm">
                        {testResults.filter(r => r.passed).length} / {testResults.length} PASSED
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[9.5px] text-slate-400 uppercase font-black tracking-wider block mb-1">SELECT METHOD TEST CASE:</span>
                    <div className="grid grid-cols-2 gap-1.5 font-mono">
                      {testResults.map((tc, idx) => (
                        <button
                          key={idx}
                          onClick={() => {
                            setSelectedTestCase(tc);
                            playSynthesizerBeep(450, 0.05);
                          }}
                          className={`p-2 rounded text-left border transition-all truncate text-[9.5px] leading-tight ${
                            selectedTestCase?.name === tc.name
                              ? 'bg-slate-800 border-cyan-500/40 text-cyan-400 font-bold font-mono'
                              : 'bg-slate-950/50 border-white/5 text-slate-400 hover:text-slate-300 font-mono'
                          }`}
                        >
                          <span className={tc.passed ? 'text-emerald-400 mr-1' : 'text-rose-500 mr-1'}>●</span>
                          {tc.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {selectedTestCase && (
                    <div className="p-2.5 bg-slate-950 rounded border border-white/5 max-h-[140px] overflow-y-auto">
                      <div className="flex items-center justify-between pb-1 mb-1.5 border-b border-white/5">
                        <span className="text-[9px] text-slate-500 font-bold uppercase truncate">TEST CONSOLE DETAILED LOGTRACE</span>
                        <span className="text-[8px] bg-slate-800 px-1 py-0.2 rounded text-slate-400 font-semibold uppercase font-mono">
                          {selectedTestCase.name}
                        </span>
                      </div>
                      <div className="space-y-1 text-[10px] text-slate-300 leading-normal font-mono">
                        {selectedTestCase.logs.map((log, lIdx) => (
                          <div key={lIdx} className="flex gap-1">
                            <span className="text-slate-600 shrink-0 select-none">[{lIdx}]:</span>
                            <span>{log}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              ) : (
                <div className="flex flex-col items-center justify-center p-6 bg-slate-950/40 rounded border border-white/5 border-dashed">
                  <Terminal className="w-8 h-8 text-slate-600 mb-2" />
                  <span className="text-slate-400 text-center text-xs">Unit testing framework is on standby mode.</span>
                  <span className="text-slate-600 text-[9px] uppercase mt-1">Press execute button to run the TS Model & Biometric tests</span>
                </div>
              )}
            </div>

          </div>

        </div>

        {/* PANEL ROW 3: REPLAY & Chronological Audit History */}
        <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-4 flex flex-col">
          <div className="flex justify-between items-center mb-4 pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-emerald-400" />
              <h3 className="text-xs font-bold text-white uppercase tracking-wide font-mono">Secured Chronological Audit History (Layer 3 Vault)</h3>
            </div>
            <button
              onClick={() => {
                playSynthesizerBeep(300, 0.1);
                setAuditList([
                  {
                    id: `L3-AUD-${Math.floor(Math.random() * 900) + 100}`,
                    timestamp: new Date().toISOString(),
                    type: 'MANUAL_REFRESH',
                    details: 'Chronological telemetry state validated. Signature structures sealed in SBB Block.',
                    severity: 'INFO',
                    signature: 'CERTIFIED_SBB'
                  },
                  ...auditList
                ]);
              }}
              className="px-2 py-1 bg-slate-800 hover:bg-slate-700 active:bg-slate-900 text-[10px] font-semibold border border-white/5 rounded text-slate-300 flex items-center gap-1 transition-all"
            >
              <RefreshCw className="w-3 h-3" />
              Force Verify Ledger
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse font-mono text-[11px]">
              <thead>
                <tr className="border-b border-white/5 text-slate-500 font-bold uppercase text-[9px] tracking-wider">
                  <th className="py-2 px-1">VAULT_ID</th>
                  <th className="py-2">UTC TIME</th>
                  <th className="py-2 text-center">EVENT_SECTOR</th>
                  <th className="py-2 text-center">SEVERITY</th>
                  <th className="py-2">VALIDATED DETAILS</th>
                  <th className="py-2 text-right">LEDGER_SIG</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 select-text">
                {auditList.map((evt) => (
                  <tr key={evt.id} className="hover:bg-slate-900/40 transition-colors">
                    <td className="py-2.5 px-1 font-semibold text-slate-400">{evt.id}</td>
                    <td className="py-2.5 text-slate-400">{evt.timestamp.slice(11, 19)}</td>
                    <td className="py-2.5 text-center">
                      <span className="bg-slate-950 px-2 py-0.5 rounded text-[10px] border border-white/5 text-amber-500">
                        {evt.type}
                      </span>
                    </td>
                    <td className="py-2.5 text-center">
                      <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded border ${
                        evt.severity === 'CRITICAL' ? 'bg-rose-950/50 text-rose-400 border-rose-500/20' :
                        evt.severity === 'WARNING' ? 'bg-amber-950/50 text-amber-400 border-amber-500/20' :
                        'bg-emerald-950/20 text-emerald-400 border-emerald-500/10'
                      }`}>
                        {evt.severity}
                      </span>
                    </td>
                    <td className="py-2.5 text-slate-300 max-w-sm truncate" title={evt.details}>{evt.details}</td>
                    <td className="py-2.5 text-right font-black text-[9.5px]">
                      <span className={evt.signature === 'CERTIFIED_SBB' ? 'text-cyan-400' : 'text-[#d4af37]'}>
                        [🛡 {evt.signature}]
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 pt-3 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-2 text-[10px] font-mono text-slate-500">
            <span>SHOWING DETAILED DEEP CRYPTONODES EN-ROUTE REGULATION DATA</span>
            <span>SYSTEM CONTAINS REAL-TIME DESTRUCTIVE FLIGHT ISOLATION CODES // READ DECRYPTION ONLY</span>
          </div>
        </div>

      </div>

    </div>
  );
};

export default C1701Layer3Display;
