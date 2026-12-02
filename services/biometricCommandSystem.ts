/**
 * Shakespeare OS — Biometric Command System TS Engine
 */

export enum BiometricSurfaceId {
  CAPTAIN_CENTRAL = "captain_central_biometric_surface",
  LEFT_COMMANDER = "left_commander_biometric_surface",
  RIGHT_COMMANDER_FIRST_OFFICER = "right_commander_first_officer_biometric_surface"
}

export enum BiometricSurfaceState {
  INACTIVE = "inactive",
  HAND_DETECTED = "hand_detected",
  LIVENESS_VERIFIED = "liveness_verified",
  IDENTITY_VERIFIED = "identity_verified",
  ROLE_VERIFIED = "role_verified",
  AUTHORITY_REQUESTED = "authority_requested",
  AUTHORITY_GRANTED = "authority_granted",
  AUTHORITY_DENIED = "authority_denied",
  AUTHORITY_REVOKED = "authority_revoked",
  CAPTAIN_PRIORITY = "captain_priority",
  DUAL_AUTHORIZATION = "dual_authorization",
  SAFE_STATE_REQUEST = "safe_state_request",
  HARD_CONTROL_ENABLED = "hard_control_enabled",
  HARD_CONTROL_DISABLED = "hard_control_disabled"
}

export enum OperatorRole {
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

export enum CommandIntentType {
  ENGINE_POWER_STAGE_AUTHORIZATION = "engine_power_stage_authorization",
  STABILIZER_TEST_AUTHORIZATION = "stabilizer_test_authorization",
  FLIGHT_SURFACE_TEST_AUTHORIZATION = "flight_surface_test_authorization",
  MISSION_STATE_CONFIRMATION = "mission_state_confirmation",
  TAKEOFF_READY_CONFIRMATION = "takeoff_ready_confirmation",
  LANDING_WORKFLOW_CONFIRMATION = "landing_workflow_confirmation",
  SAFE_STATE_CONFIRMATION = "safe_state_confirmation",
  AUTHORITY_TRANSFER = "authority_transfer"
}

export enum BiometricDecision {
  APPROVE = "approve",
  DENY = "deny",
  REQUIRE_DUAL_AUTHORIZATION = "require_dual_authorization",
  ESCALATE_TO_CAPTAIN = "escalate_to_captain",
  ESCALATE_TO_SAFE_STATE = "escalate_to_safe_state",
  REVOKE = "revoke"
}

export enum SeatState {
  EMPTY = "empty",
  OCCUPIED = "occupied",
  STRAPPED_IN = "strapped_in",
  UNKNOWN = "unknown"
}

export enum ChallengeResponseState {
  NOT_REQUIRED = "not_required",
  PENDING = "pending",
  PASSED = "passed",
  FAILED = "failed"
}

export enum BehaviorMonitoringState {
  NORMAL = "normal",
  STRESS_FLAG = "stress_flag",
  COERCION_FLAG = "coercion_flag",
  UNCONSCIOUS_FLAG = "unconscious_flag",
  HOSTILE_FLAG = "hostile_flag"
}

export enum AuditEventType {
  SURFACE_SESSION_STARTED = "surface_session_started",
  HAND_DETECTED = "hand_detected",
  LIVENESS_VERIFIED = "liveness_verified",
  IDENTITY_VERIFIED = "identity_verified",
  ROLE_VERIFIED = "role_verified",
  AUTHORITY_REQUESTED = "authority_requested",
  AUTHORITY_GRANTED = "authority_granted",
  AUTHORITY_DENIED = "authority_denied",
  AUTHORITY_REVOKED = "authority_revoked",
  CAPTAIN_PRIORITY_GRANTED = "captain_priority_granted",
  DUAL_AUTHORIZATION_REQUIRED = "dual_authorization_required",
  SAFE_STATE_REQUESTED = "safe_state_requested",
  HARD_CONTROL_ENABLED = "hard_control_enabled",
  HARD_CONTROL_DISABLED = "hard_control_disabled",
  BAD_BIOMETRIC_SIGNAL = "bad_biometric_signal"
}

export interface OperatorProfile {
  operatorId: string;
  displayName: string;
  role: OperatorRole;
  credentialId: string;
  active: boolean;
}

export interface BiometricFeatures {
  handprintMatch: boolean;
  palmPressureValid: boolean;
  pulseDetected: boolean;
  gripBehaviorValid: boolean;
  contactDurationMs: number;
  seatState: SeatState;
  operatorPresence: boolean;
  behaviorState: BehaviorMonitoringState;
  challengeResponseState: ChallengeResponseState;
  confidence: number;

