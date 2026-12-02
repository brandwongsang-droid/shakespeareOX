/**
 * Shakespeare OS — Biometric Command System TS Test Suite
 */

import {
  BiometricCommandSystem,
  BiometricSurfaceId,
  BiometricSurfaceState,
  OperatorRole,
  CommandIntentType,
  BiometricDecision,
  SeatState,
  ChallengeResponseState,
  BehaviorMonitoringState,
  OperatorProfile,
  BiometricFeatures,
  BiometricCommandIntent
} from './biometricCommandSystem';

export interface TestCaseResult {
  name: string;
  passed: boolean;
  logs: string[];
}

export function runBiometricCommandTests(): TestCaseResult[] {
  const results: TestCaseResult[] = [];

  // --- Test 1: State Transitions (Nominal Captain Session Start) ---
  (() => {
    const logs: string[] = [];
    let passed = true;
    try {
      logs.push("Initializing BiometricCommandSystem...");
      const system = new BiometricCommandSystem();
      
      const captain: OperatorProfile = {
        operatorId: "cap_01",
        displayName: "Captain Kirk",
        role: OperatorRole.CAPTAIN,
        credentialId: "CRED-KIRK-77",
        active: true
      };

      const features: BiometricFeatures = {
        handprintMatch: true,
        palmPressureValid: true,
        pulseDetected: true,
        gripBehaviorValid: true,
        contactDurationMs: 1200,
        seatState: SeatState.OCCUPIED,
        operatorPresence: true,
        behaviorState: BehaviorMonitoringState.NORMAL,
        challengeResponseState: ChallengeResponseState.PASSED,
        confidence: 0.95
      };

      logs.push("Starting Captain Picard authority session on CAPTAIN_CENTRAL surface...");
      const session = system.startSurfaceSession(
        BiometricSurfaceId.CAPTAIN_CENTRAL,
        captain,
        features
      );

      logs.push(`Verifying session state has progressed to ROLE_VERIFIED. Found: ${session.state}`);
      if (session.state !== BiometricSurfaceState.ROLE_VERIFIED) {
        throw new Error(`Expected ROLE_VERIFIED but got ${session.state}`);
      }

      logs.push("Nominal session state transition verified successfully!");
    } catch (err: any) {
      passed = false;
      logs.push(`❌ Assert Failure: ${err.message}`);
    }
    results.push({ name: "test_captain_central_nominal_transitions", passed, logs });
  })();

  // --- Test 2: Role Access Barriers (First Officer Denied on Captain Surface) ---
  (() => {
    const logs: string[] = [];
    let passed = true;
    try {
      logs.push("Initializing BiometricCommandSystem...");
      const system = new BiometricCommandSystem();

      const fo: OperatorProfile = {
        operatorId: "fo_01",
        displayName: "Sulu First Officer",
        role: OperatorRole.FIRST_OFFICER,
        credentialId: "CRED-SULU-21",
        active: true
      };

      const features: BiometricFeatures = {
        handprintMatch: true,
        palmPressureValid: true,
        pulseDetected: true,
        gripBehaviorValid: true,
        contactDurationMs: 900,
        seatState: SeatState.OCCUPIED,
        operatorPresence: true,
        behaviorState: BehaviorMonitoringState.NORMAL,
        challengeResponseState: ChallengeResponseState.PASSED,
        confidence: 0.92
      };

      logs.push("Attempting to connect First Officer on Captain Central biometric surface...");
      const session = system.startSurfaceSession(
        BiometricSurfaceId.CAPTAIN_CENTRAL,
        fo,
        features
      );

      logs.push(`Verifying session state drops into AUTHORITY_DENIED. Found: ${session.state}`);
      if (session.state !== BiometricSurfaceState.AUTHORITY_DENIED) {
        throw new Error(`Expected AUTHORITY_DENIED but got ${session.state}`);
      }

      logs.push("Boundary barrier role clearance verified perfectly.");
    } catch (err: any) {
      passed = false;
      logs.push(`❌ Assert Failure: ${err.message}`);
    }
    results.push({ name: "test_first_officer_denied_captain_surface", passed, logs });
  })();

  // --- Test 3: Unauthorized Command Clearance Denied ---
  (() => {
    const logs: string[] = [];
    let passed = true;
    try {
      logs.push("Initializing BiometricCommandSystem...");
      const system = new BiometricCommandSystem();

      const fo: OperatorProfile = {
        operatorId: "fo_01",
        displayName: "Sulu First Officer",
        role: OperatorRole.FIRST_OFFICER,
        credentialId: "CRED-SULU-21",
        active: true
      };

      const features: BiometricFeatures = {
        handprintMatch: true,
        palmPressureValid: true,
        pulseDetected: true,
        gripBehaviorValid: true,
        contactDurationMs: 900,
        seatState: SeatState.OCCUPIED,
        operatorPresence: true,
        behaviorState: BehaviorMonitoringState.NORMAL,
        challengeResponseState: ChallengeResponseState.PASSED,
        confidence: 0.92
      };

      logs.push("Starting Zulu First Officer session on Left Commander station...");
      const session = system.startSurfaceSession(
        BiometricSurfaceId.LEFT_COMMANDER,
        fo,
        features
      );

      const intent: BiometricCommandIntent = {
        commandId: "cmd_unauth_01",
        intentType: CommandIntentType.ENGINE_POWER_STAGE_AUTHORIZATION, // Captain/Commander only!
        requestedByOperatorId: fo.operatorId,
        surfaceId: BiometricSurfaceId.LEFT_COMMANDER,
        createdAt: new Date()
      };

      logs.push("Evaluating prohibited Engine Power authorization intent... Check fallback rules.");
      const result = system.requestAuthority(intent, features);

      logs.push(`Verifying result decision is DENY. Found: ${result.decision}`);
      if (result.decision !== BiometricDecision.DENY) {
        throw new Error(`Expected DENY decision but got ${result.decision}`);
      }

      logs.push("Unauthorized operation blocks as intent types are non-permitted.");
    } catch (err: any) {
      passed = false;
      logs.push(`❌ Assert Failure: ${err.message}`);
    }
    results.push({ name: "test_unauthorized_command_denied", passed, logs });
  })();

  // --- Test 4: Live Coercion / Dead-Hand Safety Revocation ---
  (() => {
    const logs: string[] = [];
    let passed = true;
    try {
      logs.push("Initializing BiometricCommandSystem...");
      const system = new BiometricCommandSystem();

      const commander: OperatorProfile = {
        operatorId: "cmd_01",
        displayName: "Spock Science Commander",
        role: OperatorRole.COMMANDER,
        credentialId: "CRED-SPOCK-55",
        active: true
      };

      const features: BiometricFeatures = {
        handprintMatch: true,
        palmPressureValid: true,
        pulseDetected: true,
        gripBehaviorValid: true,
        contactDurationMs: 1500,
        seatState: SeatState.OCCUPIED,
        operatorPresence: true,
        behaviorState: BehaviorMonitoringState.NORMAL,
        challengeResponseState: ChallengeResponseState.PASSED,
        confidence: 0.97
      };

      logs.push("Establishing nominal session...");
      const session = system.startSurfaceSession(
        BiometricSurfaceId.LEFT_COMMANDER,
        commander,
        features
      );

      const hostileFeatures: BiometricFeatures = {
        ...features,
        deadHandDetected: true, // Emergency dead-hand flag!
        confidence: 0.90
      };

      const intent: BiometricCommandIntent = {
        commandId: "cmd_emerg_88",
        intentType: CommandIntentType.FLIGHT_SURFACE_TEST_AUTHORIZATION,
        requestedByOperatorId: commander.operatorId,
        surfaceId: BiometricSurfaceId.LEFT_COMMANDER,
        createdAt: new Date()
      };

      logs.push("Evaluating authority request while dead_hand_detected is raised...");
      const result = system.requestAuthority(intent, hostileFeatures);

      logs.push(`Verifying decision is REVOKE. Found: ${result.decision}`);
      if (result.decision !== BiometricDecision.REVOKE) {
        throw new Error(`Expected REVOKE decision but got ${result.decision}`);
      }

      logs.push(`Checking session state transitions to AUTHORITY_REVOKED. Found: ${session.state}`);
      if (session.state !== BiometricSurfaceState.AUTHORITY_REVOKED) {
        throw new Error(`Expected state AUTHORITY_REVOKED but got ${session.state}`);
      }

      logs.push(`Checking session revoked flag remains true. Found: ${session.revoked}`);
      if (!session.revoked) {
        throw new Error("Expected session.revoked to be true");
      }

      logs.push("Coercion / anomalous contact safety locking verified perfectly.");
    } catch (err: any) {
      passed = false;
      logs.push(`❌ Assert Failure: ${err.message}`);
    }
    results.push({ name: "test_dead_hand_trigger_revocation", passed, logs });
  })();

  // --- Test 5: Safe State Confirmation Approved (Hard Controls Off-line) ---
  (() => {
    const logs: string[] = [];
    let passed = true;
    try {
      logs.push("Initializing BiometricCommandSystem...");
      const system = new BiometricCommandSystem();

      const commander: OperatorProfile = {
        operatorId: "cmd_01",
        displayName: "Spock Science Commander",
        role: OperatorRole.COMMANDER,
        credentialId: "CRED-SPOCK-55",
        active: true
      };

      const features: BiometricFeatures = {
        handprintMatch: true,
        palmPressureValid: true,
        pulseDetected: true,
        gripBehaviorValid: true,
        contactDurationMs: 1500,
        seatState: SeatState.OCCUPIED,
        operatorPresence: true,
        behaviorState: BehaviorMonitoringState.NORMAL,
        challengeResponseState: ChallengeResponseState.PASSED,
        confidence: 0.97
      };

      logs.push("Establishing session on Left Commander panel...");
      const session = system.startSurfaceSession(
        BiometricSurfaceId.LEFT_COMMANDER,
        commander,
        features
      );

      const intent: BiometricCommandIntent = {
        commandId: "cmd_safe_99",
        intentType: CommandIntentType.SAFE_STATE_CONFIRMATION,
        requestedByOperatorId: commander.operatorId,
        surfaceId: BiometricSurfaceId.LEFT_COMMANDER,
        createdAt: new Date()
      };

      logs.push("Requesting SAFE_STATE_CONFIRMATION from system engine...");
      const result = system.requestAuthority(intent, features);

      logs.push(`Verifying decision is APPROVE. Found: ${result.decision}`);
      if (result.decision !== BiometricDecision.APPROVE) {
        throw new Error(`Expected APPROVE decision but got ${result.decision}`);
      }

      logs.push(`Verifying state moves to SAFE_STATE_REQUEST. Found: ${result.state}`);
      if (result.state !== BiometricSurfaceState.SAFE_STATE_REQUEST) {
        throw new Error(`Expected state SAFE_STATE_REQUEST but got ${result.state}`);
      }

      logs.push(`Verifying hardControlEnabled stays false. Found: ${result.hardControlEnabled}`);
      if (result.hardControlEnabled) {
        throw new Error("Expected hardControlEnabled to be false for safety state!");
      }

      logs.push("Emergency safe path validation complete!");
    } catch (err: any) {
      passed = false;
      logs.push(`❌ Assert Failure: ${err.message}`);
    }
    results.push({ name: "test_safe_state_confirmation_approved", passed, logs });
  })();

  return results;
}
