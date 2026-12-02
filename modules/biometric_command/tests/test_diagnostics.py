"""
Shakespeare OS — Biometric Command Diagnostics tests
"""

import unittest
from modules.biometric_command.diagnostics import BiometricDiagnosticsManager


class TestBiometricDiagnostics(unittest.TestCase):
    def setUp(self) -> None:
        self.diagnostics = BiometricDiagnosticsManager()

    def test_nominal_self_test(self) -> None:
        report = self.diagnostics.run_self_test()
        self.assertTrue(report["healthy"])
        self.assertEqual(len(report["failed_sensors"]), 0)
        self.assertEqual(report["signal_integrity_index"], 1.0)

    def test_sensor_fault_failure_detection(self) -> None:
        self.diagnostics.simulate_sensor_failure("captain_central_optical")
        report = self.diagnostics.run_self_test()
        self.assertFalse(report["healthy"])
        self.assertIn("captain_central_optical", report["failed_sensors"])
        self.assertEqual(report["signal_integrity_index"], 0.45)

    def test_sensor_restoration(self) -> None:
        self.diagnostics.simulate_sensor_failure("captain_central_pressure")
        self.diagnostics.restore_sensor("captain_central_pressure")
        report = self.diagnostics.run_self_test()
        self.assertTrue(report["healthy"])


if __name__ == "__main__":
    unittest.main()
