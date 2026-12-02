"""
Shakespeare OS — Authority Model

Simulation-only authority system.
This code does not control real aircraft hardware.
It evaluates conceptual command intent, authority, safety, and audit state.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timezone
from enum import Enum
from typing import Any, Dict, List, Optional, Set
from uuid import uuid4


class Role(str, Enum):
    NO_AUTHORITY = "no_authority"
    OBSERVER = "observer"
    MAINTENANCE_OPERATOR = "maintenance_operator"
    GROUND_OPERATOR = "ground_operator"
    FIRST_OFFICER = "first_officer"
    COMMANDER = "commander"
    CAPTAIN = "captain"
    MISSION_OFFICER = "mission_officer"
    REGULATOR = "regulator"
    MILITARY_HIGH_AUTHORITY = "military_high_authority"
    AUTONOMOUS_SAFE_STATE_AUTHORITY = "autonomous_safe_state_authority"


class AuthorityState(str, Enum):
    INACTIVE = "inactive"
    AUTHENTICATED = "authenticated"
    ASSIST_AUTHORITY = "assist_authority"
    PRIMARY_AUTHORITY = "primary_authority"
    CAPTAIN_PRIORITY = "captain_priority"
    DUAL_COMMAND_REQUIRED = "dual_command_required"
    MILITARY_HIGH_AUTHORITY = "military_high_authority"
    AUTHORITY_CONFLICT = "authority_conflict"
    AUTHORITY_REVOKED = "authority_revoked"
    SAFE_STATE_AUTHORITY = "safe_state_authority"
    DEGRADED_AUTHORITY = "degraded_authority"


class CommandDecision(str, Enum):
    APPROVE = "approve"
    MODIFY = "modify"
    REJECT = "reject"
    ESCALATE = "escalate"


class AircraftMode(str, Enum):
    PARKED = "parked"
    MAINTENANCE = "maintenance"
    GROUND_OPS = "ground_ops"
    TAXI = "taxi"
    TAKEOFF_READY = "takeoff_ready"
    CLIMB = "climb"
    CRUISE = "cruise"
    DESCENT = "descent"
    LANDING = "landing"
    EMERGENCY = "emergency"
    SAFE_STATE = "safe_state"


class AirspaceMode(str, Enum):
    DEFENSE = "defense"
    NAS = "nas"
    FAA_REGULATOR = "faa_regulator"
    COMMERCIAL = "commercial"
    WARFIGHTER = "warfighter"
    EMERGENCY = "emergency"


class CommandIntentType(str, Enum):
    SYSTEM_STATUS = "system_status"
    MAINTENANCE_CHECK = "maintenance_check"
    GROUND_MOVE = "ground_move"
    ENGINE_POWER_STAGE = "engine_power_stage"
    FLIGHT_SURFACE_TEST = "flight_surface_test"
    ROUTE_CHANGE = "route_change"
    MISSION_REROUTE = "mission_reroute"
    AIRSPACE_MODE_CHANGE = "airspace_mode_change"
    AUTHORITY_TRANSFER = "authority_transfer"
    SAFE_STATE_REQUEST = "safe_state_request"
    EMERGENCY_DECLARATION = "emergency_declaration"
    WARFIGHTER_MODE_REQUEST = "warfighter_mode_request"


class RiskLevel(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class AuditEventType(str, Enum):
    IDENTITY_AUTHENTICATED = "identity_authenticated"
    BIOMETRIC_VERIFIED = "biometric_verified"
    VOICE_VERIFIED = "voice_verified"
    AUTHORITY_GRANTED = "authority_granted"
    AUTHORITY_REVOKED = "authority_revoked"
    AUTHORITY_TRANSFERRED = "authority_transferred"
    COMMAND_APPROVED = "command_approved"
    COMMAND_MODIFIED = "command_modified"
    COMMAND_REJECTED = "command_rejected"
    COMMAND_ESCALATED = "command_escalated"
    AUTHORITY_CONFLICT_DETECTED = "authority_conflict_detected"
    BAD_ACTOR_SIGNAL_DETECTED = "bad_actor_signal_detected"
    SAFE_STATE_ENTERED = "safe_state_entered"


@dataclass
class OperatorIdentity:
    operator_id: str
    display_name: str
    role: Role
    credential_id: str
    active: bool = True


@dataclass
class BiometricSignal:
    hand_detected: bool
    liveness_verified: bool
    pulse_detected: bool
    pressure_pattern_valid: bool
    dead_hand_detected: Optional[bool] = False
    forced_contact_detected: Optional[bool] = False
    unconscious_contact_detected: Optional[bool] = False
    confidence: float = 1.0


@dataclass
class VoiceSignal:
    speaker_verified: bool
    challenge_response_passed: bool
    stress_flag: Optional[bool] = False
    confidence: float = 1.0


@dataclass
class DigitalTwinSafetyState:
    safe: bool
    risk_level: RiskLevel
    mismatch_score: float
    reason: str


@dataclass
class EdgeHealthState:
    healthy: bool
    degraded_modules: List[str] = field(default_factory=list)
    failed_modules: List[str] = field(default_factory=list)
    reason: str = "nominal"


@dataclass
class MissionContext:
    mission_id: str
    aircraft_mode: AircraftMode
    airspace_mode: AirspaceMode
    route_locked: Optional[bool] = False
    high_authority_active: Optional[bool] = False
    emergency_active: Optional[bool] = False


@dataclass
class CommandIntent:
    command_id: str
    intent_type: CommandIntentType
    requested_by: str
    payload: Dict[str, Any] = field(default_factory=dict)
    created_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))


@dataclass
class AuthoritySession:
    session_id: str
    operator: OperatorIdentity
    state: AuthorityState
    authenticated_at: Optional[datetime] = None
    biometric_verified: bool = False
    voice_verified: bool = False
    revoked: bool = False
    revoked_reason: Optional[str] = None
    last_updated_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))


@dataclass
class AuthorityDecision:
    decision: CommandDecision
    command_id: str
    operator_id: str
    reason: str
    modified_payload: Optional[Dict[str, Any]] = None
    escalation_target: Optional[Role] = None
    created_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))


@dataclass
class AuditEvent:
    event_type: AuditEventType
    details: Dict[str, Any]
    operator_id: Optional[str] = None
    command_id: Optional[str] = None
    created_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))
    audit_id: str = field(default_factory=lambda: str(uuid4()))


# Permissions matrix
ROLE_PERMISSIONS: Dict[Role, Set[CommandIntentType]] = {
    Role.NO_AUTHORITY: set(),
    Role.OBSERVER: {CommandIntentType.SYSTEM_STATUS},
    Role.MAINTENANCE_OPERATOR: {
        CommandIntentType.SYSTEM_STATUS,
        CommandIntentType.MAINTENANCE_CHECK,
    },
    Role.GROUND_OPERATOR: {
        CommandIntentType.SYSTEM_STATUS,
        CommandIntentType.MAINTENANCE_CHECK,
        CommandIntentType.GROUND_MOVE,
    },
    Role.FIRST_OFFICER: {
        CommandIntentType.SYSTEM_STATUS,
        CommandIntentType.ENGINE_POWER_STAGE,
        CommandIntentType.FLIGHT_SURFACE_TEST,
        CommandIntentType.ROUTE_CHANGE,
        CommandIntentType.EMERGENCY_DECLARATION,
    },
    Role.COMMANDER: {
        CommandIntentType.SYSTEM_STATUS,
        CommandIntentType.ENGINE_POWER_STAGE,
        CommandIntentType.FLIGHT_SURFACE_TEST,
        CommandIntentType.ROUTE_CHANGE,
        CommandIntentType.MISSION_REROUTE,
        CommandIntentType.AIRSPACE_MODE_CHANGE,
        CommandIntentType.AUTHORITY_TRANSFER,
        CommandIntentType.EMERGENCY_DECLARATION,
        CommandIntentType.SAFE_STATE_REQUEST,
    },
    Role.CAPTAIN: {
        CommandIntentType.SYSTEM_STATUS,
        CommandIntentType.ENGINE_POWER_STAGE,
        CommandIntentType.FLIGHT_SURFACE_TEST,
        CommandIntentType.ROUTE_CHANGE,
        CommandIntentType.MISSION_REROUTE,
        CommandIntentType.AIRSPACE_MODE_CHANGE,
        CommandIntentType.AUTHORITY_TRANSFER,
        CommandIntentType.EMERGENCY_DECLARATION,
        CommandIntentType.SAFE_STATE_REQUEST,
        CommandIntentType.WARFIGHTER_MODE_REQUEST,
    },
    Role.MISSION_OFFICER: {
        CommandIntentType.SYSTEM_STATUS,
        CommandIntentType.MISSION_REROUTE,
        CommandIntentType.AIRSPACE_MODE_CHANGE,
    },
    Role.REGULATOR: {CommandIntentType.SYSTEM_STATUS},
    Role.MILITARY_HIGH_AUTHORITY: {
        CommandIntentType.SYSTEM_STATUS,
        CommandIntentType.ROUTE_CHANGE,
        CommandIntentType.MISSION_REROUTE,
        CommandIntentType.AIRSPACE_MODE_CHANGE,
        CommandIntentType.AUTHORITY_TRANSFER,
        CommandIntentType.EMERGENCY_DECLARATION,
        CommandIntentType.SAFE_STATE_REQUEST,
        CommandIntentType.WARFIGHTER_MODE_REQUEST,
    },
    Role.AUTONOMOUS_SAFE_STATE_AUTHORITY: {
        CommandIntentType.SAFE_STATE_REQUEST,
        CommandIntentType.EMERGENCY_DECLARATION,
        CommandIntentType.AUTHORITY_TRANSFER,
    },
}

HIGH_RISK_COMMANDS = {
    CommandIntentType.ENGINE_POWER_STAGE,
    CommandIntentType.FLIGHT_SURFACE_TEST,
    CommandIntentType.ROUTE_CHANGE,
    CommandIntentType.MISSION_REROUTE,
    CommandIntentType.AIRSPACE_MODE_CHANGE,
    CommandIntentType.WARFIGHTER_MODE_REQUEST,
}

DUAL_COMMAND_REQUIRED = {
    CommandIntentType.ENGINE_POWER_STAGE,
    CommandIntentType.AIRSPACE_MODE_CHANGE,
    CommandIntentType.WARFIGHTER_MODE_REQUEST,
}


class AuthorityAuditVault:
    def __init__(self) -> None:
        self._events: List[AuditEvent] = []

    def log(
        self,
        event_type: AuditEventType,
        details: Dict[str, Any],
        operator_id: Optional[str] = None,
        command_id: Optional[str] = None,
    ) -> AuditEvent:
        event = AuditEvent(
            event_type=event_type,
            details=details,
            operator_id=operator_id,
            command_id=command_id,
        )
        self._events.append(event)
        return event

    def list_events(self) -> List[AuditEvent]:
        return list(self._events)


class IdentityAuthenticator:
    def authenticate(self, operator: OperatorIdentity) -> bool:
        return operator.active and bool(operator.operator_id) and bool(operator.credential_id)


class BiometricVerifier:
    def verify(self, signal: BiometricSignal) -> bool:
        if not signal.hand_detected:
            return False
        if not signal.liveness_verified:
            return False
        if not signal.pulse_detected:
            return False
        if not signal.pressure_pattern_valid:
            return False
        if signal.dead_hand_detected:
            return False
        if signal.forced_contact_detected:
            return False
        if signal.unconscious_contact_detected:
            return False
        return signal.confidence >= 0.80


class VoiceVerifier:
    def verify(self, signal: VoiceSignal) -> bool:
        return (
            signal.speaker_verified
            and signal.challenge_response_passed
            and signal.confidence >= 0.75
        )


class BadActorDetector:
    def evaluate(
        self,
        command: CommandIntent,
        session: AuthoritySession,
        biometric: Optional[BiometricSignal],
        voice: Optional[VoiceSignal],
        twin: DigitalTwinSafetyState,
        active_sessions: List[AuthoritySession],
    ) -> Dict[str, Any]:
        reasons = []

        if biometric:
            if biometric.forced_contact_detected:
                reasons.append("Forced biometric contact detected.")
            if biometric.dead_hand_detected:
                reasons.append("Dead-hand contact detected.")
            if biometric.unconscious_contact_detected:
                reasons.append("Unconscious contact detected.")

        if voice and voice.stress_flag:
            reasons.append("Voice stress flag detected.")

        if (
            command.intent_type in HIGH_RISK_COMMANDS
            and twin.risk_level in (RiskLevel.HIGH, RiskLevel.CRITICAL)
        ):
            reasons.append("Unsafe high-risk command request detected.")

        if self._has_conflicting_authority(session, active_sessions):
            reasons.append("Conflicting authority sessions detected.")

        if command.payload.get("hostile_command_flag") is True:
            reasons.append("Hostile command attempt flag detected.")

        if reasons:
            return {
                "detected": True,
                "reasons": reasons,
                "recommended_action": "revoke_or_escalate",
            }

        return {"detected": False, "reasons": [], "recommended_action": "continue"}

    def _has_conflicting_authority(
        self, session: AuthoritySession, active_sessions: List[AuthoritySession]
    ) -> bool:
        primary_sessions = [
            s
            for s in active_sessions
            if not s.revoked
            and s.state
            in (
                AuthorityState.PRIMARY_AUTHORITY,
                AuthorityState.CAPTAIN_PRIORITY,
                AuthorityState.MILITARY_HIGH_AUTHORITY,
            )
        ]
        if len(primary_sessions) <= 1:
            return False
        return any(s.operator.operator_id != session.operator.operator_id for s in primary_sessions)


class AuthorityManager:
    def __init__(self) -> None:
        self.audit = AuthorityAuditVault()
        self.identity_authenticator = IdentityAuthenticator()
        self.biometric_verifier = BiometricVerifier()
        self.voice_verifier = VoiceVerifier()
        self.bad_actor_detector = BadActorDetector()
        self._sessions: Dict[str, AuthoritySession] = {}

    def create_session(
        self,
        operator: OperatorIdentity,
        biometric: Optional[BiometricSignal] = None,
        voice: Optional[VoiceSignal] = None,
    ) -> AuthoritySession:
        session_id = str(uuid4())
        session = AuthoritySession(
            session_id=session_id,
            operator=operator,
            state=AuthorityState.INACTIVE,
            biometric_verified=False,
            voice_verified=False,
            revoked=False,
        )

        if not self.identity_authenticator.authenticate(operator):
            session.state = AuthorityState.AUTHORITY_REVOKED
            session.revoked = True
            session.revoked_reason = "Identity authentication failed."
            self._sessions[session_id] = session
            return session

        session.state = AuthorityState.AUTHENTICATED
        session.authenticated_at = datetime.now(timezone.utc)

        self.audit.log(
            AuditEventType.IDENTITY_AUTHENTICATED,
            {"role": operator.role},
            operator.operator_id,
        )

        if biometric:
            session.biometric_verified = self.biometric_verifier.verify(biometric)
            if session.biometric_verified:
                self.audit.log(
                    AuditEventType.BIOMETRIC_VERIFIED,
                    {"confidence": biometric.confidence},
                    operator.operator_id,
                )

        if voice:
            session.voice_verified = self.voice_verifier.verify(voice)
            if session.voice_verified:
                self.audit.log(
                    AuditEventType.VOICE_VERIFIED,
                    {"confidence": voice.confidence},
                    operator.operator_id,
                )

        session.state = self._initial_authority_state(operator.role)
        session.last_updated_at = datetime.now(timezone.utc)
        self._sessions[session_id] = session

        self.audit.log(
            AuditEventType.AUTHORITY_GRANTED,
            {"session_id": session_id, "state": session.state},
            operator.operator_id,
        )

        return session

    def _initial_authority_state(self, role: Role) -> AuthorityState:
        if role == Role.NO_AUTHORITY:
            return AuthorityState.INACTIVE
        if role in (
            Role.OBSERVER,
            Role.REGULATOR,
            Role.MAINTENANCE_OPERATOR,
            Role.GROUND_OPERATOR,
        ):
            return AuthorityState.ASSIST_AUTHORITY
        if role in (Role.FIRST_OFFICER, Role.COMMANDER, Role.MISSION_OFFICER):
            return AuthorityState.PRIMARY_AUTHORITY
        if role == Role.CAPTAIN:
            return AuthorityState.CAPTAIN_PRIORITY
        if role == Role.MILITARY_HIGH_AUTHORITY:
            return AuthorityState.MILITARY_HIGH_AUTHORITY
        if role == Role.AUTONOMOUS_SAFE_STATE_AUTHORITY:
            return AuthorityState.SAFE_STATE_AUTHORITY
        return AuthorityState.INACTIVE

    def evaluate_command(
        self,
        session_id: str,
        command: CommandIntent,
        mission: MissionContext,
        twin: DigitalTwinSafetyState,
        edge_health: EdgeHealthState,
        biometric: Optional[BiometricSignal] = None,
        voice: Optional[VoiceSignal] = None,
    ) -> AuthorityDecision:
        session = self._require_session(session_id)

        if session.revoked or session.state == AuthorityState.AUTHORITY_REVOKED:
            return self._reject(command, session, "Authority has been revoked.")

        bad_actor_report = self.bad_actor_detector.evaluate(
            command, session, biometric, voice, twin, list(self._sessions.values())
        )

        if bad_actor_report["detected"]:
            self.audit.log(
                AuditEventType.BAD_ACTOR_SIGNAL_DETECTED,
                {
                    "reasons": bad_actor_report["reasons"],
                    "recommended_action": bad_actor_report["recommended_action"],
                },
                session.operator.operator_id,
                command.command_id,
            )
            self.revoke_authority(
                session.session_id, "; ".join(bad_actor_report["reasons"])
            )
            return AuthorityDecision(
                decision=CommandDecision.ESCALATE,
                command_id=command.command_id,
                operator_id=session.operator.operator_id,
                reason="Bad actor signals detected. Authority revoked and command escalated.",
                escalation_target=Role.CAPTAIN,
            )

        if not self._role_can_request(session.operator.role, command.intent_type):
            return self._reject(
                command,
                session,
                f"Role {session.operator.role} cannot request {command.intent_type}.",
            )

        if not self._mode_allows_command(mission, command):
            return self._reject(
                command,
                session,
                f"Aircraft mode {mission.aircraft_mode} or airspace mode {mission.airspace_mode} does not allow command.",
            )

        if not edge_health.healthy:
            return self._escalate(
                command,
                session,
                f"Edge health degraded: {edge_health.reason}",
                Role.CAPTAIN,
            )

        if not twin.safe:
            if twin.risk_level == RiskLevel.CRITICAL:
                return self._escalate(
                    command,
                    session,
                    f"Digital twin reports critical risk: {twin.reason}",
                    Role.AUTONOMOUS_SAFE_STATE_AUTHORITY,
                )

            return self._modify(
                command,
                session,
                f"Digital twin reports risk: {twin.reason}",
                {
                    **command.payload,
                    "restricted_by_digital_twin": True,
                    "risk_level": twin.risk_level,
                },
            )

        if command.intent_type in DUAL_COMMAND_REQUIRED:
            if session.state not in (
                AuthorityState.CAPTAIN_PRIORITY,
                AuthorityState.MILITARY_HIGH_AUTHORITY,
                AuthorityState.SAFE_STATE_AUTHORITY,
            ):
                session.state = AuthorityState.DUAL_COMMAND_REQUIRED
                session.last_updated_at = datetime.now(timezone.utc)
                return self._escalate(
                    command, session, "Dual-command approval required.", Role.CAPTAIN
                )

        return self._approve(command, session, "Command intent approved for simulation pipeline.")

    def revoke_authority(self, session_id: str, reason: str) -> AuthoritySession:
        session = self._require_session(session_id)
        session.revoked = True
        session.revoked_reason = reason
        session.state = AuthorityState.AUTHORITY_REVOKED
        session.last_updated_at = datetime.now(timezone.utc)

        self.audit.log(
            AuditEventType.AUTHORITY_REVOKED,
            {"session_id": session.session_id, "reason": reason},
            session.operator.operator_id,
        )

        return session

    def transfer_authority(
        self, from_session_id: str, to_session_id: str, reason: str
    ) -> AuthoritySession:
        from_session = self._require_session(from_session_id)
        to_session = self._require_session(to_session_id)

        from_session.state = AuthorityState.ASSIST_AUTHORITY
        to_session.state = self._initial_authority_state(to_session.operator.role)
        from_session.last_updated_at = datetime.now(timezone.utc)
        to_session.last_updated_at = datetime.now(timezone.utc)

        self.audit.log(
            AuditEventType.AUTHORITY_TRANSFERRED,
            {
                "from_operator_id": from_session.operator.operator_id,
                "to_operator_id": to_session.operator.operator_id,
                "new_state": to_session.state,
                "reason": reason,
            },
            to_session.operator.operator_id,
        )

        return to_session

    def transfer_to_safe_state_authority(self, reason: str) -> AuthoritySession:
        operator = OperatorIdentity(
            operator_id="autonomous_safe_state_manager",
            display_name="Autonomous Safe-State Manager",
            role=Role.AUTONOMOUS_SAFE_STATE_AUTHORITY,
            credential_id="SIM_SAFE_STATE_AUTHORITY",
            active=True,
        )
        session = self.create_session(operator)
        session.state = AuthorityState.SAFE_STATE_AUTHORITY

        self.audit.log(
            AuditEventType.SAFE_STATE_ENTERED,
            {"reason": reason},
            session.operator.operator_id,
        )

        return session

    def _role_can_request(self, role: Role, intent_type: CommandIntentType) -> bool:
        perms = ROLE_PERMISSIONS.get(role, set())
        return intent_type in perms

    def _mode_allows_command(self, mission: MissionContext, command: CommandIntent) -> bool:
        if mission.aircraft_mode == AircraftMode.SAFE_STATE:
            return command.intent_type in (
                CommandIntentType.SYSTEM_STATUS,
                CommandIntentType.SAFE_STATE_REQUEST,
                CommandIntentType.EMERGENCY_DECLARATION,
            )

        if mission.aircraft_mode == AircraftMode.MAINTENANCE:
            return command.intent_type in (
                CommandIntentType.SYSTEM_STATUS,
                CommandIntentType.MAINTENANCE_CHECK,
            )

        if mission.airspace_mode == AirspaceMode.FAA_REGULATOR:
            return command.intent_type == CommandIntentType.SYSTEM_STATUS

        if mission.airspace_mode == AirspaceMode.WARFIGHTER:
            return command.intent_type != CommandIntentType.WARFIGHTER_MODE_REQUEST

        return True

    def _approve(
        self, command: CommandIntent, session: AuthoritySession, reason: str
    ) -> AuthorityDecision:
        self.audit.log(
            AuditEventType.COMMAND_APPROVED,
            {"reason": reason},
            session.operator.operator_id,
            command.command_id,
        )
        return AuthorityDecision(
            decision=CommandDecision.APPROVE,
            command_id=command.command_id,
            operator_id=session.operator.operator_id,
            reason=reason,
        )

    def _modify(
        self,
        command: CommandIntent,
        session: AuthoritySession,
        reason: str,
        modified_payload: Dict[str, Any],
    ) -> AuthorityDecision:
        self.audit.log(
            AuditEventType.COMMAND_MODIFIED,
            {"reason": reason, "modified_payload": modified_payload},
            session.operator.operator_id,
            command.command_id,
        )
        return AuthorityDecision(
            decision=CommandDecision.MODIFY,
            command_id=command.command_id,
            operator_id=session.operator.operator_id,
            reason=reason,
            modified_payload=modified_payload,
        )

    def _reject(
        self, command: CommandIntent, session: AuthoritySession, reason: str
    ) -> AuthorityDecision:
        self.audit.log(
            AuditEventType.COMMAND_REJECTED,
            {"reason": reason},
            session.operator.operator_id,
            command.command_id,
        )
        return AuthorityDecision(
            decision=CommandDecision.REJECT,
            command_id=command.command_id,
            operator_id=session.operator.operator_id,
            reason=reason,
        )

    def _escalate(
        self, command: CommandIntent, session: AuthoritySession, reason: str, target: Role
    ) -> AuthorityDecision:
        self.audit.log(
            AuditEventType.COMMAND_ESCALATED,
            {"reason": reason, "target": target},
            session.operator.operator_id,
            command.command_id,
        )
        return AuthorityDecision(
            decision=CommandDecision.ESCALATE,
            command_id=command.command_id,
            operator_id=session.operator.operator_id,
            reason=reason,
            escalation_target=target,
        )

    def _require_session(self, session_id: str) -> AuthoritySession:
        sess = self._sessions.get(session_id)
        if not sess:
            raise KeyError(f"Unknown authority session: {session_id}")
        return sess

    def list_sessions(self) -> List[AuthoritySession]:
        return list(self._sessions.values())

    def audit_events(self) -> List[AuditEvent]:
        return self.audit.list_events()