  deadHandDetected?: boolean;
  forcedContactDetected?: boolean;
  unconsciousContactDetected?: boolean;
  elbowContactDetected?: boolean;
}

export interface BiometricCommandIntent {
  commandId: string;
  intentType: CommandIntentType;
  requestedByOperatorId: string;
  surfaceId: BiometricSurfaceId;
  payload?: Record<string, any>;
  createdAt: Date;
}

export interface BiometricSurfaceSession {
  sessionId: string;
  surfaceId: BiometricSurfaceId;
  operator: OperatorProfile | null;
  state: BiometricSurfaceState;
  hardControlEnabled: boolean;
  authorityActive: boolean;
  captainPriorityActive: boolean;
  dualAuthorizationRequired: boolean;
  revoked: boolean;
  revokedReason: string | null;
  startedAt: Date;
  updatedAt: Date;
}

export interface BiometricAuthorizationResult {
  decision: BiometricDecision;
  surfaceId: BiometricSurfaceId;
  commandId: string | null;
  operatorId: string | null;
  reason: string;
  state: BiometricSurfaceState;
  hardControlEnabled: boolean;
  createdAt: Date;
}

export interface BiometricAuditEvent {
  auditId: string;
  eventType: AuditEventType;
  surfaceId: BiometricSurfaceId;
  sessionId: string | null;
  operatorId: string | null;
  commandId: string | null;
  details: Record<string, any>;
  createdAt: Date;
}

// ---------------- RULES DEFINITIONS -----------------

export const SURFACE_ALLOWED_ROLES: Record<BiometricSurfaceId, Set<OperatorRole>> = {
  [BiometricSurfaceId.CAPTAIN_CENTRAL]: new Set([
    OperatorRole.CAPTAIN,
    OperatorRole.MILITARY_HIGH_AUTHORITY,
    OperatorRole.AUTONOMOUS_SAFE_STATE_AUTHORITY
  ]),
  [BiometricSurfaceId.LEFT_COMMANDER]: new Set([
    OperatorRole.CAPTAIN,
    OperatorRole.COMMANDER,
    OperatorRole.FIRST_OFFICER
  ]),
  [BiometricSurfaceId.RIGHT_COMMANDER_FIRST_OFFICER]: new Set([
    OperatorRole.CAPTAIN,
    OperatorRole.COMMANDER,
    OperatorRole.FIRST_OFFICER
  ])
};

export const ROLE_COMMAND_PERMISSIONS: Record<OperatorRole, Set<CommandIntentType>> = {
  [OperatorRole.NO_AUTHORITY]: new Set(),
  [OperatorRole.OBSERVER]: new Set(),
  [OperatorRole.REGULATOR]: new Set(),

  [OperatorRole.MAINTENANCE_OPERATOR]: new Set([
    CommandIntentType.STABILIZER_TEST_AUTHORIZATION,
    CommandIntentType.FLIGHT_SURFACE_TEST_AUTHORIZATION
  ]),

  [OperatorRole.GROUND_OPERATOR]: new Set([
    CommandIntentType.MISSION_STATE_CONFIRMATION
  ]),

  [OperatorRole.FIRST_OFFICER]: new Set([
    CommandIntentType.STABILIZER_TEST_AUTHORIZATION,
    CommandIntentType.FLIGHT_SURFACE_TEST_AUTHORIZATION,
    CommandIntentType.MISSION_STATE_CONFIRMATION,
    CommandIntentType.LANDING_WORKFLOW_CONFIRMATION
  ]),

  [OperatorRole.COMMANDER]: new Set([
    CommandIntentType.ENGINE_POWER_STAGE_AUTHORIZATION,
    CommandIntentType.STABILIZER_TEST_AUTHORIZATION,
    CommandIntentType.FLIGHT_SURFACE_TEST_AUTHORIZATION,
    CommandIntentType.MISSION_STATE_CONFIRMATION,
    CommandIntentType.TAKEOFF_READY_CONFIRMATION,
    CommandIntentType.LANDING_WORKFLOW_CONFIRMATION,
    CommandIntentType.SAFE_STATE_CONFIRMATION,
    CommandIntentType.AUTHORITY_TRANSFER
  ]),

  [OperatorRole.CAPTAIN]: new Set([
    CommandIntentType.ENGINE_POWER_STAGE_AUTHORIZATION,
    CommandIntentType.STABILIZER_TEST_AUTHORIZATION,
    CommandIntentType.FLIGHT_SURFACE_TEST_AUTHORIZATION,
    CommandIntentType.MISSION_STATE_CONFIRMATION,
    CommandIntentType.TAKEOFF_READY_CONFIRMATION,
    CommandIntentType.LANDING_WORKFLOW_CONFIRMATION,
    CommandIntentType.SAFE_STATE_CONFIRMATION,
    CommandIntentType.AUTHORITY_TRANSFER
  ]),

  [OperatorRole.MISSION_OFFICER]: new Set([
    CommandIntentType.MISSION_STATE_CONFIRMATION
  ]),

  [OperatorRole.MILITARY_HIGH_AUTHORITY]: new Set([
    CommandIntentType.MISSION_STATE_CONFIRMATION,
    CommandIntentType.SAFE_STATE_CONFIRMATION,
    CommandIntentType.AUTHORITY_TRANSFER
  ]),

  [OperatorRole.AUTONOMOUS_SAFE_STATE_AUTHORITY]: new Set([
    CommandIntentType.SAFE_STATE_CONFIRMATION,
    CommandIntentType.AUTHORITY_TRANSFER
  ])
};

export const DUAL_AUTHORIZATION_REQUIRED = new Set([
  CommandIntentType.ENGINE_POWER_STAGE_AUTHORIZATION,
  CommandIntentType.TAKEOFF_READY_CONFIRMATION,
  CommandIntentType.AUTHORITY_TRANSFER
]);

export const CAPTAIN_PRIORITY_COMMANDS = new Set([
  CommandIntentType.TAKEOFF_READY_CONFIRMATION,
  CommandIntentType.SAFE_STATE_CONFIRMATION,
  CommandIntentType.AUTHORITY_TRANSFER
]);

export const MIN_CONTACT_DURATION_MS = 750;
export const MIN_CONFIDENCE = 0.85;

// ------------- UTILITY CLASSES -------------

export class BiometricFeatureValidator {
  validateHandDetected(features: BiometricFeatures): boolean {
    return features.operatorPresence && !features.elbowContactDetected;
  }

