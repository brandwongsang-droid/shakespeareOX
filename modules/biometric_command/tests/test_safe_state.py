"""
Shakespeare OS — Biometric Command Safe State tests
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


class TestSafeState(unittest.TestCase):
    def setUp(self) -> None:
        self.system = BiometricCommandSystem()
        self.commander = OperatorProfile(
            operator_id="cmd_22",
            display_name="Commander Riker",
            role=OperatorRole.COMMANDER,
            credential_id="CRED_RIKER_COMMANDER",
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

    def test_safe_state_confirmation_approved_correctly(self) -> None:
        session = self.system.start_surface_session(
            BiometricSurfaceId.LEFT_COMMANDER,
            self.commander,
            self.good_features,
        )
        intent = BiometricCommandIntent(
            command_id=str(uuid4()),
            intent_type=CommandIntentType.SAFE_STATE_CONFIRMATION,
            requested_by_operator_id=self.commander.operator_id,
            surface_id=BiometricSurfaceId.LEFT_COMMANDER,
        )
        result = self.system.request_authority(intent, self.good_features)
        
        # Verify result is APPROVE, state is SAFE_STATE_REQUEST, and hard_control_enabled is False
        self.assertEqual(result.decision, BiometricDecision.APPROVE)
        self.assertEqual(result.state, BiometricSurfaceState.SAFE_STATE_REQUEST)
        self.assertFalse(result.hard_control_enabled)


if __name__ == "__main__":
    unittest.main()
