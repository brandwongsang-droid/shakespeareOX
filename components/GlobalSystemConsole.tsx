import React, { useState } from 'react';
import { 
  Terminal, 
  Database, 
  Send, 
  Layers, 
  Cpu, 
  Zap, 
  Radio, 
  ShieldAlert, 
  Activity, 
  CheckCircle, 
  AlertTriangle, 
  CornerDownRight, 
  RefreshCw, 
  Play, 
  Search, 
  BookOpen, 
  FileText 
} from 'lucide-react';
import { dbInstance, conceptualApiRouter, ApiTraceLog } from '../services/globalApiContracts';

type ConsoleTab = 'SCHEMAS' | 'API_PLAYGROUND' | 'TRACE_LOGS';

interface SchemaDefinition {
  name: string;
  description: string;
  fields: { name: string; type: string; desc: string }[];
  liveExample: string;
}

export const GlobalSystemConsole: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ConsoleTab>('API_PLAYGROUND');
  const [schemaSearch, setSchemaSearch] = useState('');
  const [apiSearch, setApiSearch] = useState('');
  const [, forceUpdate] = useState(0);

  // Playground state
  const [selectedEndpoint, setSelectedEndpoint] = useState<string>('POST /events/ingest');
  const [paramInput, setParamInput] = useState<string>(''); // For route parameters or customized JSON body
  const [execStatus, setExecStatus] = useState<number | null>(null);
  const [execResponse, setExecResponse] = useState<any>(null);
  const [isExecuting, setIsExecuting] = useState(false);

  // 1. Definition list for the requested GLOBAL DATA MODELS
  const schemas: SchemaDefinition[] = [
    {
      name: 'AircraftProfile',
      description: 'Physical parameters, structural limits, and operational flight envelope benchmarks for a specific airframe.',
      fields: [
        { name: 'tailNumber', type: 'string', desc: 'Unique airframe identifier' },
        { name: 'aircraftType', type: 'string', desc: 'Aircraft make, model, or functional hybrid configuration' },
        { name: 'maxGrossWeightLbs', type: 'number', desc: 'Maximum takeoff weight limit in pounds' },
        { name: 'engineCount', type: 'number', desc: 'Number of active propulsion sub-engines' },
        { name: 'iasSpeedLimitKnots', type: 'number', desc: 'Indicated Airspeed structural threshold' },
        { name: 'vneSpeedLimitKnots', type: 'number', desc: 'Velocity Never Exceed absolute aerodynamic speed limit' },
        { name: 'maxGForce', type: 'number', desc: 'Maximum structural acceleration load offset' },
        { name: 'minGForce', type: 'number', desc: 'Minimum negative structural G limit' },
        { name: 'rollRateLimitDegSec', type: 'number', desc: 'Limit on angular velocity about the longitudinal axle' },
        { name: 'pitchRateLimitDegSec', type: 'number', desc: 'Limit on angular velocity about the lateral axle' }
      ],
      liveExample: JSON.stringify(dbInstance.aircraftProfile, null, 2)
    },
    {
      name: 'ModuleIdentity',
      description: 'The secure software identifier, version alignment, and peer dependencies for each node on the distributed bus.',
      fields: [
        { name: 'moduleId', type: 'string', desc: 'Cryptographically stable identifier' },
        { name: 'moduleName', type: 'string', desc: 'Human-readable module description' },
        { name: 'version', type: 'string', desc: 'Semantic version tag matched with ledger manifest' },
        { name: 'status', type: '"active" | "degraded" | "inactive" | "initializing"', desc: 'Functional runtime health' },
        { name: 'dependencies', type: 'string[]', desc: 'Upstream module dependencies checked at load' },
        { name: 'lastPingTime', type: 'Date', desc: 'Last time system heartbeats were processed' }
      ],
      liveExample: JSON.stringify(dbInstance.modules.biometric_command, null, 2)
    },
    {
      name: 'EdgeControllerState',
      description: 'Active indicators of NPU workload, thermal metrics, safety locks, and override statuses on physical edge computers.',
      fields: [
        { name: 'controllerId', type: 'string', desc: 'Unique system edge card identifier' },
        { name: 'npuWorkloadIndex', type: 'number', desc: 'Workload indicator from 0.0 to 1.0' },
        { name: 'thermalStatus', type: '"nominal" | "warning" | "critical" | "shutdown"', desc: 'Microprocessor core heat level' },
        { name: 'hardControlOverrideActive', type: 'boolean', desc: 'Whether local input override is permitted' },
        { name: 'activeAuthoritiesCount', type: 'number', desc: 'Total operator sessions clearing commands' },
        { name: 'safeStateTriggered', type: 'boolean', desc: 'Safe-state recovery loop status' },
        { name: 'failInhibited', type: 'boolean', desc: 'Whether fault injection is actively suppressed' }
      ],
      liveExample: JSON.stringify(dbInstance.controllerState, null, 2)
    },
    {
      name: 'SpineMessage',
      description: 'System bus message wrapper routed along the physical fiber optic backplane ring with cryptographic signatures.',
      fields: [
        { name: 'messageId', type: 'string', desc: 'Globally unique message packet UUID' },
        { name: 'spineId', type: 'string', desc: 'Backbone data ring index (Primary Flight, Diagnostics, etc.)' },
        { name: 'sourceModule', type: 'string', desc: 'Dispatched from this module name' },
        { name: 'targetModule', type: 'string', desc: 'Rerouted to this module name or general broadcast' },
        { name: 'payloadType', type: 'string', desc: 'Strict sub-command type identifier' },
        { name: 'payload', type: 'Record<string, any>', desc: 'Actual command parameters of the envelope' },
        { name: 'cryptographicSignature', type: 'string', desc: 'HMAC validation signature check' },
        { name: 'timestamp', type: 'Date', desc: 'Time processed by spine node' }
      ],
      liveExample: JSON.stringify({
        messageId: "spine-msg-048",
        spineId: "spine_1_primary_flight",
        sourceModule: "biometric_command",
        targetModule: "fbwCore",
        payloadType: "stabilizer_trim_command_intent",
        payload: { trimOffset: -1.2, forceLimitKnots: 380 },
        cryptographicSignature: "sha256:crypt:54ea77bc89d2d",
        timestamp: new Date()
      }, null, 2)
    },
    {
      name: 'TelemetryPacket',
      description: 'The real-time mechanical state of flight yaw, roll, speed, altitude, and physical structural deflection dynamics.',
      fields: [
        { name: 'packetId', type: 'string', desc: 'Sequential packet index' },
        { name: 'tailNumber', type: 'string', desc: 'Airframe tail index' },
        { name: 'timestamp', type: 'Date', desc: 'System log generation time' },
        { name: 'iasKnots', type: 'number', desc: 'Current Indicated Airspeed speed' },
        { name: 'altitudeFt', type: 'number', desc: 'Current altitude in feet' },
        { name: 'rollAngleDeg', type: 'number', desc: 'Roll axis displacement degrees' },
        { name: 'pitchAngleDeg', type: 'number', desc: 'Pitch axis displacement degrees' },
        { name: 'headingDeg', type: 'number', desc: 'Current compass direction' },
        { name: 'gForce', type: 'number', desc: 'Active G-force load scalar' },
        { name: 'aoaDeg', type: 'number', desc: 'Angle of Attack threshold' },
        { name: 'thrustPercent', type: 'number', desc: 'Commanded engine power scale' },
        { name: 'elevatorDeflectionDeg', type: 'number', desc: 'Elevator tail surface deflecting offset' }
      ],
      liveExample: JSON.stringify({
        packetId: "tel-98442",
        tailNumber: "AF-C1701",
        timestamp: new Date(),
        iasKnots: 245.5,
        altitudeFt: 28000,
        rollAngleDeg: 1.2,
        pitchAngleDeg: 1.8,
        headingDeg: 285.4,
        gForce: 1.05,
        aoaDeg: 3.4,
        thrustPercent: 78.5,
        elevatorDeflectionDeg: 0.12,
        aileronDeflectionDeg: -0.05,
        rudderDeflectionDeg: 0.0
      }, null, 2)
    },
    {
      name: 'CommandIntent',
      description: 'A structural proposal representing a high-level command from an operator, needing flight envelope clearance.',
      fields: [
        { name: 'commandId', type: 'string', desc: 'Operator command tracking code' },
        { name: 'intentType', type: 'string', desc: 'Action descriptor (e.g., flight_surface_test)' },
        { name: 'requestedByOperatorId', type: 'string', desc: 'The initiator operator display ID' },
        { name: 'payload', type: 'Record<string, any>', desc: 'Parameters of requested control modification' },
        { name: 'riskLevel', type: '"low" | "medium" | "high" | "critical"', desc: 'Calculated safety risk' },
        { name: 'requiresDualAuthorization', type: 'boolean', desc: 'Whether multi-operator sign-off is needed' }
      ],
      liveExample: JSON.stringify({
        commandId: "intent-cmd-944",
        intentType: "engine_power_stage",
        requestedByOperatorId: "cap_01",
        payload: { thrustStage: "maximum_warfighter", bypassLimits: false },
        riskLevel: "medium",
        requiresDualAuthorization: false,
        timestamp: new Date()
      }, null, 2)
    },
    {
      name: 'AuthorityState',
      description: 'The global validated active authorization hierarchy, tracking logged operator credentials and active priorities.',
      fields: [
        { name: 'activeAuthorityLevel', type: 'string', desc: 'Primary level, assist level, or safe-state law' },
        { name: 'designatedOperatorId', type: 'string | null', desc: 'Active operator holding steering authority' },
        { name: 'dualCommandLocked', type: 'boolean', desc: 'Forces dual opposite joystick checks' },
        { name: 'captainPriorityActive', type: 'boolean', desc: 'Whether Captain override sweeps other operators' },
        { name: 'rulesCheckedCount', type: 'number', desc: 'Total assertions processed since system start' },
        { name: 'verificationPassed', type: 'boolean', desc: 'Success flag for authentication checks' }
      ],
      liveExample: JSON.stringify(dbInstance.authorityState, null, 2)
    },
    {
      name: 'BiometricState',
      description: 'The real-time physiological contact profile harvested from cockpit biometric grip controls.',
      fields: [
        { name: 'surfaceId', type: 'string', desc: 'Target physical yoke or button panel ID' },
        { name: 'sessionId', type: 'string | null', desc: 'Cryptographically tracking token key' },
        { name: 'operatorPresence', type: 'boolean', desc: 'Whether pilot touch is maintained' },
        { name: 'handprintMatch', type: 'boolean', desc: 'Static biological dermal identity matches' },
        { name: 'pulseDetected', type: 'boolean', desc: 'Pulse frequency detection' },
        { name: 'confidence', type: 'number', desc: 'Signal quality calculation' },
        { name: 'deadHandDetected', type: 'boolean', desc: 'Dead-hand emergency override' },
        { name: 'forcedContactDetected', type: 'boolean', desc: 'Coerced force contact detected' }
      ],
      liveExample: JSON.stringify(dbInstance.biometricSession, null, 2)
    },
    {
      name: 'VoiceIntent',
      description: 'Audio pitch frequency evaluation mapping speaker validation, stress margins, and parse instruction parameters.',
      fields: [
        { name: 'voiceSessionId', type: 'string', desc: 'Session identifier token' },
        { name: 'speakerVerified', type: 'boolean', desc: 'Acoustic waveform profile matches operators file' },
        { name: 'commandUtterance', type: 'string', desc: 'Raw voice transcription' },
        { name: 'parsedIntent', type: 'string', desc: 'Derived functional instruction code' },
        { name: 'stressDetected', type: 'boolean', desc: 'Voice stress index exceeds safety limits' },
        { name: 'confidenceScore', type: 'number', desc: 'Parsing confidence scalar scale' }
      ],
      liveExample: JSON.stringify({
        voiceSessionId: "voice-sess-409",
        speakerVerified: true,
        commandUtterance: "stabilize roll trim five percent left",
        parsedIntent: "STABILIZER_TRIM_STABILIZATION",
        stressDetected: false,
        confidenceScore: 0.985,
        authorizedRoles: ["captain", "commander", "first_officer"]
      }, null, 2)
    },
    {
      name: 'DigitalTwinObject',
      description: 'Mathematical simulation mirror running parallel with flight telemetry to pre-calc structural loads.',
      fields: [
        { name: 'twinObjectId', type: 'string', desc: 'Tracking twin identifier' },
        { name: 'associatedTailNumber', type: 'string', desc: 'Coupled physical plane ID' },
        { name: 'modelAccuracyIndex', type: 'number', desc: 'Comparison alignment error margin' },
        { name: 'syncIntervalMs', type: 'number', desc: 'Delta timing steps' },
        { name: 'simulatedPhysicsState', type: 'object', desc: 'Estimated true flight vectors' }
      ],
      liveExample: JSON.stringify(dbInstance.digitalTwinObject, null, 2)
    },
    {
      name: 'TwinPrediction',
      description: 'Extrapolation vectors calculating structural safety and envelope exceeding probability up to 20s out.',
      fields: [
        { name: 'predictionId', type: 'string', desc: 'Unique prediction run ID' },
        { name: 'predictionHorizonSeconds', type: 'number', desc: 'Look-ahead forecast window' },
        { name: 'confidenceInterval', type: 'number', desc: 'Statistical accuracy scale' },
        { name: 'projectedIas', type: 'number', desc: 'Projected knots' },
        { name: 'projectedGForce', type: 'number', desc: 'Projected structural loading force' },
        { name: 'envelopeExceeded', type: 'boolean', desc: 'Forecasted safety breach' }
      ],
      liveExample: JSON.stringify({
        predictionId: "pred-2488a",
        predictionHorizonSeconds: 15,
        confidenceInterval: 0.97,
        projectedIas: 251.2,
        projectedGForce: 1.08,
        envelopeExceeded: false,
        structuralDivergenceExpected: false,
        recommendedAction: "Maintain standard glide slope alignment"
      }, null, 2)
    },
    {
      name: 'MismatchReport',
      description: 'Isolated delta logs indicating system sensor drift, display spoofing feeds, or mechanical feedback deviations.',
      fields: [
        { name: 'reportId', type: 'string', desc: 'Mismatch check UUID' },
        { name: 'timestamp', type: 'Date', desc: 'System scan timestamp' },
        { name: 'structuralDeviationIndex', type: 'number', desc: 'Structural alignment error' },
        { name: 'mismatchedFields', type: 'object[]', desc: 'Details of out-of-tolerance signals' }
      ],
      liveExample: JSON.stringify({
        reportId: "rpt-delta-2041",
        timestamp: new Date(),
        structuralDeviationIndex: 0.02,
        sensorDeviationIndex: 0.08,
        mismatchedFields: [
          {
            fieldName: "altitudeFt",
            actualValue: 28420,
            twinValue: 28400,
            delta: 20.0,
            toleranceExceeded: false
          }
        ],
        criticalAlertRaised: false
      }, null, 2)
    },
    {
      name: 'HealthState',
      description: 'The mechanical status indicators tracking system voltage compliance, thermocouple readings, and fault metrics.',
      fields: [
        { name: 'componentId', type: 'string', desc: 'Hardware system block index' },
        { name: 'componentName', type: 'string', desc: 'Human descriptor of physical computer' },
        { name: 'overallStatus', type: '"healthy" | "degraded" | "failed"', desc: 'Functional status indicator' },
        { name: 'temperaturesCelsius', type: 'number', desc: 'Direct board sensor temperature' },
        { name: 'errorCount', type: 'number', desc: 'Total caught runtime faults' }
      ],
      liveExample: JSON.stringify({
        componentId: "npu-starboard-02",
        componentName: "Starboard NPU Node Edge",
        overallStatus: "healthy",
        mismatchScore: 0.02,
        temperaturesCelsius: 38.6,
        voltageNominal: true,
        errorCount: 0
      }, null, 2)
    },
    {
      name: 'FaultEvent',
      description: 'Recorded functional hardware/logic faults with severity ratings and structural inhibits.',
      fields: [
        { name: 'faultId', type: 'string', desc: 'Fault trace identifier' },
        { name: 'componentId', type: 'string', desc: 'Originating hardware module' },
        { name: 'errorCode', type: 'string', desc: 'Coded failure identifier' },
        { name: 'severity', type: '"low" | "medium" | "high" | "critical"', desc: 'Incident gravity index' },
        { name: 'inhibited', type: 'boolean', desc: 'Whether failover overrides inhibit active warnings' }
      ],
      liveExample: JSON.stringify({
        faultId: "flt-843a",
        componentId: "air-mems-gyro-03",
        errorCode: "ACCEL_Z_ALIGN_DRIFT_WARNING",
        severity: "medium",
        description: "Port MEMS gyro acceleration alignment drift slightly outside dynamic tolerance envelope.",
        inhibited: true,
        timestamp: new Date()
      }, null, 2)
    },
    {
      name: 'SafeStateEvent',
      description: 'Auto-pilot safe-state trigger tracking structural recovery transitions under safety control laws.',
      fields: [
        { name: 'eventId', type: 'string', desc: 'Emergency sequence ID' },
        { name: 'triggeredByModule', type: 'string', desc: 'Module requesting safe law engagement' },
        { name: 'reason', type: 'string', desc: 'Detailed trigger explanation' },
        { name: 'transitionSequenceCompleted', type: 'boolean', desc: 'Whether auto-level hold has successfully taken over' }
      ],
      liveExample: JSON.stringify({
        eventId: "safe-seq-904",
        triggeredByModule: "FBW_AUTOMATIC_OVERSPEED_RECOVERY",
        reason: "Aerodynamic velocity exceeded structural flight envelope limit VNE (500 Knots). Pilot yoke overridden.",
        transitionSequenceCompleted: true,
        decelerationInitiated: true,
        aerodynamicSafeHoldActivated: true,
        timestamp: new Date()
      }, null, 2)
    },
    {
      name: 'AuditEvent',
      description: 'Indestructible cryptographic operational record tracking actions, credentials, and verification checks.',
      fields: [
        { name: 'auditId', type: 'string', desc: 'Ledger block identifier' },
        { name: 'eventType', type: 'string', desc: 'Action categorizing constant' },
        { name: 'actorId', type: 'string | null', desc: 'Responsible system actor' },
        { name: 'actionCode', type: 'string', desc: 'Standard operating sub-code' },
        { name: 'cryptoSignHash', type: 'string', desc: 'Secure hash checking block integrity' }
      ],
      liveExample: JSON.stringify(dbInstance.auditEvents[0], null, 2)
    },
    {
      name: 'MaintenanceEvent',
      description: 'Calibration logs indicating physical maintenance alignment, sensor swaps, or flight test checks.',
      fields: [
        { name: 'recordId', type: 'string', desc: 'Logging item identifier' },
        { name: 'componentId', type: 'string', desc: 'Realigned component key' },
        { name: 'performedBy', type: 'string', desc: 'Technician credential ID' },
        { name: 'notes', type: 'string', desc: 'Technician checkout remarks' },
        { name: 'passedDiagnostics', type: 'boolean', desc: 'Post-swap diagnostics verification check' }
      ],
      liveExample: JSON.stringify({
        recordId: "maint-cl-40292",
        componentId: "primary-pitot-tube-01",
        performedBy: "ENG-TECH-3841",
        notes: "Flushed pitot lines, calibrated dynamic air transducers pressure coefficients.",
        passedDiagnostics: true,
        nextScheduledCheck: new Date(Date.now() + 30 * 24 * 3600 * 1000),
        timestamp: new Date()
      }, null, 2)
    },
    {
      name: 'SimulationScenario',
      description: 'Preset parameters loading wind profiles, sensor noise, or stress conditions onto the digital pilot twin.',
      fields: [
        { name: 'scenarioId', type: 'string', desc: 'Simulation profile key' },
        { name: 'scenarioName', type: 'string', desc: 'Title of mock testing sequence' },
        { name: 'extremeStatesProfile', type: 'object', desc: 'Velocity, G-force, and fault triggers' }
      ],
      liveExample: JSON.stringify({
        scenarioId: "scen-turb-severe",
        scenarioName: "Extreme Low-Altitude Crosswind Gusting",
        description: "Simulates sudden wind-shear loading dynamic vectors up to 60 knots perpendicular to runway coordinates.",
        durationSeconds: 120,
        extremeStatesProfile: {
          targetIas: 165.0,
          targetGForce: 2.15,
          simulateSensorFaults: false,
          simulateSevereTurbulence: true
        }
      }, null, 2)
    },
    {
      name: 'GameEngineAdapterState',
      description: 'Connection status, camera coordinates, and viewport options for external Unity/Unreal simulator twins.',
      fields: [
        { name: 'engineName', type: '"Unity" | "Unreal" | "Godot" | "Standalone"', desc: 'Target rendering engine' },
        { name: 'currentScene', type: 'string', desc: 'Active environment map file' },
        { name: 'registeredComponentsCount', type: 'number', desc: 'Aggregated objects sending telemetry vectors' },
        { name: 'activeCamera', type: 'string', desc: 'Current visual focus coordinate' },
        { name: 'mismatchOverlayActive', type: 'boolean', desc: 'Renders red warning matrices over diverging airfoils' }
      ],
      liveExample: JSON.stringify({
        engineName: "Unreal",
        currentScene: "KSUU_Travis_Sim_Visuals",
        registeredComponentsCount: 154,
        activeCamera: "CHASSIS_AVIONICS_PORT_CAM",
        healthColorMap: {
          "aileron-left": "#10b981",
          "aileron-right": "#10b981",
          "main_spar": "#ef4444"
        },
        mismatchOverlayActive: true,
        auditOverlayActive: false,
        lastConnectedTime: new Date()
      }, null, 2)
    }
  ];

  // 2. Definition list of conceptual GLOBAL API ENDPOINTS
  const apiContracts = [
    {
      id: 'POST /events/ingest',
      method: "POST" as const,
      route: "/events/ingest",
      description: "Ingests raw flight envelope events directly into the telemetry analytics buffer.",
      defaultBody: JSON.stringify({
        tailNumber: "AF-C1701",
        eventType: "TELEMETRY_PIPELINE_FLOW",
        payload: { iasKnots: 245.0, gForce: 1.05 }
      }, null, 2)
    },
    {
      id: 'POST /spines/{spine_id}/message',
      method: "POST" as const,
      route: "/spines/spine_1_primary_flight/message",
      description: "Dispatches an encapsulated cryptographic message targeting an active fiber-optic data spine.",
      defaultBody: JSON.stringify({
        sourceModule: "biometric_command",
        targetModule: "fbwCore",
        payloadType: "stabilizer_trim_command_intent",
        payload: { trimOffset: -0.8 }
      }, null, 2)
    },
    {
      id: 'GET /spines/{spine_id}/health',
      method: "GET" as const,
      route: "/spines/spine_1_primary_flight/health",
      description: "Queries the line diagnostics, cryptographic checksums, and ring noise metrics for a physical backplane spine.",
      defaultBody: ""
    },
    {
      id: 'POST /authority/request',
      method: "POST" as const,
      route: "/authority/request",
      description: "Submit a command intent along with operating credentials to request cockpit state control clearance.",
      defaultBody: JSON.stringify({
        operatorId: "cap_ Kirk",
        role: "captain",
        intentType: "engine_power_stage"
      }, null, 2)
    },
    {
      id: 'POST /authority/revoke',
      method: "POST" as const,
      route: "/authority/revoke",
      description: "Instantly force releases all active operator clearing priorities, switching flight laws to autonomic stabilization.",
      defaultBody: JSON.stringify({
        reason: "Manual biometric release / safe-mode lock engaged"
      }, null, 2)
    },
    {
      id: 'GET /authority/state',
      method: "GET" as const,
      route: "/authority/state",
      description: "Queries the currently active authenticated operators on the cockpit deck matching security rules.",
      defaultBody: ""
    },
    {
      id: 'POST /biometric/session',
      method: "POST" as const,
      route: "/biometric/session",
      description: "Saves grip pressure patterns, dermal profiles, and safety alarm flags for biometric yoke sessions.",
      defaultBody: JSON.stringify({
        action: "init",
        confidence: 0.98,
        deadHandDetected: false,
        forcedContactDetected: false,
        behaviorState: "normal"
      }, null, 2)
    },
    {
      id: 'POST /voice/intent',
      method: "POST" as const,
      route: "/voice/intent",
      description: "Ingests raw pilot transcriptions to extract control instructions, measuring acoustic voice stress markers.",
      defaultBody: JSON.stringify({
        utterance: "align flight computer navigation, emergency home point to Travis AFB",
        simulateStress: true
      }, null, 2)
    },
    {
      id: 'POST /mission/reroute-request',
      method: "POST" as const,
      route: "/mission/reroute-request",
      description: "Reroute evaluation. Pre-checks waypoint coordinates against aerodynamic indices and fuel margins.",
      defaultBody: JSON.stringify({
        destination: "KSUU_TRAVIS_AFB",
        waypointCoordinates: "38.261° N, 121.932° W"
      }, null, 2)
    },
    {
      id: 'POST /military/high-authority-command',
      method: "POST" as const,
      route: "/military/high-authority-command",
      description: "Cryptographically established NORAD override link, decouples flight deck physical sticks completely into safe-route stabilization.",
      defaultBody: JSON.stringify({
        authCode: "MIL-99-CLEAR-ALPHA",
        sectorRequest: "NORAD_NPU_EDGE_GATE"
      }, null, 2)
    },
    {
      id: 'POST /digital-twin/telemetry',
      method: "POST" as const,
      route: "/digital-twin/telemetry",
      description: "Sends instantaneous physical air telemetry to compare with estimated aerodynamics models in real time.",
      defaultBody: JSON.stringify({
        iasKnots: 242.0,
        pitchAngleDeg: 1.5,
        rollAngleDeg: 0.0
      }, null, 2)
    },
    {
      id: 'GET /digital-twin/state',
      method: "GET" as const,
      route: "/digital-twin/state",
      description: "Queries simulated accuracy indexes, physics estimated parameters, and aero fatigue levels of the software digital twin.",
      defaultBody: ""
    },
    {
      id: 'POST /digital-twin/simulate',
      method: "POST" as const,
      route: "/digital-twin/simulate",
      description: "Extrapolates flight trajectories forward, outputting structural divergence risks under target control inputs.",
      defaultBody: JSON.stringify({
        horizonSeconds: 15,
        inputs: { iasKnots: 450, gForce: 2.85 }
      }, null, 2)
    },
    {
      id: 'POST /stress-test/preflight',
      method: "POST" as const,
      route: "/stress-test/preflight",
      description: "Preflights virtual severe states (overspeed tail flutters, cyber hijack signals) to check failover rules.",
      defaultBody: JSON.stringify({
        scenarioName: "extreme_overspeed_tail_flutter"
      }, null, 2)
    },
    {
      id: 'GET /diagnostics/health',
      method: "GET" as const,
      route: "/diagnostics/health",
      description: "Broad check of NPU thermocouples, fiber-optic checksum rings, and active fault arrays.",
      defaultBody: ""
    },
    {
      id: 'GET /audit/events',
      method: "GET" as const,
      route: "/audit/events",
      description: "Pulls chronological cryptographically secured audit ledger items generated inside the Layer 3 secure vault.",
      defaultBody: ""
    },
    {
      id: 'POST /safe-state/request',
      method: "POST" as const,
      route: "/safe-state/request",
      description: "Triggers immediate safe-state automated transition, establishing hard control decoupling and lockouts.",
      defaultBody: JSON.stringify({
        triggeredBy: "PILOT_MANUAL_PANIC_ENGAGE",
        reason: "Loss of structural pitch stabilization on primary flight instruments"
      }, null, 2)
    },
    {
      id: 'GET /modules',
      method: "GET" as const,
      route: "/modules",
      description: "Lists all registered distributed modules and software engines connected on the backplane data bus.",
      defaultBody: ""
    },
    {
      id: 'GET /modules/{module_id}',
      method: "GET" as const,
      route: "/modules/biometric_command",
      description: "Queries the manifest, versioning, status parameters, and peer dependencies for a specific module node.",
      defaultBody: ""
    }
  ];

  // Load selected API details to playground
  const handleSelectEndpoint = (id: string) => {
    setSelectedEndpoint(id);
    const contract = apiContracts.find(c => c.id === id);
    if (contract) {
      setParamInput(contract.defaultBody);
    }
    setExecStatus(null);
    setExecResponse(null);
  };

  // Run conceptual api simulation locally
  const handleExecuteConceptualPost = async () => {
    setIsExecuting(true);
    setExecStatus(null);
    setExecResponse(null);

    const contract = apiContracts.find(c => c.id === selectedEndpoint);
    if (!contract) {
      setIsExecuting(false);
      return;
    }

    try {
      let bodyObj: any = null;
      if (contract.method === "POST" && paramInput.trim()) {
        bodyObj = JSON.parse(paramInput);
      }

      // 1. Sim response dispatching
      const result = await conceptualApiRouter(contract.route, contract.method, bodyObj);
      
      // Artificial dynamic network latency
      setTimeout(() => {
        setExecStatus(result.status);
        setExecResponse(result.data);
        setIsExecuting(false);
        // Force refresh trace-logs state view
        forceUpdate(prev => prev + 1);
      }, 500);

    } catch (err: any) {
      setExecStatus(500);
      setExecResponse({ error: "Malformed payload parameter formats.", exception: err.message });
      setIsExecuting(false);
    }
  };

  const filteredSchemas = schemas.filter(s => 
    s.name.toLowerCase().includes(schemaSearch.toLowerCase()) || 
    s.description.toLowerCase().includes(schemaSearch.toLowerCase())
  );

  const filteredApis = apiContracts.filter(a => 
    a.id.toLowerCase().includes(apiSearch.toLowerCase()) || 
    a.description.toLowerCase().includes(apiSearch.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-slate-950 font-sans text-slate-300">
      
      {/* HEADER BAR */}
      <div className="flex justify-between items-center px-6 py-3.5 bg-slate-900 border-b border-white/5 shrink-0">
        <div className="flex items-center gap-3">
          <div className="bg-cyan-500/10 border border-cyan-500/30 p-2 rounded-xl">
            <Layers className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <h1 className="text-xs font-black uppercase text-white tracking-[0.2em] font-mono select-none">
              Global Spine-Twin API Console
            </h1>
            <p className="text-[10px] text-slate-500 font-mono font-semibold uppercase tracking-wider select-none">
              Simulation Deck // Conceptual Router Hub // Sandbox Data Models
            </p>
          </div>
        </div>

        {/* CONTROLS */}
        <div className="flex items-center gap-2.5 font-mono text-[10px]">
          <span className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-800 rounded border border-white/5 text-slate-400">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
            SIM_BACKEND: DISPATCH_OK
          </span>
          <span className="px-2.5 py-1 bg-slate-800 rounded border border-white/5 text-slate-400">
            VERSION 2.4.0
          </span>
        </div>
      </div>

      {/* VIEW TABS */}
      <div className="flex items-center gap-1 px-6 bg-slate-900 border-b border-white/5 py-1 shrink-0 select-none">
        <button
          onClick={() => setActiveTab('API_PLAYGROUND')}
          className={`px-4 py-2 text-[10px] uppercase font-bold tracking-wider transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'API_PLAYGROUND'
              ? 'border-cyan-400 text-cyan-400 font-bold bg-white/[0.02]'
              : 'border-transparent text-slate-500 hover:text-slate-300'
          }`}
        >
          <Send className="w-3.5 h-3.5" />
          API Endpoint Playground
        </button>
        <button
          onClick={() => setActiveTab('SCHEMAS')}
          className={`px-4 py-2 text-[10px] uppercase font-bold tracking-wider transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'SCHEMAS'
              ? 'border-cyan-400 text-cyan-400 font-bold bg-white/[0.02]'
              : 'border-transparent text-slate-500 hover:text-slate-300'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          Shared Schemas Browser
        </button>
        <button
          onClick={() => setActiveTab('TRACE_LOGS')}
          className={`px-4 py-2 text-[10px] uppercase font-bold tracking-wider transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'TRACE_LOGS'
              ? 'border-cyan-400 text-cyan-400 font-bold bg-white/[0.02]'
              : 'border-transparent text-slate-500 hover:text-slate-300'
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          API Route Trace Event Log
          {dbInstance.traceLogs.length > 0 && (
            <span className="ml-1 bg-cyan-900/40 text-cyan-400 border border-cyan-500/20 text-[8px] font-black font-mono px-1.5 py-0.2 rounded-full">
              {dbInstance.traceLogs.length}
            </span>
          )}
        </button>
      </div>

      {/* TAB CONTENT PANELS */}
      <div className="flex-1 overflow-hidden min-h-0">
        
        {/* TAB A: API endpoints and interactive firing */}
        {activeTab === 'API_PLAYGROUND' && (
          <div className="grid grid-cols-1 md:grid-cols-12 h-full">
            
            {/* Left 4 cols: list of endpoints */}
            <div className="md:col-span-4 border-r border-white/5 flex flex-col h-full bg-slate-950">
              <div className="p-4 border-b border-white/5 shrink-0">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search 19 API endpoints..."
                    value={apiSearch}
                    onChange={(e) => setApiSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-slate-900/60 border border-white/5 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/40 font-mono"
                  />
                </div>
              </div>

              {/* Endpoint selection queue */}
              <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
                {filteredApis.map((api, idx) => {
                  const isSelected = selectedEndpoint === api.id;
                  const isPost = api.method === "POST";
                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelectEndpoint(api.id)}
                      className={`w-full text-left p-3 rounded-xl border transition-all flex flex-col gap-1 ${
                        isSelected
                          ? 'bg-slate-900/60 border-cyan-500/30 text-white'
                          : 'bg-transparent border-transparent hover:bg-slate-900/25 hover:border-white/5 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className={`text-[8px] font-mono font-bold px-1.5 py-0.2 rounded ${isPost ? 'bg-indigo-950/40 border border-indigo-500/30 text-indigo-400' : 'bg-emerald-950/40 border border-emerald-500/30 text-emerald-400'}`}>
                          {api.method}
                        </span>
                        <span className="text-[10.5px] font-mono tracking-tight font-bold truncate">
                          {api.route}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 leading-normal truncate font-mono">
                        {api.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right 8 cols: current endpoint playground */}
            <div className="md:col-span-8 flex flex-col h-full bg-slate-900/25">
              {(() => {
                const contract = apiContracts.find(c => c.id === selectedEndpoint);
                if (!contract) return null;
                const isPost = contract.method === "POST";

                return (
                  <div className="flex flex-col h-full overflow-hidden">
                    {/* Detail card header */}
                    <div className="p-5 border-b border-white/5 shrink-0 space-y-2 select-none">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${isPost ? 'bg-indigo-950 text-indigo-300' : 'bg-emerald-950 text-emerald-300'}`}>
                          {contract.method}
                        </span>
                        <h2 className="text-sm font-bold text-white font-mono uppercase tracking-wide">
                          {contract.route}
                        </h2>
                      </div>
                      <p className="text-[11px] text-slate-400 font-mono leading-relaxed bg-slate-950/50 p-2.5 rounded border border-white/5">
                        <BookOpen className="w-3.5 h-3.5 inline mr-1 text-cyan-400" />
                        {contract.description}
                      </p>
                    </div>

                    {/* Editor / Payload split */}
                    <div className="flex-1 overflow-y-auto p-5 space-y-4">
                      
                      {/* JSON Parameters input if POST */}
                      {isPost && (
                        <div className="space-y-1.5 font-mono">
                          <span className="text-[9.5px] text-slate-500 uppercase font-black tracking-wider block">
                            HTTP REQUEST JSON PAYLOAD PARAMETERS:
                          </span>
                          <div className="relative border border-white/10 rounded-xl overflow-hidden bg-slate-950">
                            <textarea
                              value={paramInput}
                              onChange={(e) => setParamInput(e.target.value)}
                              rows={6}
                              spellCheck={false}
                              className="w-full bg-slate-950/40 p-3 text-xs font-mono text-cyan-400 placeholder-slate-600 focus:outline-none focus:ring-0 leading-relaxed max-w-full"
                            />
                            <div className="absolute right-4 bottom-2 text-[8px] text-slate-600">
                              JSON EDITMODE
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Fire button action */}
                      <div className="flex justify-between items-center select-none shrink-0 border-t border-b border-white/5 py-4">
                        <div className="text-[9px] text-slate-500 font-mono uppercase">
                          ALL APIs ARE SIMULATION BOUNDED // NO COCKPIT HARDWARE HARD RE-LINK
                        </div>
                        <button
                          onClick={handleExecuteConceptualPost}
                          disabled={isExecuting}
                          className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 active:scale-95 disabled:bg-slate-800 disabled:text-slate-600 font-mono font-black text-xs text-sh-neutral-900 shadow-md shadow-cyan-600/20 text-white rounded-lg flex items-center gap-2 transition-all cursor-pointer"
                        >
                          {isExecuting ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                          ) : (
                            <Play className="w-3.5 h-3.5 text-white" />
                          )}
                          {isExecuting ? 'TRANSMITTING...' : 'FIRE SIMULATED CONTRACT'}
                        </button>
                      </div>

                      {/* EXECUTION RESPONSE VISUAL */}
                      <div className="space-y-2.5 font-mono">
                        <span className="text-[9.5px] text-slate-500 uppercase font-black tracking-wider block">
                          HTTP CONTRACT VERDICT RESPONSE:
                        </span>
                        
                        {execStatus ? (
                          <div className="border border-white/10 rounded-xl overflow-hidden bg-slate-950">
                            <div className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-white/5">
                              <div className="flex items-center gap-1.5 text-[10px]">
                                <span className="text-slate-500">RESPONSE STATUS:</span>
                                <span className={`px-2 py-0.5 rounded font-black text-[9.5px] ${
                                  execStatus >= 200 && execStatus < 300 
                                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/20' 
                                    : 'bg-rose-950 text-rose-400 border border-rose-500/20'
                                }`}>
                                  {execStatus} {execStatus === 201 ? 'CREATED' : execStatus === 202 ? 'ACCEPTED' : execStatus === 200 ? 'OK' : 'ERROR'}
                                </span>
                              </div>
                              <span className="text-[8.5px] text-slate-500 font-semibold uppercase">
                                DELTA_TIME: 2ms
                              </span>
                            </div>
                            <pre className="p-3 text-[10.5px] font-mono text-slate-300 leading-relaxed overflow-x-auto bg-slate-950">
                              {JSON.stringify(execResponse, null, 2)}
                            </pre>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center justify-center p-8 bg-slate-950/40 rounded-xl border border-white/5 border-dashed text-slate-600 select-none">
                            <Terminal className="w-8 h-8 opacity-40 mb-2" />
                            <p className="text-xs">Playground is on standby.</p>
                            <span className="text-[9px] uppercase tracking-wider mt-1">Press simulated contract button to trigger conceptual response</span>
                          </div>
                        )}
                      </div>

                    </div>
                  </div>
                );
              })()}
            </div>

          </div>
        )}

        {/* TAB B: Schema Definitions browser */}
        {activeTab === 'SCHEMAS' && (
          <div className="grid grid-cols-1 md:grid-cols-12 h-full">
            
            {/* Left 4 cols schema list */}
            <div className="md:col-span-4 border-r border-white/5 flex flex-col h-full bg-slate-950">
              <div className="p-4 border-b border-white/5 shrink-0">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search 19 global shared models..."
                    value={schemaSearch}
                    onChange={(e) => setSchemaSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-slate-900/60 border border-white/5 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/40 font-mono"
                  />
                </div>
              </div>

              {/* List */}
              <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {filteredSchemas.map((sch, i) => (
                  <button
                    key={sch.name}
                    onClick={() => {
                      setSchemaSearch(sch.name);
                    }}
                    className={`w-full text-left p-3 rounded-lg border transition-all ${
                      sch.name.toLowerCase() === schemaSearch.toLowerCase()
                        ? 'bg-slate-900 border-cyan-500/30 text-white font-bold'
                        : 'bg-transparent border-transparent hover:bg-slate-900/25 text-slate-400 hover:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-mono font-bold tracking-tight">
                        {sch.name}
                      </span>
                      <span className="text-[8px] bg-slate-800 text-slate-500 font-mono px-1.5 py-0.2 rounded font-black uppercase">
                        MODEL
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 leading-normal truncate font-mono">
                      {sch.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Right 8 cols Schema Details */}
            <div className="md:col-span-8 flex flex-col h-full bg-slate-900/25 overflow-y-auto p-5 space-y-5">
              {(() => {
                const schema = schemas.find(s => s.name.toLowerCase() === schemaSearch.toLowerCase()) || schemas[0];
                if (!schema) return null;

                return (
                  <div className="space-y-4">
                    <div className="space-y-1.5 border-b border-white/5 pb-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-cyan-400 font-mono font-black uppercase">
                          GLOBAL MODEL DICTIONARY SCHEMA
                        </span>
                        <span className="text-[9px] bg-slate-800 text-slate-400 font-mono px-2 py-0.5 rounded font-black">
                          {schema.name}.ts
                        </span>
                      </div>
                      <h2 className="text-lg font-bold text-white uppercase tracking-tight">{schema.name}</h2>
                      <p className="text-xs text-slate-400 font-mono leading-relaxed">{schema.description}</p>
                    </div>

                    {/* Table of fields */}
                    <div className="space-y-1 text-xs">
                      <div className="grid grid-cols-12 bg-slate-900 text-slate-400 p-2 rounded-t border-t border-l border-r border-white/5 font-mono font-black text-[9px] uppercase tracking-wider">
                        <div className="col-span-4 pl-1">FIELD NAME</div>
                        <div className="col-span-3 text-cyan-400">TYPE</div>
                        <div className="col-span-5 pr-1">DESCRIPTION DEFINITION</div>
                      </div>
                      <div className="divide-y divide-white/5 bg-slate-950/70 border-b border-l border-r border-white/5 rounded-b">
                        {schema.fields.map((f, idx) => (
                          <div key={idx} className="grid grid-cols-12 p-2 px-3 font-mono text-[10.5px] items-center hover:bg-slate-900/20 transition-colors">
                            <div className="col-span-4 text-slate-200 font-bold">{f.name}</div>
                            <div className="col-span-3 text-cyan-400 text-[10px] break-all">{f.type}</div>
                            <div className="col-span-5 text-slate-400 text-[10.5px] leading-normal">{f.desc}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Dummy instant code block */}
                    <div className="space-y-1.5 font-mono">
                      <div className="flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-cyan-400" />
                        <span className="text-[9.5px] text-slate-500 uppercase font-black tracking-wider block">
                          SIMULATED INSTANCE SCHEMATIC VIEW:
                        </span>
                      </div>
                      <pre className="p-3 bg-slate-950 rounded-xl border border-white/10 text-[10.5px] font-mono leading-relaxed text-slate-300 overflow-x-auto select-all">
                        {schema.liveExample}
                      </pre>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* TAB C: Route Trace list logs */}
        {activeTab === 'TRACE_LOGS' && (
          <div className="h-full flex flex-col bg-slate-950 p-5">
            <div className="flex justify-between items-center shrink-0 mb-4 pb-2 border-b border-white/5">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-cyan-400" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                  Backplane API Router execution trace logbook
                </h3>
              </div>
              <button
                onClick={() => {
                  dbInstance.traceLogs = [];
                  forceUpdate(prev => prev + 1);
                }}
                className="text-[9px] font-mono uppercase text-slate-500 hover:text-slate-300 transition-colors"
              >
                Clear trace log records
              </button>
            </div>

            {/* List trace table */}
            <div className="flex-1 overflow-y-auto space-y-2">
              {dbInstance.traceLogs.length > 0 ? (
                dbInstance.traceLogs.map((log, idx) => (
                  <div key={idx} className="bg-slate-900/40 border border-white/5 hover:border-white/10 rounded-xl p-3.5 font-mono text-xs space-y-2 select-text transition-all">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1.5">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-slate-500 text-[10px]">{log.timestamp}</span>
                        <span className={`text-[8.5px] px-1.5 py-0.2 rounded font-black uppercase border leading-normal ${
                          log.method === "POST" ? 'bg-indigo-950/50 border-indigo-500/20 text-indigo-400' : 'bg-emerald-950/50 border-emerald-500/20 text-emerald-400'
                        }`}>
                          {log.method}
                        </span>
                        <span className="text-slate-200 font-bold text-[11px]">{log.path}</span>
                      </div>
                      <div className="flex items-center gap-2 text-[10px]">
                        <span className="text-slate-500">HTTP VERDICT:</span>
                        <span className={`px-2 py-0.2 rounded font-black text-[9.5px] border ${
                          log.statusCode < 300 
                            ? 'bg-emerald-950/40 text-emerald-400 border-emerald-500/20' 
                            : 'bg-rose-950/40 text-rose-400 border-rose-500/20'
                        }`}>
                          {log.statusCode}
                        </span>
                      </div>
                    </div>

                    {log.payloadSent && (
                      <div className="p-2 bg-slate-950 rounded border border-white/5">
                        <span className="text-[8px] text-slate-500 block mb-1 uppercase font-bold">PAYLOAD TRANSMITTED:</span>
                        <code className="text-[10px] text-cyan-400 break-all">{log.payloadSent}</code>
                      </div>
                    )}

                    <div className="p-2.5 bg-slate-950/50 rounded border border-white/5 max-h-48 overflow-y-auto">
                      <span className="text-[8px] text-slate-500 block mb-1 uppercase font-bold">DISPATCH RESPONSE STREAM:</span>
                      <pre className="text-[10px] text-slate-400 leading-normal overflow-x-auto whitespace-pre-wrap">{log.responsePreview}</pre>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center h-48 bg-slate-950 text-slate-600 border border-white/5 border-dashed rounded-xl select-none">
                  <Activity className="w-8 h-8 text-slate-700 animate-pulse mb-2" />
                  <span className="text-xs">No active API execution triggers monitored on backplane bus.</span>
                  <span className="text-[9px] uppercase tracking-wider mt-1">Submit calls from playground tab to write traces</span>
                </div>
              )}
            </div>

            <div className="text-[9px] text-slate-500 font-mono uppercase text-right pt-2.5 mt-2 border-t border-white/5 shrink-0 select-none">
              ALL ENDPOINT ROUTINGS TRACKED CRYPTOGRAPHICALLY IN MEMORY_BLOCK
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default GlobalSystemConsole;
