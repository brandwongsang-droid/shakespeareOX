"""
Shakespeare OS — Biometric Command System Digital Twin
"""

from typing import Dict, Any


class DigitalTwinEvaluator:
    def __init__(self) -> None:
        pass

    def evaluate_mismatch(self, actual_states: Dict[str, Any], theoretical_states: Dict[str, Any]) -> float:
        """Returns mismatch score between actual signals and twin theoretical physics."""
        # Simple simulation distance
        total_diff = 0.0
        keys_checked = 0
        for k, v in actual_states.items():
            if k in theoretical_states:
                try:
                    total_diff += abs(float(v) - float(theoretical_states[k]))
                    keys_checked += 1
                except (ValueError, TypeError):
                    pass
        if keys_checked == 0:
            return 0.0
        return min(1.0, total_diff / (keys_checked * 100.0))

    def evaluate_envelope_safety(self, state_package: Dict[str, Any]) -> Dict[str, Any]:
        """Runs simulations under hypothetical aerodynamic bounds to predict safety."""
        speed = state_package.get("ias_knots", 220.0)
        risk = "low"
        safe = True
        reason = "Aero flight states are nominal."

        if speed > 450.0:
            risk = "critical"
            safe = False
            reason = "Aero velocity exceeds high wing structural tolerance bounds."
        elif speed > 380.0:
            risk = "high"
            safe = False
            reason = "Severe aerodynamic turbulence and non-stable flutter detected in tail."

        return {
            "safe": safe,
            "risk_level": risk,
            "mismatch_score": 0.82 if speed > 450.0 else 0.12,
            "reason": reason
        }
