"""
Shakespeare OS — Biometric Command Authority Rules tests
"""

import unittest
from uuid import uuid4
from modules.biometric_command.schemas import (
    BiometricSurfaceId,
    BiometricSurfaceState,
    OperatorRole,
    BiometricFeatures,
    OperatorProfile,
    ChallengeResponseState,
    SeatState,
    BehaviorMonitoringState,
    CommandIntentType,
    BiometricCommandIntent,
    BiometricDecision,
)
from modules.biometric_command.service import BiometricCommandSystem


class TestAuthorityRules(unittest.TestCase):
    def setUp(self) -> None:
        self.system = BiometricCommandSystem()
        self.captain = OperatorProfile(
            operator_id="cap_01",
            display_name="Captain Picard",
            role=OperatorRole.CAPTAIN,
            credential_id="CRED_PICARD",
        )
        self.fo = OperatorProfile(
            operator_id="fo_01",
            display_name="Riker First Officer",
            role=OperatorRole.FIRST_OFFICER,
            credential_id="CRED_RIKER",
        )
        self.good_features = BiometricFeatures(
            handprint_match=True,
            palm_pressure_valid=True,
            pulse_detected=True,
            grip_behavior_valid=True,
            contact_duration_ms=1000,
            seat_state=SeatState.OCCUPIED,
            operator_presence=True,
            behavior_state=BehaviorMonitoringState.NORMAL,
            challenge_response_state=ChallengeResponseState.PASSED,
            confidence=0.96,
        )

    def test_first_officer_denied_captain_surface(self) -> None:
        # A first officer role is NOT allowed on captain central surface!
        session = self.system.start_surface_session(
            BiometricSurfaceId.CAPTAIN_CENTRAL,
            self.fo,
            self.good_features,
        )
        self.assertEqual(session.state, BiometricSurfaceState.AUTHORITY_DENIED)

    def test_unauthorized_command_denied(self) -> None:
        # Maintenance command requested by First Officer
        session = self.system.start_surface_session(
            BiometricSurfaceId.LEFT_COMMANDER,
            self.fo,
            self.good_features,
        )
        intent = BiometricCommandIntent(
            command_id=str(uuid4()),
            intent_type=CommandIntentType.ENGINE_POWER_STAGE_AUTHORIZATION, # Requires Captain or Commander!
            requested_by_operator_id=self.fo.operator_id,
            surface_id=BiometricSurfaceId.LEFT_COMMANDER,
        )
        result = self.system.request_authority(intent, self.good_features)
        self.assertEqual(result.decision, BiometricDecision.DENY)


if __name__ == "__main__":
    unittest.main()