  validateLiveness(features: BiometricFeatures): boolean {
    if (features.deadHandDetected) return false;
    if (features.forcedContactDetected) return false;
    if (features.unconsciousContactDetected) return false;
    if ([
      BehaviorMonitoringState.COERCION_FLAG,
      BehaviorMonitoringState.UNCONSCIOUS_FLAG,
      BehaviorMonitoringState.HOSTILE_FLAG
    ].includes(features.behaviorState)) {
      return false;
    }

    return (
      features.pulseDetected &&
      features.palmPressureValid &&
      features.gripBehaviorValid &&
      features.contactDurationMs >= MIN_CONTACT_DURATION_MS &&
      [SeatState.OCCUPIED, SeatState.STRAPPED_IN].includes(features.seatState) &&
      features.confidence >= MIN_CONFIDENCE
    );
  }

  validateIdentity(operator: OperatorProfile, features: BiometricFeatures): boolean {
    return (
      operator.active &&
      !!operator.operatorId &&
      !!operator.credentialId &&
      features.handprintMatch
    );
  }

  validateChallengeResponse(features: BiometricFeatures): boolean {
    return [ChallengeResponseState.NOT_REQUIRED, ChallengeResponseState.PASSED].includes(
      features.challengeResponseState
    );
  }
}

export class BiometricAuditLogger {
  private events: BiometricAuditEvent[] = [];

