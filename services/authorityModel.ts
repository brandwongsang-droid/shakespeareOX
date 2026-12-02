// Shakespeare OS — Authority Model
// Simulation-only authority system translated from python to TypeScript.

export enum Role {
  NO_AUTHORITY = "no_authority",
  OBSERVER = "observer",
  MAINTENANCE_OPERATOR = "maintenance_operator",
  GROUND_OPERATOR = "ground_operator",
  FIRST_OFFICER = "first_officer",
  COMMANDER = "commander",
  CAPTAIN = "captain",
  MISSION_OFFICER = "mission_officer",
  REGULATOR = "regulator",
  MILITARY_HIGH_AUTHORITY = "military_high_authority",
  AUTONOMOUS_SAFE_STATE_AUTHORITY = "autonomous_safe_state_authority"
}

export enum AuthorityState {
  INACTIVE = "inactive",
  AUTHENTICATED = "authenticated",
  ASSIST_AUTHORITY = "assist_authority",
  PRIMARY_AUTHORITY = "primary_authority",
  CAPTAIN_PRIORITY = "captain_priority",
  DUAL_COMMAND_REQUIRED = "dual_command_required",
  MILITARY_HIGH_AUTHORITY = "military_high_authority",
  AUTHORITY_CONFLICT = "authority_conflict",
  AUTHORITY_REVOKED = "authority_revoked",
  SAFE_STATE_AUTHORITY = "safe_state_authority",
  DEGRADED_AUTHORITY = "degraded_authority"
}

export enum CommandDecision {
  APPROVE = "approve",
  MODIFY = "modify",
  REJECT = "reject",
  ESCALATE = "escalate"
}

export enum AircraftMode {
  PARKED = "parked",
  MAINTENANCE = "maintenance",
  GROUND_OPS = "ground_ops",
  TAXI = "taxi",
  TAKEOFF_READY = "takeoff_ready",
  CLIMB = "climb",
  CRUISE = "cruise",
  DESCENT = "descent",
  LANDING = "landing",
  EMERGENCY = "emergency",
  SAFE_STATE = "safe_state"
}

export enum AirspaceMode {
  DEFENSE = "defense",
  NAS = "nas",
  FAA_REGULATOR = "faa_regulator",
  COMMERCIAL = "commercial",
  WARFIGHTER = "warfighter",
  EMERGENCY = "emergency"
}

export enum CommandIntentType {
  SYSTEM_STATUS = "system_status",
  MAINTENANCE_CHECK = "maintenance_check",
  GROUND_MOVE = "ground_move",
  ENGINE_POWER_STAGE = "engine_power_stage",
  FLIGHT_SURFACE_TEST = "flight_surface_test",
  ROUTE_CHANGE = "route_change",
  MISSION_REROUTE = "mission_reroute",
  AIRSPACE_MODE_CHANGE = "airspace_mode_change",
  AUTHORITY_TRANSFER = "authority_transfer",
  SAFE_STATE_REQUEST = "safe_state_request",
  EMERGENCY_DECLARATION = "emergency_declaration",
  WARFIGHTER_MODE_REQUEST = "warfighter_mode_request"
}

export enum RiskLevel {
  LOW = "low",
  MEDIUM = "medium",
  HIGH = "high",
  CRITICAL = "critical"
}

export enum AuditEventType {
  IDENTITY_AUTHENTICATED = "identity_authenticated",
  BIOMETRIC_VERIFIED = "biometric_verified",
  VOICE_VERIFIED = "voice_verified",
  AUTHORITY_GRANTED = "authority_granted",
  AUTHORITY_REVOKED = "authority_revoked",
  AUTHORITY_TRANSFERRED = "authority_transferred",
  COMMAND_APPROVED = "command_approved",
  COMMAND_MODIFIED = "command_modified",
  COMMAND_REJECTED = "command_rejected",
  COMMAND_ESCALATED = "command_escalated",
  AUTHORITY_CONFLICT_DETECTED = "authority_conflict_detected",
  BAD_ACTOR_SIGNAL_DETECTED = "bad_actor_signal_detected",
  SAFE_STATE_ENTERED = "safe_state_entered"
}

export interface OperatorIdentity {
  operator_id: string;
  display_name: string;
  role: Role;
  credential_id: string;
  active: boolean;
}

