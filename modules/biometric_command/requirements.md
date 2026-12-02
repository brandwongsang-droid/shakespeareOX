# Functional and Technical Requirements

## 1. Biometric Authentication Mechanics
1.1 Contact must reside on the sensor surface for a minimum of 750 milliseconds (`MIN_CONTACT_DURATION_MS`).
1.2 Average confidence metric must equal or exceed 85% (`MIN_CONFIDENCE`).
1.3 Detection of forced, dead-hand, elbow, or unconscious patterns triggers prompt safety revocation.

## 2. Dynamic Command Authorization
2.1 Certain actions, including Dual Command and Takeoff Confirmation, require two distinct authorities (`DUAL_AUTHORIZATION_REQUIRED`).
2.2 Captain-specific deck commands necessitate exclusive validation via Captain Central surface.

## 3. Simulator Integration
3.1 Provide native bindings to ingest standard flight-twin state packages.
3.2 Formulate Unity, Unreal Engine, and Godot adapter configurations.