  log(
    eventType: AuditEventType,
    surfaceId: BiometricSurfaceId,
    sessionId: string | null,
    operatorId: string | null,
    commandId: string | null,
    details: Record<string, any>
  ): BiometricAuditEvent {
    const event: BiometricAuditEvent = {
      auditId: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2),
      eventType,
      surfaceId,
      sessionId,
      operatorId,
      commandId,
      details,
      createdAt: new Date()
    };
    this.events.push(event);
    return event;
  }

  listEvents(): BiometricAuditEvent[] {
    return [...this.events];
  }
}

export class BiometricCommandSurface {
  public surfaceId: BiometricSurfaceId;
  private audit: BiometricAuditLogger;
  private validator: BiometricFeatureValidator;
  private session: BiometricSurfaceSession | null = null;

  constructor(surfaceId: BiometricSurfaceId, audit: BiometricAuditLogger) {
    this.surfaceId = surfaceId;
    this.audit = audit;
    this.validator = new BiometricFeatureValidator();
  }

  startSession(operator: OperatorProfile, features: BiometricFeatures): BiometricSurfaceSession {
    const session: BiometricSurfaceSession = {
      sessionId: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2),
      surfaceId: this.surfaceId,
      operator,
      state: BiometricSurfaceState.INACTIVE,
      hardControlEnabled: false,
      authorityActive: false,
      captainPriorityActive: false,
      dualAuthorizationRequired: false,
      revoked: false,
      revokedReason: null,
      startedAt: new Date(),
      updatedAt: new Date()
    };
    this.session = session;

    this.audit.log(
      AuditEventType.SURFACE_SESSION_STARTED,
      this.surfaceId,
      session.sessionId,
      operator.operatorId,
      null,
      { role: operator.role }
    );