export interface BiometricSignal {
  hand_detected: boolean;
  liveness_verified: boolean;
  pulse_detected: boolean;
  pressure_pattern_valid: boolean;
  dead_hand_detected?: boolean;
  forced_contact_detected?: boolean;
  unconscious_contact_detected?: boolean;
  confidence: number;
}

export interface VoiceSignal {
  speaker_verified: boolean;
  challenge_response_passed: boolean;
  stress_flag?: boolean;
  confidence: number;
}

export interface DigitalTwinSafetyState {
  safe: boolean;
  risk_level: RiskLevel;
  mismatch_score: number;
  reason: string;
}

export interface EdgeHealthState {
  healthy: boolean;
  degraded_modules?: string[];
  failed_modules?: string[];
  reason: string;
}

export interface MissionContext {
  mission_id: string;
  aircraft_mode: AircraftMode;
  airspace_mode: AirspaceMode;
  route_locked?: boolean;
  high_authority_active?: boolean;
  emergency_active?: boolean;
}

export interface CommandIntent {
  command_id: string;
  intent_type: CommandIntentType;
  requested_by: string;
  payload: Record<string, any>;
  created_at?: Date;
}

export interface AuthoritySession {
  session_id: string;
  operator: OperatorIdentity;
  state: AuthorityState;
  authenticated_at?: Date;
  biometric_verified: boolean;
  voice_verified: boolean;
  revoked: boolean;
  revoked_reason?: string;
  last_updated_at?: Date;
}

export interface AuthorityDecision {
  decision: CommandDecision;
  command_id: string;
  operator_id: string;
  reason: string;
  modified_payload?: Record<string, any>;
  escalation_target?: Role;
  created_at?: Date;
}

export interface AuditEvent {
  event_type: AuditEventType;
  details: Record<string, any>;
  operator_id?: string;
  command_id?: string;
  created_at: Date;
  audit_id: string;
}

// Permissions Matrix
export const ROLE_PERMISSIONS: Record<Role, Set<CommandIntentType>> = {
  [Role.NO_AUTHORITY]: new Set<CommandIntentType>(),
  [Role.OBSERVER]: new Set([CommandIntentType.SYSTEM_STATUS]),
  [Role.MAINTENANCE_OPERATOR]: new Set([
    CommandIntentType.SYSTEM_STATUS,
    CommandIntentType.MAINTENANCE_CHECK
  ]),
  [Role.GROUND_OPERATOR]: new Set([
    CommandIntentType.SYSTEM_STATUS,
    CommandIntentType.MAINTENANCE_CHECK,
    CommandIntentType.GROUND_MOVE
  ]),
  [Role.FIRST_OFFICER]: new Set([
    CommandIntentType.SYSTEM_STATUS,
    CommandIntentType.ENGINE_POWER_STAGE,
    CommandIntentType.FLIGHT_SURFACE_TEST,
    CommandIntentType.ROUTE_CHANGE,
    CommandIntentType.EMERGENCY_DECLARATION
  ]),
  [Role.COMMANDER]: new Set([
    CommandIntentType.SYSTEM_STATUS,
    CommandIntentType.ENGINE_POWER_STAGE,
    CommandIntentType.FLIGHT_SURFACE_TEST,
    CommandIntentType.ROUTE_CHANGE,
    CommandIntentType.MISSION_REROUTE,
    CommandIntentType.AIRSPACE_MODE_CHANGE,
    CommandIntentType.AUTHORITY_TRANSFER,
    CommandIntentType.EMERGENCY_DECLARATION,
    CommandIntentType.SAFE_STATE_REQUEST
  ]),
  [Role.CAPTAIN]: new Set([
    CommandIntentType.SYSTEM_STATUS,
    CommandIntentType.ENGINE_POWER_STAGE,
    CommandIntentType.FLIGHT_SURFACE_TEST,
    CommandIntentType.ROUTE_CHANGE,
    CommandIntentType.MISSION_REROUTE,
    CommandIntentType.AIRSPACE_MODE_CHANGE,
    CommandIntentType.AUTHORITY_TRANSFER,
    CommandIntentType.EMERGENCY_DECLARATION,
    CommandIntentType.SAFE_STATE_REQUEST,
    CommandIntentType.WARFIGHTER_MODE_REQUEST
  ]),
  [Role.MISSION_OFFICER]: new Set([
    CommandIntentType.SYSTEM_STATUS,
    CommandIntentType.MISSION_REROUTE,
    CommandIntentType.AIRSPACE_MODE_CHANGE
  ]),
  [Role.REGULATOR]: new Set([CommandIntentType.SYSTEM_STATUS]),
  [Role.MILITARY_HIGH_AUTHORITY]: new Set([
    CommandIntentType.SYSTEM_STATUS,
    CommandIntentType.ROUTE_CHANGE,
    CommandIntentType.MISSION_REROUTE,
    CommandIntentType.AIRSPACE_MODE_CHANGE,
    CommandIntentType.AUTHORITY_TRANSFER,
    CommandIntentType.EMERGENCY_DECLARATION,
    CommandIntentType.SAFE_STATE_REQUEST,
    CommandIntentType.WARFIGHTER_MODE_REQUEST
  ]),
  [Role.AUTONOMOUS_SAFE_STATE_AUTHORITY]: new Set([
    CommandIntentType.SAFE_STATE_REQUEST,
    CommandIntentType.EMERGENCY_DECLARATION,
    CommandIntentType.AUTHORITY_TRANSFER
  ])
};

