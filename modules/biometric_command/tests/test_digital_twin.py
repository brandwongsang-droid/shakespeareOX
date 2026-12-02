"""
Shakespeare OS — Biometric Command Digital Twin tests
"""

import unittest
from modules.biometric_command.digital_twin import DigitalTwinEvaluator


class TestDigitalTwin(unittest.TestCase):
    def setUp(self) -> None:
        self.evaluator = DigitalTwinEvaluator()

    def test_mismatch_score_nominal_perfect_match(self) -> None:
        actual = {"thrust": 45.0, "pitch": 2.5}
        theoretical = {"thrust": 45.0, "pitch": 2.5}
        score = self.evaluator.evaluate_mismatch(actual, theoretical)
        self.assertEqual(score, 0.0)

    def test_mismatch_score_on_deviation(self) -> None:
        actual = {"thrust": 80.0}
        theoretical = {"thrust": 20.0}  # Large mismatch of 60
        score = self.evaluator.evaluate_mismatch(actual, theoretical)
        self.assertEqual(score, 0.6)  # 60.0 / 100.0 = 0.6

    def test_high_speed_envelope_lockout_prediction(self) -> None:
        over_speed_package = {"ias_knots": 490.0}
        safety_status = self.evaluator.evaluate_envelope_safety(over_speed_package)
        self.assertFalse(safety_status["safe"])
        self.assertEqual(safety_status["risk_level"], "critical")


if __name__ == "__main__":
    unittest.main()