    this.advanceInitialStates(session, operator, features);
    return session;
  }

  private advanceInitialStates(
    session: BiometricSurfaceSession,
    operator: OperatorProfile,
    features: BiometricFeatures
  ): void {
    if (!this.validator.validateHandDetected(features)) {
      this.denySession(session, "No valid hand detected.");
      return;
    }

    session.state = BiometricSurfaceState.HAND_DETECTED;

    this.audit.log(
      AuditEventType.HAND_DETECTED,
      this.surfaceId,
      session.sessionId,
      operator.operatorId,
      null,
      { contactDurationMs: features.contactDurationMs }
    );

    if (!this.validator.validateLiveness(features)) {
      this.denySession(session, "Liveness validation failed.");
      return;
    }

    session.state = BiometricSurfaceState.LIVENESS_VERIFIED;

    this.audit.log(
      AuditEventType.LIVENESS_VERIFIED,
      this.surfaceId,
      session.sessionId,
      operator.operatorId,
      null,
      { confidence: features.confidence }
    );

    if (!this.validator.validateIdentity(operator, features)) {
      this.denySession(session, "Identity validation failed.");
      return;
    }

    session.state = BiometricSurfaceState.IDENTITY_VERIFIED;

    this.audit.log(
      AuditEventType.IDENTITY_VERIFIED,
      this.surfaceId,
      session.sessionId,
      operator.operatorId,
      null,
      { credentialId: operator.credentialId }
    );

    if (!this.surfaceAllowsRole(operator.role)) {
      this.denySession(session, `Role ${operator.role} not allowed on ${this.surfaceId}.`);
      return;
    }

    session.state = BiometricSurfaceState.ROLE_VERIFIED;

    this.audit.log(
      AuditEventType.ROLE_VERIFIED,
      this.surfaceId,
      session.sessionId,
      operator.operatorId,
      null,
      { role: operator.role }
    );
  }

  requestAuthority(
    intent: BiometricCommandIntent,
    features: BiometricFeatures,
    dualAuthorizationPresent: boolean = false
  ): BiometricAuthorizationResult {
    const session = this.requireSession();

    if (session.revoked) {
      return this.result(
        BiometricDecision.DENY,
        intent,
        session,
        "Surface authority has been revoked.",
        BiometricSurfaceState.AUTHORITY_REVOKED,
        false
      );
    }

    if (!session.operator) {
      return this.result(
        BiometricDecision.DENY,
        intent,
        session,
        "No operator is attached to this surface session.",
        BiometricSurfaceState.AUTHORITY_DENIED,
        false
      );
    }

    session.state = BiometricSurfaceState.AUTHORITY_REQUESTED;

    this.audit.log(
      AuditEventType.AUTHORITY_REQUESTED,
      this.surfaceId,
      session.sessionId,
      session.operator.operatorId,
      intent.commandId,
      { intentType: intent.intentType }
    );

    const badSignalReason = this.detectBadSignal(features);
    if (badSignalReason) {
      this.revoke(badSignalReason);
      this.audit.log(
        AuditEventType.BAD_BIOMETRIC_SIGNAL,
        this.surfaceId,
        session.sessionId,
        session.operator.operatorId,
        intent.commandId,
        { reason: badSignalReason }
      );
      return this.result(
        BiometricDecision.REVOKE,
        intent,
        session,
        badSignalReason,
        BiometricSurfaceState.AUTHORITY_REVOKED,
        false
      );
    }

    if (!this.validator.validateChallengeResponse(features)) {
      return this.denyIntent(intent, session, "Challenge-response failed.");
    }

    const permissions = ROLE_COMMAND_PERMISSIONS[session.operator.role];
    if (!permissions || !permissions.has(intent.intentType)) {
      return this.denyIntent(
        intent,
        session,
        `Role ${session.operator.role} cannot request ${intent.intentType}.`
      );
    }

    if (DUAL_AUTHORIZATION_REQUIRED.has(intent.intentType) && !dualAuthorizationPresent) {
      session.state = BiometricSurfaceState.DUAL_AUTHORIZATION;
      session.dualAuthorizationRequired = true;
      session.hardControlEnabled = false;

      this.audit.log(
        AuditEventType.DUAL_AUTHORIZATION_REQUIRED,
        this.surfaceId,
        session.sessionId,
        session.operator.operatorId,
        intent.commandId,
        { intentType: intent.intentType }
      );

      return {
        decision: BiometricDecision.REQUIRE_DUAL_AUTHORIZATION,
        surfaceId: this.surfaceId,
        commandId: intent.commandId,
        operatorId: session.operator.operatorId,
        reason: "Dual authorization required.",
        state: session.state,
        hardControlEnabled: false,
        createdAt: new Date()
      };
    }

    if (CAPTAIN_PRIORITY_COMMANDS.has(intent.intentType) && session.operator.role !== OperatorRole.CAPTAIN) {
      return {
        decision: BiometricDecision.ESCALATE_TO_CAPTAIN,
        surfaceId: this.surfaceId,
        commandId: intent.commandId,
        operatorId: session.operator.operatorId,
        reason: "Captain priority required.",
        state: BiometricSurfaceState.CAPTAIN_PRIORITY,
        hardControlEnabled: false,
        createdAt: new Date()
      };
    }

    if (intent.intentType === CommandIntentType.SAFE_STATE_CONFIRMATION) {
      session.state = BiometricSurfaceState.SAFE_STATE_REQUEST;
      session.authorityActive = true;
      session.hardControlEnabled = false;

      this.audit.log(
        AuditEventType.SAFE_STATE_REQUESTED,
        this.surfaceId,
        session.sessionId,
        session.operator.operatorId,
        intent.commandId,
        { intentType: intent.intentType }
      );

      return {
        decision: BiometricDecision.APPROVE,
        surfaceId: this.surfaceId,
        commandId: intent.commandId,
        operatorId: session.operator.operatorId,
        reason: "Safe-state confirmation approved for simulation pipeline.",
        state: session.state,
        hardControlEnabled: false,
        createdAt: new Date()
      };
    }

    return this.grantAuthority(intent, session);
  }

  private grantAuthority(
    intent: BiometricCommandIntent,
    session: BiometricSurfaceSession
  ): BiometricAuthorizationResult {
    session.state = BiometricSurfaceState.AUTHORITY_GRANTED;
    session.authorityActive = true;

    this.audit.log(
      AuditEventType.AUTHORITY_GRANTED,
      this.surfaceId,
      session.sessionId,
      session.operator ? session.operator.operatorId : null,
      intent.commandId,
      { intentType: intent.intentType }
    );

    this.enableHardControl();

    return {
      decision: BiometricDecision.APPROVE,
      surfaceId: this.surfaceId,
      commandId: intent.commandId,
      operatorId: session.operator ? session.operator.operatorId : null,
      reason: "Biometric authority approved for simulated command intent.",
      state: session.state,
      hardControlEnabled: session.hardControlEnabled,
      createdAt: new Date()
    };
  }

  enableCaptainPriority(): void {
    const session = this.requireSession();
    if (!session.operator || session.operator.role !== OperatorRole.CAPTAIN) {
      this.denySession(session, "Captain priority requires captain role.");
      return;
    }

    session.state = BiometricSurfaceState.CAPTAIN_PRIORITY;
    session.captainPriorityActive = true;
    session.authorityActive = true;

    this.audit.log(
      AuditEventType.CAPTAIN_PRIORITY_GRANTED,
      this.surfaceId,
      session.sessionId,
      session.operator.operatorId,
      null,
      { state: session.state }
    );
  }

  enableHardControl(): void {
    const session = this.requireSession();
    session.state = BiometricSurfaceState.HARD_CONTROL_ENABLED;
    session.hardControlEnabled = true;

    this.audit.log(
      AuditEventType.HARD_CONTROL_ENABLED,
      this.surfaceId,
      session.sessionId,
      session.operator ? session.operator.operatorId : null,
      null,
      { simulationOnly: true }
    );
  }

  disableHardControl(reason: string): void {
    const session = this.requireSession();
    session.state = BiometricSurfaceState.HARD_CONTROL_DISABLED;
    session.hardControlEnabled = false;
    session.authorityActive = false;

    this.audit.log(
      AuditEventType.HARD_CONTROL_DISABLED,
      this.surfaceId,
      session.sessionId,
      session.operator ? session.operator.operatorId : null,
      null,
      { reason }
    );
  }

  revoke(reason: string): void {
    const session = this.requireSession();
    session.state = BiometricSurfaceState.AUTHORITY_REVOKED;
    session.hardControlEnabled = false;
    session.authorityActive = false;
    session.revoked = true;
    session.revokedReason = reason;

    this.audit.log(
      AuditEventType.AUTHORITY_REVOKED,
      this.surfaceId,
      session.sessionId,
      session.operator ? session.operator.operatorId : null,
      null,
      { reason }
    );
  }

  private detectBadSignal(features: BiometricFeatures): string | null {
    if (features.deadHandDetected) return "Dead-hand contact detected.";
    if (features.forcedContactDetected) return "Forced biometric contact detected.";
    if (features.unconsciousContactDetected) return "Unconscious contact detected.";
    if (features.elbowContactDetected) return "Elbow contact detected.";
    if (features.behaviorState === BehaviorMonitoringState.HOSTILE_FLAG) {
      return "Hostile behavior flag detected.";
    }
    if (features.behaviorState === BehaviorMonitoringState.COERCION_FLAG) {
      return "Coercion behavior flag detected.";
    }
    return null;
  }

  private denySession(session: BiometricSurfaceSession, reason: string): void {
    session.state = BiometricSurfaceState.AUTHORITY_DENIED;
    session.hardControlEnabled = false;
    session.authorityActive = false;

    this.audit.log(
      AuditEventType.AUTHORITY_DENIED,
      this.surfaceId,
      session.sessionId,
      session.operator ? session.operator.operatorId : null,
      null,
      { reason }
    );
  }

  private denyIntent(
    intent: BiometricCommandIntent,
    session: BiometricSurfaceSession,
    reason: string
  ): BiometricAuthorizationResult {
    session.state = BiometricSurfaceState.AUTHORITY_DENIED;
    session.hardControlEnabled = false;
    session.authorityActive = false;

    this.audit.log(
      AuditEventType.AUTHORITY_DENIED,
      this.surfaceId,
      session.sessionId,
      session.operator ? session.operator.operatorId : null,
      intent.commandId,
      { reason }
    );

    return {
      decision: BiometricDecision.DENY,
      surfaceId: this.surfaceId,
      commandId: intent.commandId,
      operatorId: session.operator ? session.operator.operatorId : null,
      reason,
      state: session.state,
      hardControlEnabled: false,
      createdAt: new Date()
    };
  }

  private result(
    decision: BiometricDecision,
    intent: BiometricCommandIntent,
    session: BiometricSurfaceSession,
    reason: string,
    state: BiometricSurfaceState,
    hardControlEnabled: boolean
  ): BiometricAuthorizationResult {
    session.state = state;
    session.hardControlEnabled = hardControlEnabled;

    return {
      decision,
      surfaceId: this.surfaceId,
      commandId: intent ? intent.commandId : null,
      operatorId: session.operator ? session.operator.operatorId : null,
      reason,
      state,
      hardControlEnabled,
      createdAt: new Date()
    };
  }

  private surfaceAllowsRole(role: OperatorRole): boolean {
    const allowed = SURFACE_ALLOWED_ROLES[this.surfaceId];
    return allowed ? allowed.has(role) : false;
  }

  private requireSession(): BiometricSurfaceSession {
    if (!this.session) {
      throw new Error(`No biometric session active for ${this.surfaceId}.`);
    }
    return this.session;
  }

  currentSession(): BiometricSurfaceSession | null {
    return this.session;
  }
}