export const HIGH_RISK_COMMANDS = new Set<CommandIntentType>([
  CommandIntentType.ENGINE_POWER_STAGE,
  CommandIntentType.FLIGHT_SURFACE_TEST,
  CommandIntentType.ROUTE_CHANGE,
  CommandIntentType.MISSION_REROUTE,
  CommandIntentType.AIRSPACE_MODE_CHANGE,
  CommandIntentType.WARFIGHTER_MODE_REQUEST
]);

export const DUAL_COMMAND_REQUIRED = new Set<CommandIntentType>([
  CommandIntentType.ENGINE_POWER_STAGE,
  CommandIntentType.AIRSPACE_MODE_CHANGE,
  CommandIntentType.WARFIGHTER_MODE_REQUEST
]);

export class AuthorityAuditVault {
  private _events: AuditEvent[] = [];

  log(
    event_type: AuditEventType,
    details: Record<string, any>,
    operator_id?: string,
    command_id?: string
  ): AuditEvent {
    const event: AuditEvent = {
      event_type,
      details,
      operator_id,
      command_id,
      created_at: new Date(),
      audit_id: this.uuid()
    };
    this._events.unshift(event); // Put newest event first for chronological visuals
    return event;
  }

  list_events(): AuditEvent[] {
    return [...this._events];
  }

  private uuid(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }
}

export class IdentityAuthenticator {
  authenticate(operator: OperatorIdentity): boolean {
    return operator.active && !!operator.operator_id && !!operator.credential_id;
  }
}

export class BiometricVerifier {
  verify(signal: BiometricSignal): boolean {
    if (!signal.hand_detected) return false;
    if (!signal.liveness_verified) return false;
    if (!signal.pulse_detected) return false;
    if (!signal.pressure_pattern_valid) return false;
    if (signal.dead_hand_detected) return false;
    if (signal.forced_contact_detected) return false;
    if (signal.unconscious_contact_detected) return false;
    return signal.confidence >= 0.80;
  }
}

export class VoiceVerifier {
  verify(signal: VoiceSignal): boolean {
    return (
      signal.speaker_verified &&
      signal.challenge_response_passed &&
      signal.confidence >= 0.75
    );
  }
}

export interface BadActorReport {
  detected: boolean;
  reasons: string[];
  recommended_action: string;
}

export class BadActorDetector {
  evaluate(
    command: CommandIntent,
    session: AuthoritySession,
    biometric: BiometricSignal | undefined | null,
    voice: VoiceSignal | undefined | null,
    twin: DigitalTwinSafetyState,
    active_sessions: AuthoritySession[]
  ): BadActorReport {
    const reasons: string[] = [];

    if (biometric) {
      if (biometric.forced_contact_detected) {
        reasons.push("Forced biometric contact detected.");
      }
      if (biometric.dead_hand_detected) {
        reasons.push("Dead-hand contact detected.");
      }
      if (biometric.unconscious_contact_detected) {
        reasons.push("Unconscious contact detected.");
      }
    }

    if (voice && voice.stress_flag) {
      reasons.push("Voice stress flag detected.");
    }

    if (
      HIGH_RISK_COMMANDS.has(command.intent_type) &&
      (twin.risk_level === RiskLevel.HIGH || twin.risk_level === RiskLevel.CRITICAL)
    ) {
      reasons.push("Unsafe high-risk command request detected.");
    }

    if (this._has_conflicting_authority(session, active_sessions)) {
      reasons.push("Conflicting authority sessions detected.");
    }

    if (command.payload?.hostile_command_flag === true) {
      reasons.push("Hostile command attempt flag detected.");
    }

    if (reasons.length > 0) {
      return {
        detected: true,
        reasons,
        recommended_action: "revoke_or_escalate"
      };
    }

    return {
      detected: false,
      reasons: [],
      recommended_action: "continue"
    };
  }

