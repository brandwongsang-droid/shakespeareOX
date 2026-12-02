"""
Shakespeare OS — Biometric Command State Transitions tests
"""

import unittest
from modules.biometric_command.schemas import (
    BiometricSurfaceId,
    BiometricSurfaceState,
    OperatorRole,
    BiometricFeatures,
    OperatorProfile,
    ChallengeResponseState,
    SeatState,
    BehaviorMonitoringState,
)
from modules.biometric_command.service import BiometricCommandSystem


class TestStateTransitions(unittest.TestCase):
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

    def test_nominal_captain_transition(self) -> None:
        session = self.system.start_surface_session(
            BiometricSurfaceId.CAPTAIN_CENTRAL,
            self.captain,
            self.good_features,
        )
        # Should transition down to ROLE_VERIFIED after initial validation checks
        self.assertEqual(session.state, BiometricSurfaceState.ROLE_VERIFIED)

    def test_invalid_hand_detection_prevents_transitions(self) -> None:
        no_hand_features = BiometricFeatures(
            handprint_match=True,
            palm_pressure_valid=True,
            pulse_detected=True,
            grip_behavior_valid=True,
            contact_duration_ms=1000,
            seat_state=SeatState.OCCUPIED,
            # No operator hand profile present
            operator_presence=False,
            behavior_state=BehaviorMonitoringState.NORMAL,
            challenge_response_state=ChallengeResponseState.PASSED,
            confidence=0.96,
        )
        session = self.system.start_surface_session(
            BiometricSurfaceId.CAPTAIN_CENTRAL,
            self.captain,
            no_hand_features,
        )
        self.assertEqual(session.state, BiometricSurfaceState.AUTHORITY_DENIED)


if __name__ == "__main__":
    unittest.main()