export class BiometricCommandSystem {
  public audit: BiometricAuditLogger;
  public surfaces: Record<BiometricSurfaceId, BiometricCommandSurface>;

  constructor() {
    this.audit = new BiometricAuditLogger();
    this.surfaces = {
      [BiometricSurfaceId.CAPTAIN_CENTRAL]: new BiometricCommandSurface(
        BiometricSurfaceId.CAPTAIN_CENTRAL,
        this.audit
      ),
      [BiometricSurfaceId.LEFT_COMMANDER]: new BiometricCommandSurface(
        BiometricSurfaceId.LEFT_COMMANDER,
        this.audit
      ),
      [BiometricSurfaceId.RIGHT_COMMANDER_FIRST_OFFICER]: new BiometricCommandSurface(
        BiometricSurfaceId.RIGHT_COMMANDER_FIRST_OFFICER,
        this.audit
      )
    };
  }

  startSurfaceSession(
    surfaceId: BiometricSurfaceId,
    operator: OperatorProfile,
    features: BiometricFeatures
  ): BiometricSurfaceSession {
    return this.surfaces[surfaceId].startSession(operator, features);
  }

  requestAuthority(
    intent: BiometricCommandIntent,
    features: BiometricFeatures,
    dualAuthorizationPresent: boolean = false
  ): BiometricAuthorizationResult {
    const surface = this.surfaces[intent.surfaceId];
    return surface.requestAuthority(intent, features, dualAuthorizationPresent);
  }

