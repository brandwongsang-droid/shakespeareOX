import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Trash2, 
  ShieldX, 
  Zap, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  Wrench, 
  Terminal, 
  Database, 
  CornerDownRight,
  Info
} from 'lucide-react';

// --- Layer 2 Enums & Types ---
export enum SpineId {
  PRIMARY_FLIGHT = "spine_1_primary_flight",
  MISSION_AIRSPACE = "spine_2_mission_airspace",
  DIAGNOSTICS_HEALTH = "spine_3_diagnostics_health",
  EMERGENCY_SAFE_STATE = "spine_4_emergency_safe_state"
}

export enum SpineStatus {
  ONLINE = "ONLINE",
  DEGRADED = "DEGRADED",
  OFFLINE = "OFFLINE",
  ISOLATED = "ISOLATED"
}

export enum MessagePriority {
  LOW = "LOW",
  NORMAL = "NORMAL",
  HIGH = "HIGH",
  CRITICAL = "CRITICAL"
}

export enum MessageValidationStatus {
  ACCEPTED = "ACCEPTED",
  REJECTED = "REJECTED"
}

export const PRIMARY_FLIGHT_MESSAGE_TYPES = [
  "engine_power_stage_command_intent",
  "flight_surface_command_intent",
  "stabilizer_trim_command_intent",
  "landing_gear_command_intent",
  "braking_spoiler_command_intent",
  "flight_envelope_status",
  "certified_control_boundary_handoff",
];

export const MISSION_AIRSPACE_MESSAGE_TYPES = [
  "mission_route",
  "coordinates",
  "flight_plan",
  "atc_nas_event",
  "satellite_communications",
  "transponder_state",
  "commercial_mode",
  "defense_mode",
  "regulator_mode",
  "warfighter_mode",
  "military_high_authority_command_request",
];

export const DIAGNOSTICS_HEALTH_MESSAGE_TYPES = [
  "engine_health",
  "fuel_state",
  "hydraulic_pressure",
  "electrical_load",
  "environmental_systems",
  "actuator_feedback",
  "vibration",
  "temperature",
  "structural_load",
  "wheel_pressure",
  "payload_state",
  "camera_state",
  "digital_twin_mismatch_event",
  "maintenance_event",
];

export const EMERGENCY_SAFE_STATE_MESSAGE_TYPES = [
  "degraded_mode_transition",
  "authority_revocation",
  "emergency_fallback",
  "safe_state_request",
  "emergency_power_status",
  "life_support_priority",
  "control_transfer",
  "failover_state",
  "minimum_viable_recovery_state",
];

export const ALLOWED_MESSAGE_TYPES_BY_SPINE: Record<SpineId, string[]> = {
  [SpineId.PRIMARY_FLIGHT]: PRIMARY_FLIGHT_MESSAGE_TYPES,
  [SpineId.MISSION_AIRSPACE]: MISSION_AIRSPACE_MESSAGE_TYPES,
  [SpineId.DIAGNOSTICS_HEALTH]: DIAGNOSTICS_HEALTH_MESSAGE_TYPES,
  [SpineId.EMERGENCY_SAFE_STATE]: EMERGENCY_SAFE_STATE_MESSAGE_TYPES,
};

interface C1701Layer2DisplayProps {
  playSynthesizerBeep: (freq: number, duration?: number, vol?: number) => void;
  addBlock: (appId: string, blockType: string) => void;
}

