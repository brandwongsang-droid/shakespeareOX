/**
 * Shakespeare OS — Global API Contracts (Simulation-Only Conceptual Router)
 */

import {
  AircraftProfile,
  ModuleIdentity,
  EdgeControllerState,
  SpineMessage,
  TelemetryPacket,
  CommandIntent,
  AuthorityState,
  BiometricState,
  VoiceIntent,
  DigitalTwinObject,
  TwinPrediction,
  MismatchReport,
  HealthState,
  FaultEvent,
  SafeStateEvent,
  AuditEvent,
  MaintenanceEvent,
  SimulationScenario,
  GameEngineAdapterState
} from './globalDataModels';

export interface ApiTraceLog {
  timestamp: string;
  method: 'GET' | 'POST';
  path: string;
  statusCode: number;
  payloadSent?: string;
  responsePreview: string;
}

// In-Memory Database for Simulation State
class SimulatedSystemDatabase {
  public traceLogs: ApiTraceLog[] = [];
  public eventsIngestedCount = 42;
  
  public aircraftProfile: AircraftProfile = {
    tailNumber: "AF-C1701",
    aircraftType: "C-1701 Globemaster flight-hull digital twin",
    maxGrossWeightLbs: 585000,
    engineCount: 4,
    iasSpeedLimitKnots: 420,
    vneSpeedLimitKnots: 500,
    maxGForce: 3.5,
    minGForce: -1.0,
    rollRateLimitDegSec: 25,
    pitchRateLimitDegSec: 15
  };

  public modules: Record<string, ModuleIdentity> = {
    "biometric_command": {
      moduleId: "biometric_command",
      moduleName: "Biometric Command System Interface",
      version: "2.1.0-sim-twin",
      status: "active",
      dependencies: ["fbwCore", "mercutio"],
      lastPingTime: new Date()
    },
    "fbwCore": {
      moduleId: "fbwCore",
      moduleName: "Core Fly-by-Wire Flight Envelope Enforcer",
      version: "3.4.5-aerodynamic-control",
      status: "active",
      dependencies: ["npu_a", "mercutio"],
      lastPingTime: new Date()
    },
    "mercutio": {
      moduleId: "mercutio",
      moduleName: "Mercutio Zero-Trust Vault",
      version: "1.1.2",
      status: "active",
      dependencies: [],
      lastPingTime: new Date()
    }
  };

  public controllerState: EdgeControllerState = {
    controllerId: "npu-edge-cntlr-a",
    npuWorkloadIndex: 0.24,
    thermalStatus: "nominal",
    hardControlOverrideActive: false,
    activeAuthoritiesCount: 1,
    safeStateTriggered: false,
    failInhibited: false
  };

  public authorityState: AuthorityState = {
    activeAuthorityLevel: "primary_authority",
    designatedOperatorId: "cap_01",
    dualCommandLocked: false,
    captainPriorityActive: false,
    rulesCheckedCount: 128,
    verificationPassed: true,
    revocationActive: false,
    reason: "Nominal flight control auth granted"
  };

  public biometricSession: BiometricState = {
    surfaceId: "captain_central_biometric_surface",
    sessionId: "sess-kap-007",
    operatorPresence: true,
    handprintMatch: true,
    pulseDetected: true,
    confidence: 0.98,
    gripBehaviorValid: true,
    contactDurationMs: 1240,
    behaviorMonitoring: "normal",
    deadHandDetected: false,
    forcedContactDetected: false
  };

  public digitalTwinObject: DigitalTwinObject = {
    twinObjectId: "twin-c1701-aerofoil",
    associatedTailNumber: "AF-C1701",
    modelAccuracyIndex: 0.994,
    syncIntervalMs: 50,
    lastSimulatedTimestamp: new Date(),
    simulatedPhysicsState: {
      calculatedIasKnots: 242.4,
      predictedPitchAngleDeg: 1.8,
      predictedRollAngleDeg: -0.4,
      structuralFlutterIndex: 0.04
    }
  };