  revokeSurface(surfaceId: BiometricSurfaceId, reason: string): void {
    this.surfaces[surfaceId].revoke(reason);
  }

  disableHardControl(surfaceId: BiometricSurfaceId, reason: string): void {
    this.surfaces[surfaceId].disableHardControl(reason);
  }

  enableCaptainPriority(): void {
    this.surfaces[BiometricSurfaceId.CAPTAIN_CENTRAL].enableCaptainPriority();
  }

  getSurfaceState(surfaceId: BiometricSurfaceId): BiometricSurfaceSession | null {
    return this.surfaces[surfaceId].currentSession();
  }

  listSurfaceStates(): Record<string, BiometricSurfaceSession | null> {
    return {
      [BiometricSurfaceId.CAPTAIN_CENTRAL]: this.surfaces[BiometricSurfaceId.CAPTAIN_CENTRAL].currentSession(),
      [BiometricSurfaceId.LEFT_COMMANDER]: this.surfaces[BiometricSurfaceId.LEFT_COMMANDER].currentSession(),
      [BiometricSurfaceId.RIGHT_COMMANDER_FIRST_OFFICER]: this.surfaces[BiometricSurfaceId.RIGHT_COMMANDER_FIRST_OFFICER].currentSession()
    };
  }

  auditEvents(): BiometricAuditEvent[] {
    return this.audit.listEvents();
  }
}
