"""
Shakespeare OS — Biometric Command System edge controller
"""

from typing import Optional, Tuple
from uuid import uuid4
from modules.biometric_command.schemas import (
    BiometricSurfaceId,
    BiometricFeatures,
    OperatorProfile,
    BiometricSurfaceSession,
    BiometricSurfaceState,
    BiometricCommandIntent,
    BiometricAuthorizationResult,
    BiometricDecision,
    AuditEventType,
    BehaviorMonitoringState,
)
from modules.biometric_command.audit import BiometricAuditLogger
from modules.biometric_command.authority_rules import (
    BiometricFeatureValidator,
    SURFACE_ALLOWED_ROLES,
    ROLE_COMMAND_PERMISSIONS,
    DUAL_AUTHORIZATION_REQUIRED,
    CAPTAIN_PRIORITY_COMMANDS,
    OperatorRole,
    CommandIntentType,
)


class BiometricCommandSurface:
    def __init__(self, surface_id: BiometricSurfaceId, audit: BiometricAuditLogger) -> None:
        self.surface_id = surface_id
        self.audit = audit
        self.validator = BiometricFeatureValidator()
        self._session: Optional[BiometricSurfaceSession] = None

    def start_session(
        self,
        operator: OperatorProfile,
        features: BiometricFeatures,
    ) -> BiometricSurfaceSession:
        session = BiometricSurfaceSession(
            session_id=str(uuid4()),
            surface_id=self.surface_id,
            operator=operator,
            state=BiometricSurfaceState.INACTIVE,
        )
        self._session = session

        self.audit.log(
            event_type=AuditEventType.SURFACE_SESSION_STARTED,
            surface_id=self.surface_id,
            session_id=session.session_id,
            operator_id=operator.operator_id,
            command_id=None,
            details={"role": operator.role.value},
        )

        self._advance_initial_states(session, operator, features)
        return session

    def _advance_initial_states(
        self,
        session: BiometricSurfaceSession,
        operator: OperatorProfile,
        features: BiometricFeatures,
    ) -> None:
        if not self.validator.validate_hand_detected(features):
            self._deny_session(session, "No valid hand detected.")
            return

        session.state = BiometricSurfaceState.HAND_DETECTED
        self._touch(session)

        self.audit.log(
            event_type=AuditEventType.HAND_DETECTED,
            surface_id=self.surface_id,
            session_id=session.session_id,
            operator_id=operator.operator_id,
            command_id=None,
            details={"contact_duration_ms": features.contact_duration_ms},
        )

        if not self.validator.validate_liveness(features):
            self._deny_session(session, "Liveness validation failed.")
            return

        session.state = BiometricSurfaceState.LIVENESS_VERIFIED
        self._touch(session)

        self.audit.log(
            event_type=AuditEventType.LIVENESS_VERIFIED,
            surface_id=self.surface_id,
            session_id=session.session_id,
            operator_id=operator.operator_id,
            command_id=None,
            details={"confidence": features.confidence},
        )

        if not self.validator.validate_identity(operator, features):
            self._deny_session(session, "Identity validation failed.")
            return

        session.state = BiometricSurfaceState.IDENTITY_VERIFIED
        self._touch(session)

        self.audit.log(
            event_type=AuditEventType.IDENTITY_VERIFIED,
            surface_id=self.surface_id,
            session_id=session.session_id,
            operator_id=operator.operator_id,
            command_id=None,
            details={"credential_id": operator.credential_id},
        )

        if not self._surface_allows_role(operator.role):
            self._deny_session(session, f"Role {operator.role.value} not allowed on {self.surface_id.value}.")
            return

        session.state = BiometricSurfaceState.ROLE_VERIFIED
        self._touch(session)

        self.audit.log(
            event_type=AuditEventType.ROLE_VERIFIED,
            surface_id=self.surface_id,
            session_id=session.session_id,
            operator_id=operator.operator_id,
            command_id=None,
            details={"role": operator.role.value},
        )

    def request_authority(
        self,
        intent: BiometricCommandIntent,
        features: BiometricFeatures,
        dual_authorization_present: bool = False,
    ) -> BiometricAuthorizationResult:
        session = self._require_session()

        if session.revoked:
            return self._result(
                BiometricDecision.DENY,
                intent,
                session,
                "Surface authority has been revoked.",
                BiometricSurfaceState.AUTHORITY_REVOKED,
                hard_control_enabled=False,
            )

        if not session.operator:
            return self._result(
                BiometricDecision.DENY,
                intent,
                session,
                "No operator is attached to this surface session.",
                BiometricSurfaceState.AUTHORITY_DENIED,
                hard_control_enabled=False,
            )

        session.state = BiometricSurfaceState.AUTHORITY_REQUESTED
        self._touch(session)

        self.audit.log(
            event_type=AuditEventType.AUTHORITY_REQUESTED,
            surface_id=self.surface_id,
            session_id=session.session_id,
            operator_id=session.operator.operator_id,
            command_id=intent.command_id,
            details={"intent_type": intent.intent_type.value},
        )

        bad_signal_reason = self._detect_bad_signal(features)
        if bad_signal_reason:
            self.revoke(bad_signal_reason)
            self.audit.log(
                event_type=AuditEventType.BAD_BIOMETRIC_SIGNAL,
                surface_id=self.surface_id,
                session_id=session.session_id,
                operator_id=session.operator.operator_id,
                command_id=intent.command_id,
                details={"reason": bad_signal_reason},
            )
            return self._result(
                BiometricDecision.REVOKE,
                intent,
                session,
                bad_signal_reason,
                BiometricSurfaceState.AUTHORITY_REVOKED,
                hard_control_enabled=False,
            )

        if not self.validator.validate_challenge_response(features):
            return self._deny_intent(intent, session, "Challenge-response failed.")

        if intent.intent_type not in ROLE_COMMAND_PERMISSIONS.get(session.operator.role, set()):
            return self._deny_intent(
                intent,
                session,
                f"Role {session.operator.role.value} cannot request {intent.intent_type.value}.",
            )

        if intent.intent_type in DUAL_AUTHORIZATION_REQUIRED and not dual_authorization_present:
            session.state = BiometricSurfaceState.DUAL_AUTHORIZATION
            session.dual_authorization_required = True
            session.hard_control_enabled = False
            self._touch(session)

            self.audit.log(
                event_type=AuditEventType.DUAL_AUTHORIZATION_REQUIRED,
                surface_id=self.surface_id,
                session_id=session.session_id,
                operator_id=session.operator.operator_id,
                command_id=intent.command_id,
                details={"intent_type": intent.intent_type.value},
            )

            return BiometricAuthorizationResult(
                decision=BiometricDecision.REQUIRE_DUAL_AUTHORIZATION,
                surface_id=self.surface_id,
                command_id=intent.command_id,
                operator_id=session.operator.operator_id,
                reason="Dual authorization required.",
                state=session.state,
                hard_control_enabled=False,
            )

        if intent.intent_type in CAPTAIN_PRIORITY_COMMANDS and session.operator.role != OperatorRole.CAPTAIN:
            return BiometricAuthorizationResult(
                decision=BiometricDecision.ESCALATE_TO_CAPTAIN,
                surface_id=self.surface_id,
                command_id=intent.command_id,
                operator_id=session.operator.operator_id,
                reason="Captain priority required.",
                state=BiometricSurfaceState.CAPTAIN_PRIORITY,
                hard_control_enabled=False,
            )

        if intent.intent_type == CommandIntentType.SAFE_STATE_CONFIRMATION:
            session.state = BiometricSurfaceState.SAFE_STATE_REQUEST
            session.authority_active = True
            session.hard_control_enabled = False
            self._touch(session)

            self.audit.log(
                event_type=AuditEventType.SAFE_STATE_REQUESTED,
                surface_id=self.surface_id,
                session_id=session.session_id,
                operator_id=session.operator.operator_id,
                command_id=intent.command_id,
                details={"intent_type": intent.intent_type.value},
            )

            return BiometricAuthorizationResult(
                decision=BiometricDecision.APPROVE,
                surface_id=self.surface_id,
                command_id=intent.command_id,
                operator_id=session.operator.operator_id,
                reason="Safe-state confirmation approved for simulation pipeline.",
                state=session.state,
                hard_control_enabled=False,
            )

        return self._grant_authority(intent, session)

    def _grant_authority(
        self,
        intent: BiometricCommandIntent,
        session: BiometricSurfaceSession,
    ) -> BiometricAuthorizationResult:
        session.state = BiometricSurfaceState.AUTHORITY_GRANTED
        session.authority_active = True
        self._touch(session)

        self.audit.log(
            event_type=AuditEventType.AUTHORITY_GRANTED,
            surface_id=self.surface_id,
            session_id=session.session_id,
            operator_id=session.operator.operator_id if session.operator else None,
            command_id=intent.command_id,
            details={"intent_type": intent.intent_type.value},
        )

        self.enable_hard_control()

        return BiometricAuthorizationResult(
            decision=BiometricDecision.APPROVE,
            surface_id=self.surface_id,
            command_id=intent.command_id,
            operator_id=session.operator.operator_id if session.operator else None,
            reason="Biometric authority approved for simulated command intent.",
            state=session.state,
            hard_control_enabled=session.hard_control_enabled,
        )

    def enable_captain_priority(self) -> None:
        session = self._require_session()

        if not session.operator or session.operator.role != OperatorRole.CAPTAIN:
            self._deny_session(session, "Captain priority requires captain role.")
            return

        session.state = BiometricSurfaceState.CAPTAIN_PRIORITY
        session.captain_priority_active = True
        session.authority_active = True
        self._touch(session)

        self.audit.log(
            event_type=AuditEventType.CAPTAIN_PRIORITY_GRANTED,
            surface_id=self.surface_id,
            session_id=session.session_id,
            operator_id=session.operator.operator_id,
            command_id=None,
            details={"state": session.state.value},
        )

    def enable_hard_control(self) -> None:
        session = self._require_session()
        session.state = BiometricSurfaceState.HARD_CONTROL_ENABLED
        session.hard_control_enabled = True
        self._touch(session)

        self.audit.log(
            event_type=AuditEventType.HARD_CONTROL_ENABLED,
            surface_id=self.surface_id,
            session_id=session.session_id,
            operator_id=session.operator.operator_id if session.operator else None,
            command_id=None,
            details={"simulation_only": True},
        )

    def disable_hard_control(self, reason: str) -> None:
        session = self._require_session()
        session.state = BiometricSurfaceState.HARD_CONTROL_DISABLED
        session.hard_control_enabled = False
        session.authority_active = False
        self._touch(session)

        self.audit.log(
            event_type=AuditEventType.HARD_CONTROL_DISABLED,
            surface_id=self.surface_id,
            session_id=session.session_id,
            operator_id=session.operator.operator_id if session.operator else None,
            command_id=None,
            details={"reason": reason},
        )

    def revoke(self, reason: str) -> None:
        session = self._require_session()
        session.state = BiometricSurfaceState.AUTHORITY_REVOKED
        session.hard_control_enabled = False
        session.authority_active = False
        session.revoked = True
        session.revoked_reason = reason
        self._touch(session)

        self.audit.log(
            event_type=AuditEventType.AUTHORITY_REVOKED,
            surface_id=self.surface_id,
            session_id=session.session_id,
            operator_id=session.operator.operator_id if session.operator else None,
            command_id=None,
            details={"reason": reason},
        )

    def _detect_bad_signal(self, features: BiometricFeatures) -> Optional[str]:
        if features.dead_hand_detected:
            return "Dead-hand contact detected."
        if features.forced_contact_detected:
            return "Forced biometric contact detected."
        if features.unconscious_contact_detected:
            return "Unconscious contact detected."
        if features.elbow_contact_detected:
            return "Elbow contact detected."
        if features.behavior_state == BehaviorMonitoringState.HOSTILE_FLAG:
            return "Hostile behavior flag detected."
        if features.behavior_state == BehaviorMonitoringState.COERCION_FLAG:
            return "Coercion behavior flag detected."
        return None

    def _deny_session(self, session: BiometricSurfaceSession, reason: str) -> None:
        session.state = BiometricSurfaceState.AUTHORITY_DENIED
        session.hard_control_enabled = False
        session.authority_active = False
        self._touch(session)

        self.audit.log(
            event_type=AuditEventType.AUTHORITY_DENIED,
            surface_id=self.surface_id,
            session_id=session.session_id,
            operator_id=session.operator.operator_id if session.operator else None,
            command_id=None,
            details={"reason": reason},
        )

    def _deny_intent(
        self,
        intent: BiometricCommandIntent,
        session: BiometricSurfaceSession,
        reason: str,
    ) -> BiometricAuthorizationResult:
        session.state = BiometricSurfaceState.AUTHORITY_DENIED
        session.hard_control_enabled = False
        session.authority_active = False
        self._touch(session)

        self.audit.log(
            event_type=AuditEventType.AUTHORITY_DENIED,
            surface_id=self.surface_id,
            session_id=session.session_id,
            operator_id=session.operator.operator_id if session.operator else None,
            command_id=intent.command_id,
            details={"reason": reason},
        )

        return BiometricAuthorizationResult(
            decision=BiometricDecision.DENY,
            surface_id=self.surface_id,
            command_id=intent.command_id,
            operator_id=session.operator.operator_id if session.operator else None,
            reason=reason,
            state=session.state,
            hard_control_enabled=False,
        )

    def _result(
        self,
        decision: BiometricDecision,
        intent: BiometricCommandIntent,
        session: BiometricSurfaceSession,
        reason: str,
        state: BiometricSurfaceState,
        hard_control_enabled: bool,
    ) -> BiometricAuthorizationResult:
        session.state = state
        session.hard_control_enabled = hard_control_enabled
        self._touch(session)

        return BiometricAuthorizationResult(
            decision=decision,
            surface_id=self.surface_id,
            command_id=intent.command_id if intent else None,
            operator_id=session.operator.operator_id if session.operator else None,
            reason=reason,
            state=state,
            hard_control_enabled=hard_control_enabled,
        )

    def _surface_allows_role(self, role: OperatorRole) -> bool:
        return role in SURFACE_ALLOWED_ROLES.get(self.surface_id, set())

    def _require_session(self) -> BiometricSurfaceSession:
        if not self._session:
            raise RuntimeError(f"No biometric session active for {self.surface_id.value}.")
        return self._session

    def _touch(self, session: BiometricSurfaceSession) -> None:
        # Simple timestamp upd
        pass

    def current_session(self) -> Optional[BiometricSurfaceSession]:
        return self._session
