/**
 * Shakespeare OS — Global Shared Data Models (Simulation-Only)
 */

export interface AircraftProfile {
  tailNumber: string;
  aircraftType: string;
  maxGrossWeightLbs: number;
  engineCount: number;
  iasSpeedLimitKnots: number;
  vneSpeedLimitKnots: number;
  maxGForce: number;
  minGForce: number;
  rollRateLimitDegSec: number;
  pitchRateLimitDegSec: number;
}

export interface ModuleIdentity {
  moduleId: string;
  moduleName: string;
  version: string;
  status: "active" | "degraded" | "inactive" | "initializing";
  dependencies: string[];
  lastPingTime: Date;
}

export interface EdgeControllerState {
  controllerId: string;
  npuWorkloadIndex: number; // 0.0 to 1.0
  thermalStatus: "nominal" | "warning" | "critical" | "shutdown";
  hardControlOverrideActive: boolean;
  activeAuthoritiesCount: number;
  safeStateTriggered: boolean;
  failInhibited: boolean;
}

export interface SpineMessage {
  messageId: string;
  spineId: string;
  sourceModule: string;
  targetModule: string;
  payloadType: string;
  payload: Record<string, any>;
  cryptographicSignature: string;
  timestamp: Date;
}

export interface TelemetryPacket {
  packetId: string;
  tailNumber: string;
  timestamp: Date;
  iasKnots: number;
  altitudeFt: number;
  rollAngleDeg: number;
  pitchAngleDeg: number;
  headingDeg: number;
  gForce: number;
  aoaDeg: number; // Angle of attack
  thrustPercent: number;
  elevatorDeflectionDeg: number;
  aileronDeflectionDeg: number;
  rudderDeflectionDeg: number;
}

export interface CommandIntent {
  commandId: string;
  intentType: string;
  requestedByOperatorId: string;
  payload: Record<string, any>;
  riskLevel: "low" | "medium" | "high" | "critical";
  requiresDualAuthorization: boolean;
  timestamp: Date;
}

export interface AuthorityState {
  activeAuthorityLevel: "no_authority" | "assist_authority" | "primary_authority" | "captain_priority" | "safe_state_authority";
  designatedOperatorId: string | null;
  dualCommandLocked: boolean;
  captainPriorityActive: boolean;
  rulesCheckedCount: number;
  verificationPassed: boolean;
  revocationActive: boolean;
  reason: string | null;
}

export interface BiometricState {
  surfaceId: string;
  sessionId: string | null;
  operatorPresence: boolean;
  handprintMatch: boolean;
  pulseDetected: boolean;
  confidence: number;
  gripBehaviorValid: boolean;
  contactDurationMs: number;
  behaviorMonitoring: "normal" | "stress" | "coercion" | "unconscious" | "hostile";
  deadHandDetected: boolean;
  forcedContactDetected: boolean;
}

export interface VoiceIntent {
  voiceSessionId: string;
  speakerVerified: boolean;
  commandUtterance: string;
  parsedIntent: string;
  stressDetected: boolean;
  confidenceScore: number;
  authorizedRoles: string[];
}

export interface DigitalTwinObject {
  twinObjectId: string;
  associatedTailNumber: string;
  modelAccuracyIndex: number;
  syncIntervalMs: number;
  lastSimulatedTimestamp: Date;
  simulatedPhysicsState: {
    calculatedIasKnots: number;
    predictedPitchAngleDeg: number;
    predictedRollAngleDeg: number;
    structuralFlutterIndex: number; // 0.0 to 1.0
  };
}

export interface TwinPrediction {
  predictionId: string;
  predictionHorizonSeconds: number;
  confidenceInterval: number; // 0.0 to 1.0
  projectedIas: number;
  projectedGForce: number;
  envelopeExceeded: boolean;
  structuralDivergenceExpected: boolean;
  recommendedAction: string;
}

export interface MismatchReport {
  reportId: string;
  timestamp: Date;
  structuralDeviationIndex: number; // 0.0 to 1.0
  sensorDeviationIndex: number;
  mismatchedFields: {
    fieldName: string;
    actualValue: number | string;
    twinValue: number | string;
    delta: number;
    toleranceExceeded: boolean;
  }[];
  criticalAlertRaised: boolean;
}

export interface HealthState {
  componentId: string;
  componentName: string;
  overallStatus: "healthy" | "degraded" | "failed";
  mismatchScore: number;
  temperaturesCelsius: number;
  voltageNominal: boolean;
  errorCount: number;
}

export interface FaultEvent {
  faultId: string;
  componentId: string;
  errorCode: string;
  severity: "low" | "medium" | "high" | "critical";
  description: string;
  inhibited: boolean;
  timestamp: Date;
}

export interface SafeStateEvent {
  eventId: string;
  triggeredByModule: string;
  reason: string;
  transitionSequenceCompleted: boolean;
  decelerationInitiated: boolean;
  aerodynamicSafeHoldActivated: boolean;
  timestamp: Date;
}

export interface AuditEvent {
  auditId: string;
  eventType: string;
  actorId: string | null;
  actionCode: string;
  details: Record<string, any>;
  cryptoSignHash: string;
  timestamp: Date;
}

export interface MaintenanceEvent {
  recordId: string;
  componentId: string;
  performedBy: string;
  notes: string;
  passedDiagnostics: boolean;
  nextScheduledCheck: Date;
  timestamp: Date;
}

export interface SimulationScenario {
  scenarioId: string;
  scenarioName: string;
  description: string;
  durationSeconds: number;
  extremeStatesProfile: {
    targetIas: number;
    targetGForce: number;
    simulateSensorFaults: boolean;
    simulateSevereTurbulence: boolean;
  };
}

export interface GameEngineAdapterState {
  engineName: "Unity" | "Unreal" | "Godot" | "Standalone";
  currentScene: string;
  registeredComponentsCount: number;
  activeCamera: string;
  healthColorMap: Record<string, string>; // Hex color map
  mismatchOverlayActive: boolean;
  auditOverlayActive: boolean;
  lastConnectedTime: Date;
}
