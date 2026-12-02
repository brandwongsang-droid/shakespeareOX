# Shakespeare OS — Biometric Command System

This module implements a simulation-only biometric authority layer for Shakespeare OS.
It is designed to coordinate command authorization across multiple interactive cockpit biometric surfaces, integrating game engine visualizers, behavior logs, and edge safety controllers.

## Core Features
1. **Multi-surface Session Management**: Independent sessions mapped to CAPTAIN, LEFT COMMANDER, and RIGHT COMMANDER biometric surfaces.
2. **Deterministic Liveness Verification**: Ensures hand presence, skin pressure signature validation, grip characteristics, and liveness checking.
3. **Role-Based Command Filtering**: Enforces command level constraints mapped strictly to certified flight roles.
4. **Behavior Monitoring Integration**: Captures dead-hand, coercion, stress, and unconscious indicators to trigger safety self-revocation.
5. **Simulation & Game Engine Adapters**: Out-of-the-box telemetry, overlay, and scene controllers for Unity, Unreal Pipeline, and Godot.
