"""
Shakespeare OS — Biometric Command System audit logger
"""

from typing import Any, Dict, List, Optional
from modules.biometric_command.schemas import (
    BiometricAuditEvent,
    AuditEventType,
    BiometricSurfaceId,
)


class BiometricAuditLogger:
    def __init__(self) -> None:
        self._events: List[BiometricAuditEvent] = []

    def log(
        self,
        event_type: AuditEventType,
        surface_id: BiometricSurfaceId,
        session_id: Optional[str],
        operator_id: Optional[str],
        command_id: Optional[str],
        details: Dict[str, Any],
    ) -> BiometricAuditEvent:
        event = BiometricAuditEvent(
            event_type=event_type,
            surface_id=surface_id,
            session_id=session_id,
            operator_id=operator_id,
            command_id=command_id,
            details=details,
        )
        self._events.append(event)
        return event

    def list_events(self) -> List[BiometricAuditEvent]:
        return list(self._events)
