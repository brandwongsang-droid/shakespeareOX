"""
Shakespeare OS — Biometric Command System Service
"""

from typing import Dict, List, Optional
from modules.biometric_command.schemas import (
    BiometricSurfaceId,
    BiometricSurfaceSession,
    BiometricCommandIntent,
    BiometricAuthorizationResult,
    BiometricFeatures,
    OperatorProfile,
    BiometricAuditEvent,
)
from modules.biometric_command.audit import BiometricAuditLogger
from modules.biometric_command.edge_controller import BiometricCommandSurface


class BiometricCommandSystem:
    def __init__(self) -> None:
        self.audit = BiometricAuditLogger()
        self.surfaces: Dict[BiometricSurfaceId, BiometricCommandSurface] = {
            BiometricSurfaceId.CAPTAIN_CENTRAL: BiometricCommandSurface(
                BiometricSurfaceId.CAPTAIN_CENTRAL,
                self.audit,
            ),
            BiometricSurfaceId.LEFT_COMMANDER: BiometricCommandSurface(
                BiometricSurfaceId.LEFT_COMMANDER,
                self.audit,
            ),
            BiometricSurfaceId.RIGHT_COMMANDER_FIRST_OFFICER: BiometricCommandSurface(
                BiometricSurfaceId.RIGHT_COMMANDER_FIRST_OFFICER,
                self.audit,
            ),
        }

    def start_surface_session(
        self,
        surface_id: BiometricSurfaceId,
        operator: OperatorProfile,
        features: BiometricFeatures,
    ) -> BiometricSurfaceSession:
        return self.surfaces[surface_id].start_session(operator, features)

    def request_authority(
        self,
        intent: BiometricCommandIntent,
        features: BiometricFeatures,
        dual_authorization_present: bool = False,
    ) -> BiometricAuthorizationResult:
        surface = self.surfaces[intent.surface_id]
        return surface.request_authority(
            intent=intent,
            features=features,
            dual_authorization_present=dual_authorization_present,
        )

    def revoke_surface(self, surface_id: BiometricSurfaceId, reason: str) -> None:
        self.surfaces[surface_id].revoke(reason)

    def disable_hard_control(self, surface_id: BiometricSurfaceId, reason: str) -> None:
        self.surfaces[surface_id].disable_hard_control(reason)

    def enable_captain_priority(self) -> None:
        self.surfaces[BiometricSurfaceId.CAPTAIN_CENTRAL].enable_captain_priority()

    def get_surface_state(self, surface_id: BiometricSurfaceId) -> Optional[BiometricSurfaceSession]:
        return self.surfaces[surface_id].current_session()

    def list_surface_states(self) -> Dict[str, Optional[BiometricSurfaceSession]]:
        return {
            surface_id.value: surface.current_session()
            for surface_id, surface in self.surfaces.items()
        }

    def audit_events(self) -> List[BiometricAuditEvent]:
        return self.audit.list_events()
