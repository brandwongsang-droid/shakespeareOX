"""
Shakespeare OS — Biometric Command System schemas
"""

from dataclasses import dataclass, field
from datetime import datetime
from enum import Enum
from typing import Any, Dict, List, Optional, Set
from uuid import uuid4


class BiometricSurfaceId(str, Enum):
    CAPTAIN_CENTRAL = "captain_central_biometric_surface"
    LEFT_COMMANDER = "left_commander_biometric_surface"
    RIGHT_COMMANDER_FIRST_OFFICER = "right_commander_first_officer_biometric_surface"


class BiometricSurfaceState(str, Enum):
    INACTIVE = "inactive"
    HAND_DETECTED = "hand_detected"
    LIVENESS_VERIFIED = "liveness_verified"
    IDENTITY_VERIFIED = "identity_verified"
    ROLE_VERIFIED = "role_verified"
    AUTHORITY_REQUESTED = "authority_requested"
    AUTHORITY_GRANTED = "authority_granted"
    AUTHORITY_DENIED = "authority_denied"
    AUTHORITY_REVOKED = "authority_revoked"
    CAPTAIN_PRIORITY = "captain_priority"
    DUAL_AUTHORIZATION = "dual_authorization"
    SAFE_STATE_REQUEST = "safe_state_request"
    HARD_CONTROL_ENABLED = "hard_control_enabled"
    HARD_CONTROL_DISABLED = "hard_control_disabled"


class OperatorRole(str, Enum):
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


class CommandIntentType(str, Enum):
    ENGINE_POWER_STAGE_AUTHORIZATION = "engine_power_stage_authorization"
    STABILIZER_TEST_AUTHORIZATION = "stabilizer_test_authorization"
    FLIGHT_SURFACE_TEST_AUTHORIZATION = "flight_surface_test_authorization"
    MISSION_STATE_CONFIRMATION = "mission_state_confirmation"
    TAKEOFF_READY_CONFIRMATION = "takeoff_ready_confirmation"
    LANDING_WORKFLOW_CONFIRMATION = "landing_workflow_confirmation"
    SAFE_STATE_CONFIRMATION = "safe_state_confirmation"
    AUTHORITY_TRANSFER = "authority_transfer"


class BiometricDecision(str, Enum):
    APPROVE = "approve"
    DENY = "deny"
    REQUIRE_DUAL_AUTHORIZATION = "require_dual_authorization"
    ESCALATE_TO_CAPTAIN = "escalate_to_captain"
    ESCALATE_TO_SAFE_STATE = "escalate_to_safe_state"
    REVOKE = "revoke"


class SeatState(str, Enum):
    EMPTY = "empty"
    OCCUPIED = "occupied"
    STRAPPED_IN = "strapped_in"
    UNKNOWN = "unknown"


class ChallengeResponseState(str, Enum):
    NOT_REQUIRED = "not_required"
    PENDING = "pending"
    PASSED = "passed"
    FAILED = "failed"


class BehaviorMonitoringState(str, Enum):
    NORMAL = "normal"
    STRESS_FLAG = "stress_flag"
    COERCION_FLAG = "coercion_flag"
    UNCONSCIOUS_FLAG = "unconscious_flag"
    HOSTILE_FLAG = "hostile_flag"


class AuditEventType(str, Enum):
    SURFACE_SESSION_STARTED = "surface_session_started"
    HAND_DETECTED = "hand_detected"
    LIVENESS_VERIFIED = "liveness_verified"
    IDENTITY_VERIFIED = "identity_verified"
    ROLE_VERIFIED = "role_verified"
    AUTHORITY_REQUESTED = "authority_requested"
    AUTHORITY_GRANTED = "authority_granted"
    AUTHORITY_DENIED = "authority_denied"
    AUTHORITY_REVOKED = "authority_revoked"
    CAPTAIN_PRIORITY_GRANTED = "captain_priority_granted"
    DUAL_AUTHORIZATION_REQUIRED = "dual_authorization_required"
    SAFE_STATE_REQUESTED = "safe_state_requested"
    HARD_CONTROL_ENABLED = "hard_control_enabled"
    HARD_CONTROL_DISABLED = "hard_control_disabled"
    BAD_BIOMETRIC_SIGNAL = "bad_biometric_signal"


@dataclass(frozen=True)
class OperatorProfile:
    operator_id: str
    display_name: str
    role: OperatorRole
    credential_id: str
    active: bool = True


@dataclass(frozen=True)
class BiometricFeatures:
    handprint_match: bool
    palm_pressure_valid: bool
    pulse_detected: bool
    grip_behavior_valid: bool
    contact_duration_ms: int
    seat_state: SeatState
    operator_presence: bool
    behavior_state: BehaviorMonitoringState
    challenge_response_state: ChallengeResponseState
    confidence: float

    dead_hand_detected: bool = False
    forced_contact_detected: bool = False
    unconscious_contact_detected: bool = False
    elbow_contact_detected: bool = False


@dataclass(frozen=True)
class BiometricCommandIntent:
    command_id: str
    intent_type: CommandIntentType
    requested_by_operator_id: str
    surface_id: BiometricSurfaceId
    payload: Dict[str, Any] = field(default_factory=dict)
    created_at: datetime = field(default_factory=datetime.utcnow)


@dataclass
class BiometricSurfaceSession:
    session_id: str
    surface_id: BiometricSurfaceId
    operator: Optional[OperatorProfile]
    state: BiometricSurfaceState = BiometricSurfaceState.INACTIVE
    hard_control_enabled: bool = False
    authority_active: bool = False
    captain_priority_active: bool = False
    dual_authorization_required: bool = False
    revoked: bool = False
    revoked_reason: Optional[str] = None
    started_at: datetime = field(default_factory=datetime.utcnow)
    updated_at: datetime = field(default_factory=datetime.utcnow)


@dataclass(frozen=True)
class BiometricAuthorizationResult:
    decision: BiometricDecision
    surface_id: BiometricSurfaceId
    command_id: Optional[str]
    operator_id: Optional[str]
    reason: str
    state: BiometricSurfaceState
    hard_control_enabled: bool
    created_at: datetime = field(default_factory=datetime.utcnow)


@dataclass(frozen=True)
class BiometricAuditEvent:
    event_type: AuditEventType
    surface_id: BiometricSurfaceId
    session_id: Optional[str]
    operator_id: Optional[str]
    command_id: Optional[str]
    details: Dict[str, Any]
    audit_id: str = field(default_factory=lambda: str(uuid4()))
    created_at: datetime = field(default_factory=datetime.utcnow)