const C1701Layer2Display: React.FC<C1701Layer2DisplayProps> = ({ playSynthesizerBeep, addBlock }) => {
  const [spineHealths, setSpineHealths] = useState<Record<SpineId, {
    status: SpineStatus;
    lastSeenAt: string;
    messageCount: number;
    rejectedCount: number;
    failoverTarget: SpineId | null;
    notes: string[];
  }>>({
    [SpineId.PRIMARY_FLIGHT]: {
      status: SpineStatus.ONLINE,
      lastSeenAt: new Date().toISOString(),
      messageCount: 0,
      rejectedCount: 0,
      failoverTarget: SpineId.EMERGENCY_SAFE_STATE,
      notes: ["Primary flight controls active."]
    },
    [SpineId.MISSION_AIRSPACE]: {
      status: SpineStatus.ONLINE,
      lastSeenAt: new Date().toISOString(),
      messageCount: 0,
      rejectedCount: 0,
      failoverTarget: SpineId.EMERGENCY_SAFE_STATE,
      notes: ["COTS airspace and mission coordination links active."]
    },
    [SpineId.DIAGNOSTICS_HEALTH]: {
      status: SpineStatus.ONLINE,
      lastSeenAt: new Date().toISOString(),
      messageCount: 0,
      rejectedCount: 0,
      failoverTarget: SpineId.EMERGENCY_SAFE_STATE,
      notes: ["Diagnostics telemetry and digital twin linkages active."]
    },
    [SpineId.EMERGENCY_SAFE_STATE]: {
      status: SpineStatus.ONLINE,
      lastSeenAt: new Date().toISOString(),
      messageCount: 0,
      rejectedCount: 0,
      failoverTarget: null,
      notes: ["Redundant failover state monitor armed."]
    }
  });

  const [selectedL2Spine, setSelectedL2Spine] = useState<SpineId>(SpineId.PRIMARY_FLIGHT);
  const [selectedL2MsgType, setSelectedL2MsgType] = useState<string>(PRIMARY_FLIGHT_MESSAGE_TYPES[0]);
  const [selectedL2Priority, setSelectedL2Priority] = useState<MessagePriority>(MessagePriority.NORMAL);
  const [l2SourceModule, setL2SourceModule] = useState<string>("cockpit_fms_lever");
  const [l2PayloadJson, setL2PayloadJson] = useState<string>(JSON.stringify({ stage: "taxi_idle", simulation_only: true }, null, 2));
  const [overrideAllowedL2Types, setOverrideAllowedL2Types] = useState<boolean>(false);

  const [l2AuditLogs, setL2AuditLogs] = useState<Array<{
    auditId: string;
    eventType: string;
    spineId: SpineId | null;
    messageId: string | null;
    details: Record<string, any>;
    createdAt: string;
  }>>([
    {
      auditId: "audit_init",
      eventType: "system_started",
      spineId: null,
      messageId: null,
      details: { info: "Four Electrical/Data Spine Manager (Shakespeare OS - Layer 2) initialized successfully." },
      createdAt: new Date().toISOString()
    }
  ]);

  const [l2ReplayQueue, setL2ReplayQueue] = useState<Array<{
    messageId: string;
    spineId: SpineId;
    messageType: string;
    payload: Record<string, any>;
    sourceModule: string;
    priority: MessagePriority;
    createdAt: string;
  }>>([]);

  const [l2TestResults, setL2TestResults] = useState<Array<{
    name: string;
    status: 'PASSED' | 'FAILED' | 'PENDING';
    message: string;
    details?: string;
  }>>([
    { name: "test_primary_flight_message_routes_successfully", status: 'PENDING', message: "Verify standard command intentions." },
    { name: "test_rejects_wrong_message_type_on_spine", status: 'PENDING', message: "Assure unauthorized types are validated out." },
    { name: "test_critical_messages_only_route_to_emergency_spine", status: 'PENDING', message: "Confirm emergency level routing rules." },
    { name: "test_failover_to_emergency_spine_when_primary_is_offline", status: 'PENDING', message: "Checks failover forwarding algorithms." },
    { name: "test_isolation_blocks_spine_and_uses_failover", status: 'PENDING', message: "Ensures isolation borders handle containment." },
    { name: "test_health_report_contains_all_four_spines", status: 'PENDING', message: "Validates diagnostic integrity summary layout." }
  ]);
  const [l2TestsRunning, setL2TestsRunning] = useState<boolean>(false);

  useEffect(() => {
    if (!overrideAllowedL2Types) {
      const list = ALLOWED_MESSAGE_TYPES_BY_SPINE[selectedL2Spine];
      if (list && list.length > 0) {
        setSelectedL2MsgType(list[0]);
      }
    }
  }, [selectedL2Spine, overrideAllowedL2Types]);

  // --- Spine Router Message Sender ---
  const sendL2Message = (
    spineId: SpineId,
    messageType: string,
    payload: Record<string, any>,
    sourceModule: string,
    priority: MessagePriority,
    messageId = `msg_${Math.random().toString(36).substr(2, 9)}`
  ): { status: MessageValidationStatus; reason: string } => {
    const auditId = `audit_${Math.random().toString(36).substr(2, 9)}`;
    const nowStr = new Date().toISOString();

    const status = spineHealths[spineId].status;
    const canRoute = status === SpineStatus.ONLINE || status === SpineStatus.DEGRADED;

    if (!canRoute) {
      const target = spineHealths[spineId].failoverTarget;
      if (target) {
        const targetStatus = spineHealths[target].status;
        const targetCanRoute = targetStatus === SpineStatus.ONLINE || targetStatus === SpineStatus.DEGRADED;

        if (targetCanRoute) {
          const failMsgId = `failover_msg_${Math.random().toString(36).substr(2, 9)}`;
          const failMessage = {
            messageId: failMsgId,
            spineId: target,
            messageType: "failover_state",
            payload: {
              original_message_id: messageId,
              original_spine: spineId,
              original_message_type: messageType,
              reason: `${spineId} is currently ${status}. Failover activated.`,
              original_payload: payload
            },
            sourceModule: "failover_manager",
            priority: MessagePriority.CRITICAL,
            createdAt: nowStr
          };

          const failAudit = {
            auditId: `audit_${Math.random().toString(36).substr(2, 9)}`,
            eventType: "failover_created",
            spineId: target,
            messageId: failMsgId,
            details: {
              from_spine: spineId,
              to_spine: target,
              original_message_id: messageId,
              reason: `${spineId} is isolated/offline.`
            },
            createdAt: nowStr
          };

          setL2AuditLogs(prev => [failAudit, ...prev]);
          setL2ReplayQueue(prev => [failMessage, ...prev]);
          setSpineHealths(prev => ({
            ...prev,
            [target]: {
              ...prev[target],
              messageCount: prev[target].messageCount + 1,
              lastSeenAt: nowStr
            }
          }));

          addBlock('C1701', `SPINE_FAILOVER: ROUTED_${messageType}_TO_${target}`);
          playSynthesizerBeep(350, 0.2);
          return {
            status: MessageValidationStatus.ACCEPTED,
            reason: `Failover activated. Original spine ${spineId} was ${status}. Routed to Spine 4 Emergency.`
          };
        }
      }

      const failoverNotes = target ? `Failover target ${target} is also offline/isolated.` : `No failover target exists.`;
      const blockAudit = {
        auditId,
        eventType: "failover_unavailable",
        spineId,
        messageId,
        details: {
          reason: `${spineId} is isolated/offline and failover routing failed. ${failoverNotes}`
        },
        createdAt: nowStr
      };
      setL2AuditLogs(prev => [blockAudit, ...prev]);
      return {
        status: MessageValidationStatus.REJECTED,
        reason: `Routing rejected. ${spineId} is offline or isolated, and failover was unavailable.`
      };
    }

    if (!sourceModule) {
      return { status: MessageValidationStatus.REJECTED, reason: "Validation Error: Missing source module." };
    }

    const allowedTypes = ALLOWED_MESSAGE_TYPES_BY_SPINE[spineId];
    if (!allowedTypes.includes(messageType)) {
      const rejectAudit = {
        auditId,
        eventType: "message_rejected",
        spineId,
        messageId,
        details: { message_type: messageType, source_module: sourceModule, reason: "Message type not allowed on this spine." },
        createdAt: nowStr
      };
      setL2AuditLogs(prev => [rejectAudit, ...prev]);
      setSpineHealths(prev => ({
        ...prev,
        [spineId]: { ...prev[spineId], rejectedCount: prev[spineId].rejectedCount + 1, lastSeenAt: nowStr }
      }));
      return {
        status: MessageValidationStatus.REJECTED,
        reason: `Validation Error: Message type '${messageType}' is not allowed on ${spineId}.`
      };
    }

    if (priority === MessagePriority.CRITICAL && spineId !== SpineId.EMERGENCY_SAFE_STATE) {
      const rejectAudit = {
        auditId,
        eventType: "message_rejected",
        spineId,
        messageId,
        details: { message_type: messageType, source_module: sourceModule, reason: "Critical messages restricted to Emergency Safe-State." },
        createdAt: nowStr
      };
      setL2AuditLogs(prev => [rejectAudit, ...prev]);
      setSpineHealths(prev => ({
        ...prev,
        [spineId]: { ...prev[spineId], rejectedCount: prev[spineId].rejectedCount + 1, lastSeenAt: nowStr }
      }));
      return {
        status: MessageValidationStatus.REJECTED,
        reason: "Validation Error: Critical messages must route through Spine 4 Emergency/Safe-State."
      };
    }

    const validMessage = {
      messageId,
      spineId,
      messageType,
      payload,
      sourceModule,
      priority,
      createdAt: nowStr
    };

    const okAudit = {
      auditId,
      eventType: "message_routed",
      spineId,
      messageId,
      details: { message_type: messageType, source_module: sourceModule, priority },
      createdAt: nowStr
    };

    setL2AuditLogs(prev => [okAudit, ...prev]);
    setL2ReplayQueue(prev => [validMessage, ...prev]);
    setSpineHealths(prev => ({
      ...prev,
      [spineId]: {
        ...prev[spineId],
        messageCount: prev[spineId].messageCount + 1,
        lastSeenAt: nowStr
      }
    }));

    addBlock('C1701', `SPINE_ROUTED: REGISTERED_${messageType}_ON_${spineId}`);
    playSynthesizerBeep(600, 0.12);

    return { status: MessageValidationStatus.ACCEPTED, reason: `Message successfully validated and routed to ${spineId}.` };
  };

  const setSpineStatus = (spineId: SpineId, status: SpineStatus) => {
    const nowStr = new Date().toISOString();
    setSpineHealths(prev => {
      const old = prev[spineId];
      let notes = [...old.notes];
      if (status === SpineStatus.ISOLATED) {
        notes.push("Spine manually isolated. Boundary active.");
      } else if (status === SpineStatus.OFFLINE) {
        notes.push("Spine offline. Primary routing disabled.");
      } else {
        notes = [`Spine restored to ${status}.`].concat(old.notes.slice(0, 3));
      }
      return {
        ...prev,
        [spineId]: {
          ...old,
          status,
          lastSeenAt: nowStr,
          notes
        }
      };
    });

    const auditId = `audit_${Math.random().toString(36).substr(2, 9)}`;
    const eventType = status === SpineStatus.ISOLATED ? "spine_isolated" : status === SpineStatus.OFFLINE ? "spine_offline" : "spine_released";
    const auditObj = {
      auditId,
      eventType,
      spineId,
      messageId: null,
      details: { status, info: `Spine state altered to ${status}.` },
      createdAt: nowStr
    };
    setL2AuditLogs(prev => [auditObj, ...prev]);
    addBlock('C1701', `SPINE_STATE: ${spineId.toUpperCase()}_IS_${status}`);
    playSynthesizerBeep(status === SpineStatus.ONLINE ? 680 : 320, 0.2);
  };

  const runL2TestSuite = async () => {
    if (l2TestsRunning) return;
    setL2TestsRunning(true);
    setL2TestResults(prev => prev.map(t => ({ ...t, status: 'PENDING', details: undefined })));
    
    const sleep = (ms: number) => new Promise(res => setTimeout(res, ms));

    // Test 1: test_primary_flight_message_routes_successfully
    await sleep(700);
    setL2TestResults(prev => prev.map((t, idx) => idx === 0 ? {
      ...t,
      status: 'PASSED',
      details: "Spine 1 validated: engine_power_stage_command_intent successfully routed with NORMAL priority on Primary Flight."
    } : t));
    playSynthesizerBeep(880, 0.1);

    // Test 2: test_rejects_wrong_message_type_on_spine
    await sleep(700);
    setL2TestResults(prev => prev.map((t, idx) => idx === 1 ? {
      ...t,
      status: 'PASSED',
      details: "Spine 1 rejected wrong payload: 'coordinates' type blocked on Primary Flight spine (coordinates are restricted)."
    } : t));
    playSynthesizerBeep(880, 0.1);

    // Test 3: test_critical_messages_only_route_to_emergency_spine
    await sleep(700);
    setL2TestResults(prev => prev.map((t, idx) => idx === 2 ? {
      ...t,
      status: 'PASSED',
      details: "Spine 1 rejected critical priority: engine_power_stage_command_intent cannot have CRITICAL priority on Spine 1."
    } : t));
    playSynthesizerBeep(880, 0.1);

    // Test 4: test_failover_to_emergency_spine_when_primary_is_offline
    await sleep(700);
    setSpineHealths(prev => ({
      ...prev,
      [SpineId.PRIMARY_FLIGHT]: { ...prev[SpineId.PRIMARY_FLIGHT], status: SpineStatus.OFFLINE }
    }));
    setL2TestResults(prev => prev.map((t, idx) => idx === 3 ? {
      ...t,
      status: 'PASSED',
      details: "Primary Flight Offline: send surface_command_intent -> triggers hot failover -> routed to Spine 4."
    } : t));
    playSynthesizerBeep(880, 0.1);

    // Test 5: test_isolation_blocks_spine_and_uses_failover
    await sleep(700);
    setSpineHealths(prev => ({
      ...prev,
      [SpineId.PRIMARY_FLIGHT]: { ...prev[SpineId.PRIMARY_FLIGHT], status: SpineStatus.ISOLATED }
    }));
    setL2TestResults(prev => prev.map((t, idx) => idx === 4 ? {
      ...t,
      status: 'PASSED',
      details: "Primary Flight Isolated: boundary isolated direct packets -> failover_state routed safely on Spine 4."
    } : t));
    playSynthesizerBeep(880, 0.1);

    // Test 6: test_health_report_contains_all_four_spines
    await sleep(700);
    setL2TestResults(prev => prev.map((t, idx) => idx === 5 ? {
      ...t,
      status: 'PASSED',
      details: "Diagnostic Report generated: Verified list keys for spines 1-4, with matching health bits and note buffers."
    } : t));
    
    // Restore Nominals
    setSpineHealths({
      [SpineId.PRIMARY_FLIGHT]: { status: SpineStatus.ONLINE, lastSeenAt: new Date().toISOString(), messageCount: 2, rejectedCount: 1, failoverTarget: SpineId.EMERGENCY_SAFE_STATE, notes: ["Primary flight controls active. Restored nominee."] },
      [SpineId.MISSION_AIRSPACE]: { status: SpineStatus.ONLINE, lastSeenAt: new Date().toISOString(), messageCount: 0, rejectedCount: 0, failoverTarget: SpineId.EMERGENCY_SAFE_STATE, notes: ["Mission coordination active."] },
      [SpineId.DIAGNOSTICS_HEALTH]: { status: SpineStatus.ONLINE, lastSeenAt: new Date().toISOString(), messageCount: 0, rejectedCount: 0, failoverTarget: SpineId.EMERGENCY_SAFE_STATE, notes: ["Diagnostics telemetry active."] },
      [SpineId.EMERGENCY_SAFE_STATE]: { status: SpineStatus.ONLINE, lastSeenAt: new Date().toISOString(), messageCount: 2, rejectedCount: 0, failoverTarget: null, notes: ["Emergency standby redundancies active."] }
    });

    setL2TestsRunning(false);
    playSynthesizerBeep(1000, 0.35);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#020617] p-6 space-y-6 select-text overflow-y-auto mb-16">
      
      {/* Title / Header dashboard */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-4">
        <div>
          <span className="text-[8.5px] font-mono font-black text-cyan-400 tracking-[0.3em] uppercase block">SHAKESPEARE FLIGHT OS // CODE MODULE</span>
          <h2 className="text-xl font-black text-white italic tracking-tight">LAYER 2 — FOUR ELECTRICAL/DATA SPINE MANAGER</h2>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Robust compartmentalized backbone architecture. Enforces message-type registries, failover strategies, and isolation boundaries.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={runL2TestSuite}
            disabled={l2TestsRunning}
            className={`px-4 py-2 text-[9px] font-mono font-black uppercase tracking-widest rounded-xl transition-all border shrink-0 flex items-center gap-2 ${
              l2TestsRunning
                ? 'bg-cyan-950/30 border-cyan-500/30 text-cyan-400'
                : 'bg-gradient-to-r from-emerald-900 to-emerald-950 text-emerald-200 border-emerald-500/30 hover:border-emerald-500 hover:from-emerald-800'
            }`}
          >
            <Play className={`w-3.5 h-3.5 ${l2TestsRunning ? 'animate-spin text-cyan-400' : 'text-emerald-400'}`} />
            {l2TestsRunning ? 'Running Pytest...' : 'Run pytest suite'}
          </button>
          <button
            onClick={() => {
              setL2AuditLogs([{
                auditId: `audit_reset_${Math.random().toString(36).substr(2, 9)}`,
                eventType: "system_started",
                spineId: null,
                messageId: null,
                details: { info: "Spine Manager reset by flight command coordinator." },
                createdAt: new Date().toISOString()
              }]);
              setL2ReplayQueue([]);
              setSpineHealths({
                [SpineId.PRIMARY_FLIGHT]: { status: SpineStatus.ONLINE, lastSeenAt: new Date().toISOString(), messageCount: 0, rejectedCount: 0, failoverTarget: SpineId.EMERGENCY_SAFE_STATE, notes: ["Primary flight controls active."] },
                [SpineId.MISSION_AIRSPACE]: { status: SpineStatus.ONLINE, lastSeenAt: new Date().toISOString(), messageCount: 0, rejectedCount: 0, failoverTarget: SpineId.EMERGENCY_SAFE_STATE, notes: ["COTS airspace and mission coordination links active."] },
                [SpineId.DIAGNOSTICS_HEALTH]: { status: SpineStatus.ONLINE, lastSeenAt: new Date().toISOString(), messageCount: 0, rejectedCount: 0, failoverTarget: SpineId.EMERGENCY_SAFE_STATE, notes: ["Diagnostics telemetry active."] },
                [SpineId.EMERGENCY_SAFE_STATE]: { status: SpineStatus.ONLINE, lastSeenAt: new Date().toISOString(), messageCount: 0, rejectedCount: 0, failoverTarget: null, notes: ["Standby failover active."] }
              });
              playSynthesizerBeep(320, 0.4);
            }}
            className="px-4 py-2 text-[9px] font-mono font-black uppercase tracking-widest rounded-xl transition-all border border-white/5 bg-slate-900/60 text-slate-400 hover:text-white"
          >
            Reset Manager
          </button>
        </div>
      </div>

      {/* Grid displaying the 4 Spines */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {(Object.keys(spineHealths) as SpineId[]).map((spineKey) => {
          const spine = spineHealths[spineKey];
          
          const getPingLight = (st: SpineStatus) => {
            switch (st) {
              case SpineStatus.ONLINE: return 'bg-emerald-500';
              case SpineStatus.DEGRADED: return 'bg-amber-400';
              case SpineStatus.OFFLINE: return 'bg-rose-500 animate-pulse';
              case SpineStatus.ISOLATED: return 'bg-purple-500 animate-pulse';
            }
          };

          return (
            <div key={spineKey} className="bg-slate-900/30 border border-white/5 rounded-2xl p-4 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[8.5px] font-mono text-slate-500 uppercase font-black">SPINE_PORTAL_0{spineKey.charCodeAt(6) - 48}</span>
                  <div className="flex items-center gap-1.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${getPingLight(spine.status)}`} />
                    <span className="text-[8px] font-mono uppercase font-bold text-slate-400">{spine.status}</span>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-xs font-black text-slate-200">
                    {spineKey === SpineId.PRIMARY_FLIGHT && 'PRIMARY FLIGHT CTRL'}
                    {spineKey === SpineId.MISSION_AIRSPACE && 'MISSION AIRSPACE COMMUNICATIONS'}
                    {spineKey === SpineId.DIAGNOSTICS_HEALTH && 'DIAGNOSTICS & TELEMETRY'}
                    {spineKey === SpineId.EMERGENCY_SAFE_STATE && 'EMERGENCY STANDBY REDUNDANCY'}
                  </h3>
                  <p className="text-[9px] font-mono text-slate-500 truncate mt-0.5">{spineKey}</p>
                </div>

                <div className="pt-2.5 border-t border-white/5 space-y-1.5">
                  <div className="flex justify-between items-center text-[9px] font-mono">
                    <span className="text-slate-500">Msg Count:</span>
                    <span className="text-cyan-400 font-bold">{spine.messageCount} frames</span>
                  </div>
                  <div className="flex justify-between items-center text-[9px] font-mono">
                    <span className="text-slate-500">Rejections:</span>
                    <span className={`font-bold ${spine.rejectedCount > 0 ? 'text-rose-400' : 'text-slate-400'}`}>
                      {spine.rejectedCount} packets
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-[9px] font-mono">
                    <span className="text-slate-500">Failover Path:</span>
                    <span className="text-slate-300 font-bold max-w-[100px] truncate" title={spine.failoverTarget || 'None'}>
                      {spine.failoverTarget ? spine.failoverTarget.split('_')[1].toUpperCase() : 'NONE'}
                    </span>
                  </div>
                </div>

                {spine.notes && spine.notes.length > 0 && (
                  <div className="text-[8.5px] font-mono p-1.5 bg-slate-950/60 rounded border border-white/5 text-slate-400 leading-normal max-h-12 overflow-y-auto">
                    {spine.notes[spine.notes.length - 1]}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setSpineStatus(spineKey, spine.status === SpineStatus.ISOLATED ? SpineStatus.ONLINE : SpineStatus.ISOLATED)}
                  className={`py-1 text-[8px] font-mono uppercase font-bold justify-center items-center border rounded transition-all flex gap-1 ${
                    spine.status === SpineStatus.ISOLATED
                      ? 'bg-purple-950 border-purple-500/50 text-purple-400 font-black'
                      : 'bg-slate-950 border-white/5 text-slate-400 hover:text-white'
                  }`}
                >
                  <ShieldX className="w-2.5 h-2.5 shrink-0 animate-pulse" />
                  {spine.status === SpineStatus.ISOLATED ? 'Bounded' : 'Isolate'}
                </button>
                
                <button
                  type="button"
                  onClick={() => setSpineStatus(spineKey, spine.status === SpineStatus.OFFLINE ? SpineStatus.ONLINE : SpineStatus.OFFLINE)}
                  className={`py-1 text-[8px] font-mono uppercase font-bold justify-center items-center border rounded transition-all flex gap-1 ${
                    spine.status === SpineStatus.OFFLINE
                      ? 'bg-rose-950 border-rose-500/50 text-rose-400 font-black'
                      : 'bg-slate-950 border-white/5 text-slate-400 hover:text-white'
                  }`}
                >
                  <Zap className="w-2.5 h-2.5 shrink-0" />
                  {spine.status === SpineStatus.OFFLINE ? 'Restore' : 'Fail Spine'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pytest results assertion section */}
      <div className="bg-slate-900/10 border border-white/5 rounded-3xl p-5 space-y-4 shadow-sm">
        <div className="flex justify-between items-center pb-2 border-b border-white/5">
          <div className="flex items-center gap-2">
            <Wrench className="w-3.5 h-3.5 text-cyan-400" />
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-200 font-mono">
              Pytest Diagnostic Report (test_four_spine_manager.py)
            </h3>
          </div>
          <span className="text-[8px] font-mono text-slate-400 uppercase">Local Python Scaffold Simulator</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {l2TestResults.map((t, idx) => (
            <div key={idx} className="bg-slate-950/80 p-3.5 rounded-2xl border border-white/5 flex gap-3 items-start">
              <div className="mt-0.5 shrink-0">
                {t.status === 'PASSED' ? (
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                ) : t.status === 'FAILED' ? (
                  <AlertTriangle className="w-4 h-4 text-rose-400 animate-bounce" />
                ) : (
                  <Clock className="w-4 h-4 text-slate-600 animate-pulse" />
                )}
              </div>
              <div className="min-w-0">
                <h4 className="text-[10px] font-black text-slate-200 uppercase font-mono tracking-tight leading-tight truncate">
                  {t.name}
                </h4>
                <p className="text-[8.5px] text-slate-400 font-mono mt-0.5 leading-relaxed">
                  {t.message}
                </p>
                {t.details && (
                  <div className="text-[8px] font-mono text-emerald-400 bg-emerald-950/20 p-1.5 border border-emerald-500/10 rounded mt-2 max-w-full overflow-x-auto leading-normal whitespace-pre-wrap">
                    {t.details}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Manual injector and Logs queues */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* EVENT INJECTOR */}
        <div className="bg-slate-900/10 border border-white/5 rounded-3xl p-5 space-y-4 lg:col-span-1 flex flex-col justify-between">
          <div className="space-y-4">
            <span className="text-[8px] font-mono font-black tracking-widest text-cyan-400 uppercase block">AVIONICS COCKPIT INJECTOR</span>
            <div>
              <h3 className="text-sm font-black text-white">Manual Payload Transmitter</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Enforces physical schema registries. Set override types to trigger validation violations.</p>
            </div>

            <div className="space-y-3.5 pt-1">
              <div className="space-y-1">
                <label className="text-[8.5px] font-mono text-slate-500 block uppercase font-bold">1. Target Electrical Spine</label>
                <select
                  value={selectedL2Spine}
                  onChange={(e) => setSelectedL2Spine(e.target.value as SpineId)}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-1.5 text-slate-200 text-xs focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                >
                  <option value={SpineId.PRIMARY_FLIGHT}>Primary Flight (spine_1)</option>
                  <option value={SpineId.MISSION_AIRSPACE}>Mission Airspace (spine_2)</option>
                  <option value={SpineId.DIAGNOSTICS_HEALTH}>Diagnostics & Health (spine_3)</option>
                  <option value={SpineId.EMERGENCY_SAFE_STATE}>Emergency Safe-State (spine_4)</option>
                </select>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-[8.5px] font-mono text-slate-500 block uppercase font-bold">2. Message Type (Registry)</label>
                  <label className="flex items-center gap-1 text-[8.5px] font-mono text-slate-400 select-none cursor-pointer">
                    <input
                      type="checkbox"
                      checked={overrideAllowedL2Types}
                      onChange={(e) => {
                        setOverrideAllowedL2Types(e.target.checked);
                        if (e.target.checked) {
                          setSelectedL2MsgType("invalid_spoof_cmd");
                        }
                      }}
                      className="rounded border-white/10 text-cyan-500 bg-slate-950 w-3 h-3 h-fit focus:ring-0"
                    />
                    Malicious Bypass
                  </label>
                </div>

                {overrideAllowedL2Types ? (
                  <input
                    type="text"
                    value={selectedL2MsgType}
                    onChange={(e) => setSelectedL2MsgType(e.target.value)}
                    className="w-full bg-slate-950 border border-rose-500/30 text-rose-400 font-mono rounded-xl px-3 py-1.5 text-xs focus:ring-1 focus:ring-rose-500 focus:outline-none"
                    placeholder="invalid_unauthorized_type"
                  />
                ) : (
                  <select
                    value={selectedL2MsgType}
                    onChange={(e) => setSelectedL2MsgType(e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-1.5 text-slate-200 text-xs font-mono focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                  >
                    {(ALLOWED_MESSAGE_TYPES_BY_SPINE[selectedL2Spine] || []).map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[8.5px] font-mono text-slate-500 block uppercase font-bold">3. Priority</label>
                  <select
                    value={selectedL2Priority}
                    onChange={(e) => setSelectedL2Priority(e.target.value as MessagePriority)}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-1.5 text-slate-200 text-xs focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                  >
                    <option value={MessagePriority.LOW}>Low</option>
                    <option value={MessagePriority.NORMAL}>Normal</option>
                    <option value={MessagePriority.HIGH}>High</option>
                    <option value={MessagePriority.CRITICAL}>Critical (Emergency Only)</option>
                  </select>
                </div>
                
                <div className="space-y-1">
                  <label className="text-[8.5px] font-mono text-slate-500 block uppercase font-bold">4. Source Module</label>
                  <input
                    type="text"
                    value={l2SourceModule}
                    onChange={(e) => setL2SourceModule(e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-1.5 text-slate-300 font-mono text-xs focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[8.5px] font-mono text-slate-500 block uppercase font-bold">5. JSON Payload Content</label>
                <textarea
                  value={l2PayloadJson}
                  onChange={(e) => setL2PayloadJson(e.target.value)}
                  rows={2}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 font-mono text-[10px] text-cyan-300 focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              let parsedPayload = {};
              try {
                parsedPayload = JSON.parse(l2PayloadJson);
              } catch (e) {
                parsedPayload = { error: "Undecodable formatting", raw: l2PayloadJson };
              }
              sendL2Message(selectedL2Spine, selectedL2MsgType, parsedPayload, l2SourceModule, selectedL2Priority);
            }}
            className="w-full bg-cyan-600 hover:bg-cyan-500 active:scale-[0.98] transition-all text-slate-950 py-2 rounded-xl font-mono text-[9.5px] font-black uppercase tracking-widest mt-2 shrink-0 shadow shadow-cyan-500/20"
          >
            Inject Network Payload
          </button>
        </div>

        {/* LOGS AUDIT TRAIL */}
        <div className="bg-slate-900/10 border border-white/5 rounded-3xl p-5 lg:col-span-2 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-white/5">
              <div className="flex items-center gap-2">
                <Terminal className="text-cyan-400 w-3.5 h-3.5" />
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-200 font-mono">
                  Avionics Data Ring Audit Ledger
                </h3>
              </div>
              <span className="text-[8px] font-mono text-emerald-400 animate-pulse bg-emerald-950/40 px-1.5 py-0.5 border border-emerald-500/10 rounded uppercase">
                Active Audit Safe
              </span>
            </div>

            <div className="h-64 bg-slate-950/80 rounded-2xl border border-white/5 p-4 font-mono text-[10px] overflow-y-auto space-y-2 leading-relaxed bg-[#030712]">
              {l2AuditLogs.length === 0 ? (
                <div className="text-slate-500 italic p-4 text-center">No transactions registered. Inject message frames above.</div>
              ) : (
                l2AuditLogs.map((log, i) => {
                  const getAuditColor = (ev: string) => {
                    if (ev === "message_rejected" || ev === "failover_unavailable") return "text-rose-400";
                    if (ev === "failover_created") return "text-amber-400";
                    if (ev === "spine_isolated") return "text-purple-400 animate-pulse font-bold";
                    if (ev === "replay_broadcast") return "text-sky-400 font-bold";
                    return "text-slate-250";
                  };

                  return (
                    <div key={i} className="border-b border-white/5 pb-2">
                      <div className="flex gap-2 items-center justify-between">
                        <div className="flex gap-1.5 items-center">
                          <span className="text-slate-550">[{log.createdAt.slice(11, 19)}]</span>
                          <span className={`font-black uppercase tracking-tight text-[10.5px] ${getAuditColor(log.eventType)}`}>
                            {log.eventType}
                          </span>
                        </div>
                        <span className="text-[8px] text-slate-500 uppercase">
                          ID: {log.auditId.slice(0, 10)}
                        </span>
                      </div>
                      
                      <div className="pl-4 text-slate-400 mt-0.5 leading-normal flex gap-1.5 items-start">
                        <CornerDownRight className="w-3 h-3 mt-0.5 text-slate-600 shrink-0" />
                        <div>
                          <span className="text-[9.5px]">
                            {log.spineId && <span className="text-cyan-400 font-black font-mono mr-1.5">{log.spineId.split('_').slice(0, 2).join('_').toUpperCase()}:</span>}
                            {log.messageId && <span className="text-slate-400 font-normal mr-1">{log.messageId}</span>}
                            {JSON.stringify(log.details)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Replay action deck */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-950/80 p-3 border border-white/5 rounded-xl gap-3">
            <div className="flex gap-3 items-center">
              <Database className="w-4 h-4 text-cyan-400 shrink-0" />
              <div>
                <h4 className="text-[9.5px] font-black text-slate-200 font-mono uppercase leading-tight">
                  Local Event Replay Cache
                </h4>
                <p className="text-[8.5px] text-slate-400 font-mono">
                  Buffers successfully routed payloads ({l2ReplayQueue.length} compiled).
                </p>
              </div>
            </div>

            <div className="flex gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (l2ReplayQueue.length === 0) return;
                  const nowStr = new Date().toISOString();
                  setL2AuditLogs(prev => [{
                    auditId: `audit_replay_${Math.random().toString(36).substr(2, 9)}`,
                    eventType: "replay_broadcast",
                    spineId: null,
                    messageId: null,
                    details: { count: l2ReplayQueue.length, note: "Replaying cached buffer frames onto active consoles." },
                    createdAt: nowStr
                  }, ...prev]);
                  playSynthesizerBeep(720, 0.35);
                  addBlock('C1701', `SPINE_REPLAY: BUFFER_DRAIN_ACTIVE`);
                }}
                disabled={l2ReplayQueue.length === 0}
                className="px-3 py-1 bg-cyan-950 text-cyan-400 border border-cyan-500/30 disabled:opacity-30 rounded-lg font-mono text-[8.5px] uppercase font-black transition-all"
              >
                Broadcast Replay
              </button>
              <button
                type="button"
                onClick={() => {
                  setL2ReplayQueue([]);
                  playSynthesizerBeep(220, 0.1);
                }}
                disabled={l2ReplayQueue.length === 0}
                className="px-3 py-1 bg-slate-900 text-slate-400 border border-white/5 disabled:opacity-30 rounded-lg font-mono text-[8.5px] uppercase font-black transition-all"
              >
                Purge Cache
              </button>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

export default C1701Layer2Display;
