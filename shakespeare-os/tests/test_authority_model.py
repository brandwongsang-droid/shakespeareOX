"""
Shakespeare OS — Authority Model Tests
"""

import unittest
from shakespeare_os.app.authority.authority_model import (
    AuthorityManager,
    OperatorIdentity,
    Role,
    BiometricSignal,
    VoiceSignal,
    CommandIntent,
    CommandIntentType,
    MissionContext,
    AircraftMode,
    AirspaceMode,
    DigitalTwinSafetyState,
    RiskLevel,
    EdgeHealthState,
    CommandDecision,
    AuthorityState,
)

class TestAuthorityModel(unittest.TestCase):
    def setUp(self):
        self.manager = AuthorityManager()
        self.captain = OperatorIdentity(
            operator_id="cap_01",
            display_name="Captain Ahab",
            role=Role.CAPTAIN,
            credential_id="CRED-001",
            active=True,
        )
        self.fo = OperatorIdentity(
            operator_id="fo_01",
            display_name="Mr. Starbuck",
            role=Role.FIRST_OFFICER,
            credential_id="CRED-002",
            active=True,
        )
        self.nominal_bio = BiometricSignal(
            hand_detected=True,
            liveness_verified=True,
            pulse_detected=True,
            pressure_pattern_valid=True,
            confidence=0.98,
        )
        self.nominal_voice = VoiceSignal(
            speaker_verified=True,
            challenge_response_passed=True,
            stress_flag=False,
            confidence=0.92,
        )
        self.nominal_twin = DigitalTwinSafetyState(
            safe=True,
            risk_level=RiskLevel.LOW,
            mismatch_score=0.1,
            reason="nominal safety",
        )
        self.nominal_health = EdgeHealthState(healthy=True)
        self.nominal_mission = MissionContext(
            mission_id="MS-01",
            aircraft_mode=AircraftMode.CRUISE,
            airspace_mode=AirspaceMode.COMMERCIAL,
        )

    def test_session_creation_nominal(self):
        session = self.manager.create_session(
            self.captain, self.nominal_bio, self.nominal_voice
        )
        self.assertEqual(session.state, AuthorityState.CAPTAIN_PRIORITY)
        self.assertTrue(session.biometric_verified)
        self.assertTrue(session.voice_verified)
        self.assertFalse(session.revoked)

    def test_session_creation_auth_failed(self):
        inactive_copilot = OperatorIdentity(
            operator_id="fo_01",
            display_name="Inactive Copilot",
            role=Role.FIRST_OFFICER,
            credential_id="CRED-002",
            active=False,
        )
        session = self.manager.create_session(inactive_copilot)
        self.assertEqual(session.state, AuthorityState.AUTHORITY_REVOKED)
        self.assertTrue(session.revoked)

    def test_captain_can_approve_route_change(self):
        session = self.manager.create_session(
            self.captain, self.nominal_bio, self.nominal_voice
        )
        command = CommandIntent(
            command_id="cmd_01",
            intent_type=CommandIntentType.ROUTE_CHANGE,
            requested_by="cap_01",
            payload={"waypoint": "WAYPOINT_DELTA_3"},
        )
        decision = self.manager.evaluate_command(
            session.session_id,
            command,
            self.nominal_mission,
            self.nominal_twin,
            self.nominal_health,
        )
        self.assertEqual(decision.decision, CommandDecision.APPROVE)

    def test_bad_actor_coercion_triggers_revocation(self):
        session = self.manager.create_session(
            self.captain, self.nominal_bio, self.nominal_voice
        )
        command = CommandIntent(
            command_id="cmd_02",
            intent_type=CommandIntentType.ROUTE_CHANGE,
            requested_by="cap_01",
            payload={"waypoint": "WAYPOINT_RESTRICTED_ZONE"},
        )
        coerced_bio = BiometricSignal(
            hand_detected=True,
            liveness_verified=True,
            pulse_detected=True,
            pressure_pattern_valid=True,
            forced_contact_detected=True,
            confidence=0.99,
        )
        decision = self.manager.evaluate_command(
            session.session_id,
            command,
            self.nominal_mission,
            self.nominal_twin,
            self.nominal_health,
            biometric=coerced_bio,
        )
        self.assertEqual(decision.decision, CommandDecision.ESCALATE)
        self.assertEqual(session.state, AuthorityState.AUTHORITY_REVOKED)
        self.assertTrue(session.revoked)

    def test_digital_twin_unstable_limits_high_risk(self):
        session = self.manager.create_session(
            self.captain, self.nominal_bio, self.nominal_voice
        )
        command = CommandIntent(
            command_id="cmd_03",
            intent_type=CommandIntentType.ROUTE_CHANGE,
            requested_by="cap_01",
            payload={"waypoint": "WAYPOINT_SEVERE_THERMAL"},
        )
        unstable_twin = DigitalTwinSafetyState(
            safe=False,
            risk_level=RiskLevel.MEDIUM,
            mismatch_score=0.6,
            reason="severe non-linear aerodynamics mismatch encountered",
        )
        decision = self.manager.evaluate_command(
            session.session_id,
            command,
            self.nominal_mission,
            unstable_twin,
            self.nominal_health,
        )
        self.assertEqual(decision.decision, CommandDecision.MODIFY)
        self.assertTrue(decision.modified_payload.get("restricted_by_digital_twin"))

    def test_dual_command_escalation(self):
        session = self.manager.create_session(
            self.fo, self.nominal_bio, self.nominal_voice
        )
        command = CommandIntent(
            command_id="cmd_04",
            intent_type=CommandIntentType.ENGINE_POWER_STAGE,
            requested_by="fo_01",
            payload={"thrust_rating": 1.15},
        )
        decision = self.manager.evaluate_command(
            session.session_id,
            command,
            self.nominal_mission,
            self.nominal_twin,
            self.nominal_health,
        )
        self.assertEqual(decision.decision, CommandDecision.ESCALATE)
        self.assertEqual(decision.escalation_target, Role.CAPTAIN)
        self.assertEqual(session.state, AuthorityState.DUAL_COMMAND_REQUIRED)


if __name__ == "__main__":
    unittest.main()