  private _has_conflicting_authority(
    session: AuthoritySession,
    active_sessions: AuthoritySession[]
  ): boolean {
    const primary_sessions = active_sessions.filter(
      (s) =>
        !s.revoked &&
        (s.state === AuthorityState.PRIMARY_AUTHORITY ||
          s.state === AuthorityState.CAPTAIN_PRIORITY ||
          s.state === AuthorityState.MILITARY_HIGH_AUTHORITY)
    );

    if (primary_sessions.length <= 1) {
      return false;
    }

    return primary_sessions.some((s) => s.operator.operator_id !== session.operator.operator_id);
  }
}

export class AuthorityManager {
  audit = new AuthorityAuditVault();
  identity_authenticator = new IdentityAuthenticator();
  biometric_verifier = new BiometricVerifier();
  voice_verifier = new VoiceVerifier();
  bad_actor_detector = new BadActorDetector();
  private _sessions: Record<string, AuthoritySession> = {};

  create_session(
    operator: OperatorIdentity,
    biometric?: BiometricSignal | null,
    voice?: VoiceSignal | null
  ): AuthoritySession {
    const sessionId = this.uuid();
    const session: AuthoritySession = {
      session_id: sessionId,
      operator,
      state: AuthorityState.INACTIVE,
      biometric_verified: false,
      voice_verified: false,
      revoked: false
    };

    if (!this.identity_authenticator.authenticate(operator)) {
      session.state = AuthorityState.AUTHORITY_REVOKED;
      session.revoked = true;
      session.revoked_reason = "Identity authentication failed.";
      this._sessions[sessionId] = session;
      return session;
    }

    session.state = AuthorityState.AUTHENTICATED;
    session.authenticated_at = new Date();

    this.audit.log(
      AuditEventType.IDENTITY_AUTHENTICATED,
      { role: operator.role },
      operator.operator_id
    );

    if (biometric) {
      session.biometric_verified = this.biometric_verifier.verify(biometric);
      if (session.biometric_verified) {
        this.audit.log(
          AuditEventType.BIOMETRIC_VERIFIED,
          { confidence: biometric.confidence },
          operator.operator_id
        );
      }
    }

    if (voice) {
      session.voice_verified = this.voice_verifier.verify(voice);
      if (session.voice_verified) {
        this.audit.log(
          AuditEventType.VOICE_VERIFIED,
          { confidence: voice.confidence },
          operator.operator_id
        );
      }
    }

    session.state = this._initial_authority_state(operator.role);
    session.last_updated_at = new Date();
    this._sessions[sessionId] = session;

    this.audit.log(
      AuditEventType.AUTHORITY_GRANTED,
      {
        session_id: sessionId,
        state: session.state
      },
      operator.operator_id
    );

    return session;
  }

  private _initial_authority_state(role: Role): AuthorityState {
    if (role === Role.NO_AUTHORITY) return AuthorityState.INACTIVE;
    if (
      role === Role.OBSERVER ||
      role === Role.REGULATOR ||
      role === Role.MAINTENANCE_OPERATOR ||
      role === Role.GROUND_OPERATOR
    ) {
      return AuthorityState.ASSIST_AUTHORITY;
    }
    if (
      role === Role.FIRST_OFFICER ||
      role === Role.COMMANDER ||
      role === Role.MISSION_OFFICER
    ) {
      return AuthorityState.PRIMARY_AUTHORITY;
    }
    if (role === Role.CAPTAIN) return AuthorityState.CAPTAIN_PRIORITY;
    if (role === Role.MILITARY_HIGH_AUTHORITY) return AuthorityState.MILITARY_HIGH_AUTHORITY;
    if (role === Role.AUTONOMOUS_SAFE_STATE_AUTHORITY) return AuthorityState.SAFE_STATE_AUTHORITY;
    return AuthorityState.INACTIVE;
  }

