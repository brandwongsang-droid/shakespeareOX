"""
Shakespeare OS — Biometric Command System authority rules
"""

from typing import Dict, Set
from modules.biometric_command.schemas import (
    BiometricSurfaceId,
    OperatorRole,
    CommandIntentType,
    BiometricFeatures,
    OperatorProfile,
    BehaviorMonitoringState,
    ChallengeResponseState,
    SeatState,
)

SURFACE_ALLOWED_ROLES: Dict[BiometricSurfaceId, Set[OperatorRole]] = {
    BiometricSurfaceId.CAPTAIN_CENTRAL: {
        OperatorRole.CAPTAIN,
        OperatorRole.MILITARY_HIGH_AUTHORITY,
        OperatorRole.AUTONOMOUS_SAFE_STATE_AUTHORITY,
    },
    BiometricSurfaceId.LEFT_COMMANDER: {
        OperatorRole.CAPTAIN,
        OperatorRole.COMMANDER,
        OperatorRole.FIRST_OFFICER,
    },
    BiometricSurfaceId.RIGHT_COMMANDER_FIRST_OFFICER: {
        OperatorRole.CAPTAIN,
        OperatorRole.COMMANDER,
        OperatorRole.FIRST_OFFICER,
    },
}


ROLE_COMMAND_PERMISSIONS: Dict[OperatorRole, Set[CommandIntentType]] = {
    OperatorRole.NO_AUTHORITY: set(),
    OperatorRole.OBSERVER: set(),
    OperatorRole.REGULATOR: set(),

    OperatorRole.MAINTENANCE_OPERATOR: {
        CommandIntentType.STABILIZER_TEST_AUTHORIZATION,
        CommandIntentType.FLIGHT_SURFACE_TEST_AUTHORIZATION,
    },

    OperatorRole.GROUND_OPERATOR: {
        CommandIntentType.MISSION_STATE_CONFIRMATION,
    },

    OperatorRole.FIRST_OFFICER: {
        CommandIntentType.STABILIZER_TEST_AUTHORIZATION,
        CommandIntentType.FLIGHT_SURFACE_TEST_AUTHORIZATION,
        CommandIntentType.MISSION_STATE_CONFIRMATION,
        CommandIntentType.LANDING_WORKFLOW_CONFIRMATION,
    },

    OperatorRole.COMMANDER: {
        CommandIntentType.ENGINE_POWER_STAGE_AUTHORIZATION,
        CommandIntentType.STABILIZER_TEST_AUTHORIZATION,
        CommandIntentType.FLIGHT_SURFACE_TEST_AUTHORIZATION,
        CommandIntentType.MISSION_STATE_CONFIRMATION,
        CommandIntentType.TAKEOFF_READY_CONFIRMATION,
        CommandIntentType.LANDING_WORKFLOW_CONFIRMATION,
        CommandIntentType.SAFE_STATE_CONFIRMATION,
        CommandIntentType.AUTHORITY_TRANSFER,
    },

    OperatorRole.CAPTAIN: {
        CommandIntentType.ENGINE_POWER_STAGE_AUTHORIZATION,
        CommandIntentType.STABILIZER_TEST_AUTHORIZATION,
        CommandIntentType.FLIGHT_SURFACE_TEST_AUTHORIZATION,
        CommandIntentType.MISSION_STATE_CONFIRMATION,
        CommandIntentType.TAKEOFF_READY_CONFIRMATION,
        CommandIntentType.LANDING_WORKFLOW_CONFIRMATION,
        CommandIntentType.SAFE_STATE_CONFIRMATION,
        CommandIntentType.AUTHORITY_TRANSFER,
    },

    OperatorRole.MISSION_OFFICER: {
        CommandIntentType.MISSION_STATE_CONFIRMATION,
    },

    OperatorRole.MILITARY_HIGH_AUTHORITY: {
        CommandIntentType.MISSION_STATE_CONFIRMATION,
        CommandIntentType.SAFE_STATE_CONFIRMATION,
        CommandIntentType.AUTHORITY_TRANSFER,
    },

    OperatorRole.AUTONOMOUS_SAFE_STATE_AUTHORITY: {
        CommandIntentType.SAFE_STATE_CONFIRMATION,
        CommandIntentType.AUTHORITY_TRANSFER,
    },
}


DUAL_AUTHORIZATION_REQUIRED: Set[CommandIntentType] = {
    CommandIntentType.ENGINE_POWER_STAGE_AUTHORIZATION,
    CommandIntentType.TAKEOFF_READY_CONFIRMATION,
    CommandIntentType.AUTHORITY_TRANSFER,
}


CAPTAIN_PRIORITY_COMMANDS: Set[CommandIntentType] = {
    CommandIntentType.TAKEOFF_READY_CONFIRMATION,
    CommandIntentType.SAFE_STATE_CONFIRMATION,
    CommandIntentType.AUTHORITY_TRANSFER,
}


MIN_CONTACT_DURATION_MS = 750
MIN_CONFIDENCE = 0.85


class BiometricFeatureValidator:
    def validate_hand_detected(self, features: BiometricFeatures) -> bool:
        return features.operator_presence and not features.elbow_contact_detected

    def validate_liveness(self, features: BiometricFeatures) -> bool:
        if features.dead_hand_detected:
            return False
        if features.forced_contact_detected:
            return False
        if features.unconscious_contact_detected:
            return False
        if features.behavior_state in {
            BehaviorMonitoringState.COERCION_FLAG,
            BehaviorMonitoringState.UNCONSCIOUS_FLAG,
            BehaviorMonitoringState.HOSTILE_FLAG,
        }:
            return False

        return (
            features.pulse_detected
            and features.palm_pressure_valid
            and features.grip_behavior_valid
            and features.contact_duration_ms >= MIN_CONTACT_DURATION_MS
            and features.seat_state in {SeatState.OCCUPIED, SeatState.STRAPPED_IN}
            and features.confidence >= MIN_CONFIDENCE
        )

    def validate_identity(self, operator: OperatorProfile, features: BiometricFeatures) -> bool:
        return (
            operator.active
            and bool(operator.operator_id)
            and bool(operator.credential_id)
            and features.handprint_match
        )

    def validate_challenge_response(self, features: BiometricFeatures) -> bool:
        return features.challenge_response_state in {
            ChallengeResponseState.NOT_REQUIRED,
            ChallengeResponseState.PASSED,
        }