  public auditEvents: AuditEvent[] = [
    {
      auditId: "aud-001",
      eventType: "IDENTITY_AUTHENTICATED",
      actorId: "cap_01",
      actionCode: "AUTH_INIT",
      details: { role: "captain", level: "primary_level_clearance" },
      cryptoSignHash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      timestamp: new Date()
    }
  ];

  public spineMessages: SpineMessage[] = [];
  public activeFailuresList: FaultEvent[] = [];
  public rerouteRequestsCount = 1;

  public appendTrace(method: 'GET' | 'POST', path: string, statusCode: number, payload: any, response: any) {
    const log: ApiTraceLog = {
      timestamp: new Date().toLocaleTimeString(),
      method,
      path,
      statusCode,
      payloadSent: payload ? JSON.stringify(payload) : undefined,
      responsePreview: JSON.stringify(response)
    };
    this.traceLogs.unshift(log);
    // limit to latest 40 entries
    if (this.traceLogs.length > 40) {
      this.traceLogs.pop();
    }
  }
}

export const dbInstance = new SimulatedSystemDatabase();

/**
 * Theoretical Router Function
 * Dispatches and records in the trace table
 */
export async function conceptualApiRouter(
  path: string,
  method: 'GET' | 'POST',
  body?: any
): Promise<{ status: number; data: any }> {
  const cleanPath = path.trim().replace(/\/+/g, '/').toLowerCase();

  // Route 1: POST /events/ingest
  if (cleanPath === "/events/ingest" && method === "POST") {
    dbInstance.eventsIngestedCount++;
    const res = {
      success: true,
      message: "Simulation event ingested correctly into telemetry pipeline.",
      ingestedCount: dbInstance.eventsIngestedCount,
      timestamp: new Date().toISOString()
    };
    dbInstance.appendTrace("POST", path, 201, body, res);
    return { status: 201, data: res };
  }

  // Route 2: POST /spines/{spine_id}/message
  if (cleanPath.startsWith("/spines/") && cleanPath.endsWith("/message") && method === "POST") {
    const pathParts = cleanPath.split('/');
    const spineId = pathParts[2] || "unknown_spine";
    const sourceModule = body?.sourceModule || "unidentified_module";
    const targetModule = body?.targetModule || "general_broadcast";
    
    const spineMsg: SpineMessage = {
      messageId: `msg-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      spineId,
      sourceModule,
      targetModule,
      payloadType: body?.payloadType || "raw_payload",
      payload: body?.payload || {},
      cryptographicSignature: `sha256:crypt:${Math.random().toString(36).substring(2, 10)}`,
      timestamp: new Date()
    };
    
    dbInstance.spineMessages.unshift(spineMsg);
    dbInstance.appendTrace("POST", path, 202, body, spineMsg);
    return { status: 202, data: spineMsg };
  }

  // Route 3: GET /spines/{spine_id}/health
  if (cleanPath.startsWith("/spines/") && cleanPath.endsWith("/health") && method === "GET") {
    const pathParts = cleanPath.split('/');
    const spineId = pathParts[2] || "unknown_spine";
    const res = {
      spineId,
      status: "online",
      lineIntegrityPercent: 99.8,
      noiseLevelDb: -84.2,
      cryptographicCoherenceCheck: "MATCH_SUCCESS",
      simulatedHardwareFbwVitals: {
        pressureLinesActive: true,
        servoLoopsResponsive: true,
        voltageMillivolts: 28450
      }
    };
    dbInstance.appendTrace("GET", path, 200, null, res);
    return { status: 200, data: res };
  }

  // Route 4: POST /authority/request
  if (cleanPath === "/authority/request" && method === "POST") {
    const requestedBy = body?.operatorId || "cap_01";
    const role = body?.role || "captain";
    const intentType = body?.intentType || "engine_power_stage";

    // Advance mock authority state
    dbInstance.authorityState.designatedOperatorId = requestedBy;
    dbInstance.authorityState.activeAuthorityLevel = "primary_authority";
    dbInstance.authorityState.verificationPassed = true;
    dbInstance.authorityState.rulesCheckedCount += 3;
    
    const res = {
      approved: true,
      decision: "approve",
      authorityLevel: "primary_authority",
      reason: "Permitted operating clearing matches current role and aircraft safe envelope parameters.",
      currentState: dbInstance.authorityState,
      timestamp: new Date()
    };
    dbInstance.appendTrace("POST", path, 200, body, res);
    return { status: 200, data: res };
  }

  // Route 5: POST /authority/revoke
  if (cleanPath === "/authority/revoke" && method === "POST") {
    dbInstance.authorityState.activeAuthorityLevel = "no_authority";
    dbInstance.authorityState.designatedOperatorId = null;
    dbInstance.authorityState.revocationActive = true;
    dbInstance.authorityState.reason = body?.reason || "Operator manually disconnected biometric lock";
    dbInstance.controllerState.hardControlOverrideActive = false;

    const res = {
      revocationSuccess: true,
      currentAuthorityState: dbInstance.authorityState,
      triggerMessage: "Hard controls auto-released back to safety autonomic stabilization law.",
      timestamp: new Date().toISOString()
    };
    dbInstance.appendTrace("POST", path, 200, body, res);
    return { status: 200, data: res };
  }

  // Route 6: GET /authority/state
  if (cleanPath === "/authority/state" && method === "GET") {
    dbInstance.appendTrace("GET", path, 200, null, dbInstance.authorityState);
    return { status: 200, data: dbInstance.authorityState };
  }

  // Route 7: POST /biometric/session
  if (cleanPath === "/biometric/session" && method === "POST") {
    const action = body?.action || "init";
    if (action === "conclude" || action === "revoke") {
      dbInstance.biometricSession.sessionId = null;
      dbInstance.biometricSession.confidence = 0.0;
    } else {
      dbInstance.biometricSession.sessionId = `sess-${Math.floor(Math.random() * 100000)}`;
      dbInstance.biometricSession.confidence = body?.confidence || 0.95;
      dbInstance.biometricSession.deadHandDetected = !!body?.deadHandDetected;
      dbInstance.biometricSession.forcedContactDetected = !!body?.forcedContactDetected;
      dbInstance.biometricSession.behaviorMonitoring = body?.behaviorState || "normal";
    }

    const res = {
      sessionSuccess: true,
      sessionState: dbInstance.biometricSession,
      checkpointConfidencePercent: Math.round(dbInstance.biometricSession.confidence * 100),
      actionTaken: action,
      timestamp: new Date().toISOString()
    };
    dbInstance.appendTrace("POST", path, 200, body, res);
    return { status: 200, data: res };
  }

  // Route 8: POST /voice/intent
  if (cleanPath === "/voice/intent" && method === "POST") {
    const utterance = body?.utterance || "declare emergency route to travis afb";
    const res: VoiceIntent = {
      voiceSessionId: `voice-sess-${Math.floor(Math.random() * 1000)}`,
      speakerVerified: true,
      commandUtterance: utterance,
      parsedIntent: "EMERGENCY_REROUTE_CONFIRMATION",
      stressDetected: !!body?.simulateStress,
      confidenceScore: 0.94,
      authorizedRoles: ["captain", "commander", "military_high_authority"]
    };
    dbInstance.appendTrace("POST", path, 200, body, res);
    return { status: 200, data: res };
  }

  // Route 9: POST /mission/reroute-request
  if (cleanPath === "/mission/reroute-request" && method === "POST") {
    dbInstance.rerouteRequestsCount++;
    const proposedWaypoint = body?.destination || "KSUU_TRAVIS_AFB";
    const res = {
      rerouteRequestId: `req-reroute-${dbInstance.rerouteRequestsCount}`,
      waypointAccepted: true,
      aerodynamicEnvelopePreCheck: "PASS_NOMINAL",
      proposedWaypoint,
      calculatedTurbulenceIndex: 0.12,
      fuelReservesStatus: "SUFFICIENT_FLIGHT_PLAN_REMAINING",
      timestamp: new Date()
    };
    dbInstance.appendTrace("POST", path, 200, body, res);
    return { status: 200, data: res };
  }

  // Route 10: POST /military/high-authority-command
  if (cleanPath === "/military/high-authority-command" && method === "POST") {
    const authCode = body?.authCode || "MIL-99-CLEAR-ALPHA";
    const hasMilRight = authCode === "MIL-99-CLEAR-ALPHA";
    const res = {
      commandAccepted: hasMilRight,
      overridePrecedenceEngaged: hasMilRight,
      authVerdict: hasMilRight ? "CLEARANCE_GRANTED" : "INVALID_HIGH_AUTHORITY_KEY",
      overriddenOperatorRole: dbInstance.authorityState.designatedOperatorId,
      safeEnvelopeStrictInhibit: false, // Core FBW flight protection never inhibited for absolute safety
      timestamp: new Date()
    };
    if (hasMilRight) {
      dbInstance.authorityState.activeAuthorityLevel = "military_high_authority";
      dbInstance.authorityState.captainPriorityActive = true;
    }
    dbInstance.appendTrace("POST", path, hasMilRight ? 200 : 403, body, res);
    return { status: hasMilRight ? 200 : 403, data: res };
  }

  // Route 11: POST /digital-twin/telemetry
  if (cleanPath === "/digital-twin/telemetry" && method === "POST") {
    const speed = body?.iasKnots || 240.0;
    const pitch = body?.pitchAngleDeg || 1.5;
    const roll = body?.rollAngleDeg || 0.0;

    dbInstance.digitalTwinObject.lastSimulatedTimestamp = new Date();
    // compute theoretical simulated state based on input plus mild aerodynamic lag
    dbInstance.digitalTwinObject.simulatedPhysicsState = {
      calculatedIasKnots: Number((speed * 1.006).toFixed(2)),
      predictedPitchAngleDeg: Number((pitch + 0.1).toFixed(2)),
      predictedRollAngleDeg: Number((roll - 0.05).toFixed(2)),
      structuralFlutterIndex: speed > 420 ? 0.38 : 0.02
    };

    const res = {
      received: true,
      currentSynchronizedTwin: dbInstance.digitalTwinObject,
      simulationDelta: {
        speedError: Math.abs(speed - dbInstance.digitalTwinObject.simulatedPhysicsState.calculatedIasKnots),
        pitchError: Math.abs(pitch - dbInstance.digitalTwinObject.simulatedPhysicsState.predictedPitchAngleDeg)
      }
    };
    dbInstance.appendTrace("POST", path, 200, body, res);
    return { status: 200, data: res };
  }

  // Route 12: GET /digital-twin/state
  if (cleanPath === "/digital-twin/state" && method === "GET") {
    dbInstance.appendTrace("GET", path, 200, null, dbInstance.digitalTwinObject);
    return { status: 200, data: dbInstance.digitalTwinObject };
  }

  // Route 13: POST /digital-twin/simulate
  if (cleanPath === "/digital-twin/simulate" && method === "POST") {
    const projectionHorizon = body?.horizonSeconds || 10;
    const inputs = body?.inputs || {};
    
    // Create twin prediction
    const prediction: TwinPrediction = {
      predictionId: `pred-${Math.floor(Math.random() * 99999)}`,
      predictionHorizonSeconds: projectionHorizon,
      confidenceInterval: 0.965,
      projectedIas: inputs?.iasKnots ? Number(inputs.iasKnots) : 255.0,
      projectedGForce: inputs?.gForce ? Number(inputs.gForce) : 1.15,
      envelopeExceeded: (inputs?.iasKnots && inputs.iasKnots > 420) || false,
      structuralDivergenceExpected: (inputs?.iasKnots && inputs.iasKnots > 480) || false,
      recommendedAction: (inputs?.iasKnots && inputs.iasKnots > 420)
        ? "Engage auto throttle thrust reduction on central terminal spine."
        : "Maintain standard visual heading hold."
    };

    dbInstance.appendTrace("POST", path, 200, body, prediction);
    return { status: 200, data: prediction };
  }

  // Route 14: POST /stress-test/preflight
  if (cleanPath === "/stress-test/preflight" && method === "POST") {
    const scenario = body?.scenarioName || "extreme_overspeed_tail_flutter";
    
    const mismatchReport: MismatchReport = {
      reportId: `rpt-mismatch-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date(),
      structuralDeviationIndex: scenario.includes("flutter") ? 0.88 : 0.12,
      sensorDeviationIndex: 0.22,
      mismatchedFields: [
        {
          fieldName: "iasKnots",
          actualValue: 485.4,
          twinValue: 410.0,
          delta: 75.4,
          toleranceExceeded: true
        }
      ],
      criticalAlertRaised: true
    };
    dbInstance.appendTrace("POST", path, 200, body, mismatchReport);
    return { status: 200, data: mismatchReport };
  }

  // Route 15: GET /diagnostics/health
  if (cleanPath === "/diagnostics/health" && method === "GET") {
    const res = {
      globalDiagnosticsStatus: "healthy",
      npuThermocoupleCelsius: 41.2,
      fiberOpticRingA_Checksum: "0x89BCFF",
      fiberOpticRingB_Checksum: "0x89BCFF",
      mismatchScoreAverage: 0.04,
      componentsHealth: [
        { componentId: "npu-left", componentName: "Port NPU Node Edge", status: "healthy" },
        { componentId: "npu-right", componentName: "Starboard NPU Node Edge", status: "healthy" },
        { componentId: "biometric-optical", componentName: "Visual Biometric Deck", status: "healthy" }
      ]
    };
    dbInstance.appendTrace("GET", path, 200, null, res);
    return { status: 200, data: res };
  }

  // Route 16: GET /audit/events
  if (cleanPath === "/audit/events" && method === "GET") {
    dbInstance.appendTrace("GET", path, 200, null, dbInstance.auditEvents);
    return { status: 200, data: dbInstance.auditEvents };
  }

  // Route 17: POST /safe-state/request
  if (cleanPath === "/safe-state/request" && method === "POST") {
    dbInstance.controllerState.safeStateTriggered = true;
    dbInstance.controllerState.hardControlOverrideActive = false;
    dbInstance.authorityState.activeAuthorityLevel = "safe_state_authority";

    const safeEvt: SafeStateEvent = {
      eventId: `safe-${Math.floor(Math.random() * 99999)}`,
      triggeredByModule: body?.triggeredBy || "FBW_AUTOMATIC_OVERSPEED_RECOVERY",
      reason: body?.reason || "Physical flight limits breached safety thresh margin.",
      transitionSequenceCompleted: true,
      decelerationInitiated: true,
      aerodynamicSafeHoldActivated: true,
      timestamp: new Date()
    };
    
    // Log audit
    dbInstance.auditEvents.unshift({
      auditId: `aud-${Math.floor(Math.random() * 99999)}`,
      eventType: "SAFE_STATE_ENTERED",
      actorId: "AUTONOMOUS_LAW",
      actionCode: "SAFE_RECOVERY",
      details: { reason: safeEvt.reason },
      cryptoSignHash: "0000000000f077ab79038cb2e9cbfa12ea664f9bf560e909da418cb2ebc5b8b",
      timestamp: new Date()
    });

    dbInstance.appendTrace("POST", path, 201, body, safeEvt);
    return { status: 201, data: safeEvt };
  }

  // Route 18: GET /modules
  if (cleanPath === "/modules" && method === "GET") {
    const list = Object.values(dbInstance.modules);
    dbInstance.appendTrace("GET", path, 200, null, list);
    return { status: 200, data: list };
  }

  // Route 19: GET /modules/{module_id}
  if (cleanPath.startsWith("/modules/") && method === "GET") {
    const pathParts = cleanPath.split('/');
    const moduleId = pathParts[2] || "unknown_module";
    const mod = dbInstance.modules[moduleId];
    
    if (mod) {
      dbInstance.appendTrace("GET", path, 200, null, mod);
      return { status: 200, data: mod };
    } else {
      const errRes = { error: "Module not found", requestedId: moduleId };
      dbInstance.appendTrace("GET", path, 404, null, errRes);
      return { status: 404, data: errRes };
    }
  }

  // Catch-All
  const badRes = { error: "Contract Endpoint Not Found or Method Mismatch", path, method };
  dbInstance.appendTrace(method, path, 404, body, badRes);
  return { status: 404, data: badRes };
}