  evaluate_command(
    session_id: string,
    command: CommandIntent,
    mission: MissionContext,
    twin: DigitalTwinSafetyState,
    edge_health: EdgeHealthState,
    biometric?: BiometricSignal | null,
    voice?: VoiceSignal | null
  ): AuthorityDecision {
    const session = this._require_session(session_id);

    if (session.revoked || session.state === AuthorityState.AUTHORITY_REVOKED) {
      return this._reject(command, session, "Authority has been revoked.");
    }

    const bad_actor_report = this.bad_actor_detector.evaluate(
      command,
      session,
      biometric,
      voice,
      twin,
      Object.values(this._sessions)
    );

    if (bad_actor_report.detected) {
      this.audit.log(
        AuditEventType.BAD_ACTOR_SIGNAL_DETECTED,
        {
          reasons: bad_actor_report.reasons,
          recommended_action: bad_actor_report.recommended_action
        },
        session.operator.operator_id,
        command.command_id
      );
      this.revoke_authority(session.session_id, bad_actor_report.reasons.join("; "));
      return {
        decision: CommandDecision.ESCALATE,
        command_id: command.command_id,
        operator_id: session.operator.operator_id,
        reason: "Bad actor signals detected. Authority revoked and command escalated.",
        escalation_target: Role.CAPTAIN,
        created_at: new Date()
      };
    }

    if (!this._role_can_request(session.operator.role, command.intent_type)) {
      return this._reject(
        command,
        session,
        `Role ${session.operator.role} cannot request ${command.intent_type}.`
      );
    }

    if (!this._mode_allows_command(mission, command)) {
      return this._reject(
        command,
        session,
        `Aircraft mode ${mission.aircraft_mode} or airspace mode ${mission.airspace_mode} does not allow command.`
      );
    }

    if (!edge_health.healthy) {
      return this._escalate(
        command,
        session,
        `Edge health degraded: ${edge_health.reason}`,
        Role.CAPTAIN
      );
    }

    if (!twin.safe) {
      if (twin.risk_level === RiskLevel.CRITICAL) {
        return this._escalate(
          command,
          session,
          `Digital twin reports critical risk: ${twin.reason}`,
          Role.AUTONOMOUS_SAFE_STATE_AUTHORITY
        );
      }

      return this._modify(
        command,
        session,
        `Digital twin reports risk: ${twin.reason}`,
        {
          ...command.payload,
          restricted_by_digital_twin: true,
          risk_level: twin.risk_level
        }
      );
    }

    if (DUAL_COMMAND_REQUIRED.has(command.intent_type)) {
      if (
        session.state !== AuthorityState.CAPTAIN_PRIORITY &&
        session.state !== AuthorityState.MILITARY_HIGH_AUTHORITY &&
        session.state !== AuthorityState.SAFE_STATE_AUTHORITY
      ) {
        session.state = AuthorityState.DUAL_COMMAND_REQUIRED;
        session.last_updated_at = new Date();
        return this._escalate(
          command,
          session,
          "Dual-command approval required.",
          Role.CAPTAIN
        );
      }
    }

    return this._approve(command, session, "Command intent approved for simulation pipeline.");
  }

  revoke_authority(session_id: string, reason: string): AuthoritySession {
    const session = this._require_session(session_id);
    session.revoked = true;
    session.revoked_reason = reason;
    session.state = AuthorityState.AUTHORITY_REVOKED;
    session.last_updated_at = new Date();

    this.audit.log(
      AuditEventType.AUTHORITY_REVOKED,
      {
        session_id: session.session_id,
        reason
      },
      session.operator.operator_id
    );

    return session;
  }

  transfer_authority(
    from_session_id: string,
    to_session_id: string,
    reason: string
  ): AuthoritySession {
    const from_session = this._require_session(from_session_id);
    const to_session = this._require_session(to_session_id);

    from_session.state = AuthorityState.ASSIST_AUTHORITY;
    to_session.state = this._initial_authority_state(to_session.operator.role);
    from_session.last_updated_at = new Date();
    to_session.last_updated_at = new Date();

    this.audit.log(
      AuditEventType.AUTHORITY_TRANSFERRED,
      {
        from_operator_id: from_session.operator.operator_id,
        to_operator_id: to_session.operator.operator_id,
        new_state: to_session.state,
        reason
      },
      to_session.operator.operator_id
    );

    return to_session;
  }

