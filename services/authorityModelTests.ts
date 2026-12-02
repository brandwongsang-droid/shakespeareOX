import { 
  AuthorityManager, 
  OperatorIdentity, 
  Role, 
  BiometricSignal, 
  VoiceSignal, 
  CommandIntent, 
  CommandIntentType, 
  MissionContext, 
  AircraftMode, 
  AirspaceMode, 
  DigitalTwinSafetyState, 
  RiskLevel, 
  EdgeHealthState, 
  CommandDecision, 
  AuthorityState 
} from './authorityModel';

export interface TestCaseResult {
  name: string;
  passed: boolean;
  logs: string[];
}

export function runAuthorityModelTests(): TestCaseResult[] {
  const results: TestCaseResult[] = [];

  // --- Test 1 ---
  (() => {
    const logs: string[] = [];
    let passed = true;
    try {
      logs.push("Initializing AuthorityManager...");
      const manager = new AuthorityManager();
      const captain: OperatorIdentity = {
        operator_id: "cap_01",
        display_name: "Captain Ahab",
        role: Role.CAPTAIN,
        credential_id: "CRED-001",
        active: true
      };
      const bio: BiometricSignal = {
        hand_detected: true,
        liveness_verified: true,
        pulse_detected: true,
        pressure_pattern_valid: true,
        confidence: 0.98
      };
      const voice: VoiceSignal = {
        speaker_verified: true,
        challenge_response_passed: true,
        confidence: 0.92
      };

      logs.push("Creating session for Captain Ahab...");
      const session = manager.create_session(captain, bio, voice);
      
      logs.push(`Verifying session state is CAPTAIN_PRIORITY. Found: ${session.state}`);
      if (session.state !== AuthorityState.CAPTAIN_PRIORITY) throw new Error("Incorrect session state");
      
      logs.push(`Verifying biometric is verified. Found: ${session.biometric_verified}`);
      if (!session.biometric_verified) throw new Error("Biometrics failed verification");
      
      logs.push(`Verifying session is not revoked. Found: ${session.revoked}`);
      if (session.revoked) throw new Error("Session is prematurely revoked");
      
    } catch (err: any) {
      passed = false;
      logs.push(`❌ Assert Failure: ${err.message}`);
    }
    results.push({ name: "test_session_creation_nominal", passed, logs });
  })();

  // --- Test 2 ---
  (() => {
    const logs: string[] = [];
    let passed = true;
    try {
      logs.push("Initializing AuthorityManager...");
      const manager = new AuthorityManager();
      const inactiveCopilot: OperatorIdentity = {
        operator_id: "fo_01",
        display_name: "Inactive Copilot",
        role: Role.FIRST_OFFICER,
        credential_id: "CRED-002",
        active: false
      };

      logs.push("Attempting to create session for inactive operator...");
      const session = manager.create_session(inactiveCopilot);
      
      logs.push(`Verifying session state is AUTHORITY_REVOKED. Found: ${session.state}`);
      if (session.state !== AuthorityState.AUTHORITY_REVOKED) throw new Error("State is not authority_revoked");
      
      logs.push(`Verifying session revocation. Found: ${session.revoked}`);
      if (!session.revoked) throw new Error("Session was not revoked");
      
    } catch (err: any) {
      passed = false;
      logs.push(`❌ Assert Failure: ${err.message}`);
    }
    results.push({ name: "test_session_creation_auth_failed", passed, logs });
  })();

  // --- Test 3 ---
  (() => {
    const logs: string[] = [];
    let passed = true;
    try {
      logs.push("Initializing components...");
      const manager = new AuthorityManager();
      const captain: OperatorIdentity = {
        operator_id: "cap_01",
        display_name: "Captain Ahab",
        role: Role.CAPTAIN,
        credential_id: "CRED-001",
        active: true
      };
      const bio: BiometricSignal = {
        hand_detected: true,
        liveness_verified: true,
        pulse_detected: true,
        pressure_pattern_valid: true,
        confidence: 0.98
      };
      const voice: VoiceSignal = {
        speaker_verified: true,
        challenge_response_passed: true,
        confidence: 0.92
      };
      const mission: MissionContext = {
        mission_id: "MS-01",
        aircraft_mode: AircraftMode.CRUISE,
        airspace_mode: AirspaceMode.COMMERCIAL
      };
      const twin: DigitalTwinSafetyState = {
        safe: true,
        risk_level: RiskLevel.LOW,
        mismatch_score: 0.1,
        reason: "nominal safety"
      };
      const health: EdgeHealthState = { healthy: true };

      const session = manager.create_session(captain, bio, voice);
      const command: CommandIntent = {
        command_id: "cmd_01",
        intent_type: CommandIntentType.ROUTE_CHANGE,
        requested_by: "cap_01",
        payload: { waypoint: "WAYPOINT_DELTA_3" }
      };

      logs.push("Evaluating route change command for authorized Captain...");
      const decision = manager.evaluate_command(session.session_id, command, mission, twin, health);
      
      logs.push(`Verifying command decision is APPROVE. Found: ${decision.decision}`);
      if (decision.decision !== CommandDecision.APPROVE) throw new Error("Decision is not approved");
      
    } catch (err: any) {
      passed = false;
      logs.push(`❌ Assert Failure: ${err.message}`);
    }
    results.push({ name: "test_captain_can_approve_route_change", passed, logs });
  })();

  // --- Test 4 ---
  (() => {
    const logs: string[] = [];
    let passed = true;
    try {
      logs.push("Setting up hijack simulation threat...");
      const manager = new AuthorityManager();
      const captain: OperatorIdentity = {
        operator_id: "cap_01",
        display_name: "Captain Ahab",
        role: Role.CAPTAIN,
        credential_id: "CRED-001",
        active: true
      };
      const bio: BiometricSignal = {
        hand_detected: true,
        liveness_verified: true,
        pulse_detected: true,
        pressure_pattern_valid: true,
        confidence: 0.98
      };
      const voice: VoiceSignal = {
        speaker_verified: true,
        challenge_response_passed: true,
        confidence: 0.92
      };
      const mission: MissionContext = {
        mission_id: "MS-01",
        aircraft_mode: AircraftMode.CRUISE,
        airspace_mode: AirspaceMode.COMMERCIAL
      };
      const twin: DigitalTwinSafetyState = {
        safe: true,
        risk_level: RiskLevel.LOW,
        mismatch_score: 0.1,
        reason: "nominal safety"
      };
      const health: EdgeHealthState = { healthy: true };

      const session = manager.create_session(captain, bio, voice);
      
      const coercedBio: BiometricSignal = {
        hand_detected: true,
        liveness_verified: true,
        pulse_detected: true,
        pressure_pattern_valid: true,
        forced_contact_detected: true,
        confidence: 0.99
      };

      const command: CommandIntent = {
        command_id: "cmd_02",
        intent_type: CommandIntentType.ROUTE_CHANGE,
        requested_by: "cap_01",
        payload: { waypoint: "WAYPOINT_RESTRICTED_ZONE" }
      };

      logs.push("Evaluating command while coerced biometric feed is reported...");
      const decision = manager.evaluate_command(session.session_id, command, mission, twin, health, coercedBio);
      
      logs.push(`Verifying decision is ESCALATE. Found: ${decision.decision}`);
      if (decision.decision !== CommandDecision.ESCALATE) throw new Error("Decision is not ESCALATE");
      
      logs.push(`Verifying captain state has transitioned to authority_revoked. Found: ${session.state}`);
      if (session.state !== AuthorityState.AUTHORITY_REVOKED) throw new Error("Authority was not revoked");
      
      logs.push(`Verifying revoked flag is true. Found: ${session.revoked}`);
      if (!session.revoked) throw new Error("Revoked flag is false");

    } catch (err: any) {
      passed = false;
      logs.push(`❌ Assert Failure: ${err.message}`);
    }
    results.push({ name: "test_bad_actor_coercion_triggers_revocation", passed, logs });
  })();

  // --- Test 5 ---
  (() => {
    const logs: string[] = [];
    let passed = true;
    try {
      logs.push("Setting up stability and envelope risk profile...");
      const manager = new AuthorityManager();
      const captain: OperatorIdentity = {
        operator_id: "cap_01",
        display_name: "Captain Ahab",
        role: Role.CAPTAIN,
        credential_id: "CRED-001",
        active: true
      };
      const bio: BiometricSignal = {
        hand_detected: true,
        liveness_verified: true,
        pulse_detected: true,
        pressure_pattern_valid: true,
        confidence: 0.98
      };
      const voice: VoiceSignal = {
        speaker_verified: true,
        challenge_response_passed: true,
        confidence: 0.92
      };
      const mission: MissionContext = {
        mission_id: "MS-01",
        aircraft_mode: AircraftMode.CRUISE,
        airspace_mode: AirspaceMode.COMMERCIAL
      };
      const unstableTwin: DigitalTwinSafetyState = {
        safe: false,
        risk_level: RiskLevel.MEDIUM,
        mismatch_score: 0.6,
        reason: "severe non-linear aerodynamics mismatch encountered"
      };
      const health: EdgeHealthState = { healthy: true };

      const session = manager.create_session(captain, bio, voice);
      const command: CommandIntent = {
        command_id: "cmd_03",
        intent_type: CommandIntentType.ROUTE_CHANGE,
        requested_by: "cap_01",
        payload: { waypoint: "WAYPOINT_SEVERE_THERMAL" }
      };

      logs.push("Evaluating command under medium risk envelope constraints...");
      const decision = manager.evaluate_command(session.session_id, command, mission, unstableTwin, health);
      
      logs.push(`Verifying decision is MODIFY. Found: ${decision.decision}`);
      if (decision.decision !== CommandDecision.MODIFY) throw new Error("Decision is not MODIFY");
      
      logs.push(`Checking payload flag 'restricted_by_digital_twin' is set to true.`);
      if (!decision.modified_payload?.restricted_by_digital_twin) throw new Error("Modified payload is missing digital twin override restriction flags");

    } catch (err: any) {
      passed = false;
      logs.push(`❌ Assert Failure: ${err.message}`);
    }
    results.push({ name: "test_digital_twin_unstable_limits_high_risk", passed, logs });
  })();

  // --- Test 6 ---
  (() => {
    const logs: string[] = [];
    let passed = true;
    try {
      logs.push("Setting up Co-pilot Starbuck's flight session...");
      const manager = new AuthorityManager();
      const fo: OperatorIdentity = {
        operator_id: "fo_01",
        display_name: "Mr. Starbuck",
        role: Role.FIRST_OFFICER,
        credential_id: "CRED-002",
        active: true
      };
      const bio: BiometricSignal = {
        hand_detected: true,
        liveness_verified: true,
        pulse_detected: true,
        pressure_pattern_valid: true,
        confidence: 0.98
      };
      const voice: VoiceSignal = {
        speaker_verified: true,
        challenge_response_passed: true,
        confidence: 0.92
      };
      const mission: MissionContext = {
        mission_id: "MS-01",
        aircraft_mode: AircraftMode.CRUISE,
        airspace_mode: AirspaceMode.COMMERCIAL
      };
      const twin: DigitalTwinSafetyState = {
        safe: true,
        risk_level: RiskLevel.LOW,
        mismatch_score: 0.1,
        reason: "nominal safety"
      };
      const health: EdgeHealthState = { healthy: true };

      const session = manager.create_session(fo, bio, voice);
      
      const command: CommandIntent = {
        command_id: "cmd_04",
        intent_type: CommandIntentType.ENGINE_POWER_STAGE,
        requested_by: "fo_01",
        payload: { thrust_rating: 1.15 }
      };

      logs.push("Evaluating high risk dual-command command for Mr. Starbuck...");
      const decision = manager.evaluate_command(session.session_id, command, mission, twin, health);
      
      logs.push(`Verifying decision is ESCALATE. Found: ${decision.decision}`);
      if (decision.decision !== CommandDecision.ESCALATE) throw new Error("Decision is not ESCALATE");
      
      logs.push(`Verifying escalation targets Role.CAPTAIN. Found: ${decision.escalation_target}`);
      if (decision.escalation_target !== Role.CAPTAIN) throw new Error("Incorrect escalation target");
      
      logs.push(`Verifying state of first officer updated to DUAL_COMMAND_REQUIRED. Found: ${session.state}`);
      if (session.state !== AuthorityState.DUAL_COMMAND_REQUIRED) throw new Error("Dual command flag not updated in session");

    } catch (err: any) {
      passed = false;
      logs.push(`❌ Assert Failure: ${err.message}`);
    }
    results.push({ name: "test_dual_command_escalation", passed, logs });
  })();

  return results;
}