  transfer_to_safe_state_authority(reason: string): AuthoritySession {
    const operator: OperatorIdentity = {
      operator_id: "autonomous_safe_state_manager",
      display_name: "Autonomous Safe-State Manager",
      role: Role.AUTONOMOUS_SAFE_STATE_AUTHORITY,
      credential_id: "SIM_SAFE_STATE_AUTHORITY",
      active: true
    };

    const session = this.create_session(operator);
    session.state = AuthorityState.SAFE_STATE_AUTHORITY;

    this.audit.log(
      AuditEventType.SAFE_STATE_ENTERED,
      { reason },
      session.operator.operator_id
    );

    return session;
  }

  private _role_can_request(role: Role, intent_type: CommandIntentType): boolean {
    const perms = ROLE_PERMISSIONS[role];
    return perms ? perms.has(intent_type) : false;
  }

  private _mode_allows_command(mission: MissionContext, command: CommandIntent): boolean {
    if (mission.aircraft_mode === AircraftMode.SAFE_STATE) {
      return (
        command.intent_type === CommandIntentType.SYSTEM_STATUS ||
        command.intent_type === CommandIntentType.SAFE_STATE_REQUEST ||
        command.intent_type === CommandIntentType.EMERGENCY_DECLARATION
      );
    }

    if (mission.aircraft_mode === AircraftMode.MAINTENANCE) {
      return (
        command.intent_type === CommandIntentType.SYSTEM_STATUS ||
        command.intent_type === CommandIntentType.MAINTENANCE_CHECK
      );
    }

    if (mission.airspace_mode === AirspaceMode.FAA_REGULATOR) {
      return command.intent_type === CommandIntentType.SYSTEM_STATUS;
    }

    if (mission.airspace_mode === AirspaceMode.WARFIGHTER) {
      return command.intent_type !== CommandIntentType.WARFIGHTER_MODE_REQUEST;
    }

    return true;
  }

  private _approve(command: CommandIntent, session: AuthoritySession, reason: string): AuthorityDecision {
    this.audit.log(
      AuditEventType.COMMAND_APPROVED,
      { reason },
      session.operator.operator_id,
      command.command_id
    );
    return {
      decision: CommandDecision.APPROVE,
      command_id: command.command_id,
      operator_id: session.operator.operator_id,
      reason,
      created_at: new Date()
    };
  }

  private _modify(
    command: CommandIntent,
    session: AuthoritySession,
    reason: string,
    modified_payload: Record<string, any>
  ): AuthorityDecision {
    this.audit.log(
      AuditEventType.COMMAND_MODIFIED,
      {
        reason,
        modified_payload
      },
      session.operator.operator_id,
      command.command_id
    );
    return {
      decision: CommandDecision.MODIFY,
      command_id: command.command_id,
      operator_id: session.operator.operator_id,
      reason,
      modified_payload,
      created_at: new Date()
    };
  }

  private _reject(command: CommandIntent, session: AuthoritySession, reason: string): AuthorityDecision {
    this.audit.log(
      AuditEventType.COMMAND_REJECTED,
      { reason },
      session.operator.operator_id,
      command.command_id
    );
    return {
      decision: CommandDecision.REJECT,
      command_id: command.command_id,
      operator_id: session.operator.operator_id,
      reason,
      created_at: new Date()
    };
  }

  private _escalate(
    command: CommandIntent,
    session: AuthoritySession,
    reason: string,
    target: Role
  ): AuthorityDecision {
    this.audit.log(
      AuditEventType.COMMAND_ESCALATED,
      {
        reason,
        target: target
      },
      session.operator.operator_id,
      command.command_id
    );
    return {
      decision: CommandDecision.ESCALATE,
      command_id: command.command_id,
      operator_id: session.operator.operator_id,
      reason,
      escalation_target: target,
      created_at: new Date()
    };
  }

  private _require_session(session_id: string): AuthoritySession {
    const sess = this._sessions[session_id];
    if (!sess) {
      throw new Error(`Unknown authority session: ${session_id}`);
    }
    return sess;
  }

  list_sessions(): AuthoritySession[] {
    return Object.values(this._sessions);
  }

  audit_events(): AuditEvent[] {
    return this.audit.list_events();
  }

  private uuid(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }
}
