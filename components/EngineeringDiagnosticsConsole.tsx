import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Terminal, 
  Cpu, 
  Settings, 
  ShieldAlert, 
  Database, 
  TrendingUp, 
  Workflow, 
  Sliders, 
  Wrench, 
  Download, 
  RefreshCw, 
  FileText, 
  CheckCircle,
  Play,
  RotateCcw,
  Search,
  PlusCircle,
  Clock,
  Gauge,
  Layers,
  ShieldCheck,
  Check,
  AlertTriangle
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  CartesianGrid,
  BarChart,
  Bar
} from 'recharts';

export interface AerospaceModule {
  id: string;
  name: string;
  category: 'Foundation' | 'Spine' | 'Authority' | 'Airspace / Mission' | 'Primary Flight' | 'Aircraft State Input' | 'Aircraft Effectors / Utilities' | 'Digital Twin / Game Engine' | 'Camera / Perception';
  dal: 'DAL A' | 'DAL B' | 'DAL C' | 'DAL D';
  footprint: string;
  redundancy: 'TRIPLE_RING' | 'DUAL' | 'SINGLE';
  desc: string;
  status: 'COMPILED' | 'ACTIVE' | 'DEGRADED' | 'MUTED' | 'ERROR';
  checksum: string;
  signalsIn: string[];
  signalsOut: string[];
}

export const INITIAL_AEROSPACE_MODULES: AerospaceModule[] = [
  // 1. Foundation Modules
  { id: 'shakespeare_os_core', name: 'Shakespeare OS Core', category: 'Foundation', dal: 'DAL A', footprint: '3.4 MB', redundancy: 'TRIPLE_RING', desc: 'Secure real-time microkernel scheduler for high-integrity seL4 compartments.', status: 'COMPILED', checksum: 'A491FD9', signalsIn: ['SysClock', 'IRQ_Line'], signalsOut: ['ThreadContext', 'MemoryMap'] },
  { id: 'module_registry', name: 'Module System Registry', category: 'Foundation', dal: 'DAL A', footprint: '1.2 MB', redundancy: 'TRIPLE_RING', desc: 'Hardware-verified manifest of actively compiled and initialized hardware-software nodes.', status: 'COMPILED', checksum: '8F4BEE3', signalsIn: ['RegistryPing'], signalsOut: ['ActiveNodeMap'] },
  { id: 'aircraft_profile_manager', name: 'Aircraft Profile Manager', category: 'Foundation', dal: 'DAL A', footprint: '1.8 MB', redundancy: 'DUAL', desc: 'Dynamic loader of structural limits, fuel models, and G-limit thresholds.', status: 'COMPILED', checksum: 'FF02941', signalsIn: ['TailNumber', 'ProfilePayload'], signalsOut: ['StructuralLimits', 'WeightLimits'] },
  { id: 'event_bus', name: 'Fault-Tolerant Event Bus', category: 'Foundation', dal: 'DAL A', footprint: '2.1 MB', redundancy: 'TRIPLE_RING', desc: 'Lock-free atomic signal dispatcher for real-time inter-process messaging.', status: 'COMPILED', checksum: 'C9BE302', signalsIn: ['RawTelemetry', 'ControlIntent'], signalsOut: ['BusSignalBroadcast'] },
  { id: 'api_gateway', name: 'Secure API Ingress Gateway', category: 'Foundation', dal: 'DAL B', footprint: '4.5 MB', redundancy: 'DUAL', desc: 'Cryptographically gated proxy routing Vite port 3000 requests into core rings.', status: 'COMPILED', checksum: '3908EE2', signalsIn: ['ViteIngressRequest'], signalsOut: ['JSONCommandIntent'] },
  { id: 'audit_vault', name: 'Secure Audit Vault', category: 'Foundation', dal: 'DAL B', footprint: '8.2 MB', redundancy: 'DUAL', desc: 'Non-volatile syslog consolidator linked with tamper-proof flash memory.', status: 'COMPILED', checksum: 'FEEC441', signalsIn: ['SyslogFrame', 'FaultTrigger'], signalsOut: ['AuditLedgerBlocks'] },
  { id: 'safe_state_manager', name: 'High-Integrity Safe State Manager', category: 'Foundation', dal: 'DAL A', footprint: '0.9 MB', redundancy: 'TRIPLE_RING', desc: 'Emergency fall-recover engine sequencing system lockdowns on severe faults.', status: 'COMPILED', checksum: '09EE33F', signalsIn: ['CriticalFaultFlag', 'WatchdogFailure'], signalsOut: ['EmergencyShutdownCommand'] },
  { id: 'degraded_mode_manager', name: 'Adaptive Degraded Mode Manager', category: 'Foundation', dal: 'DAL B', footprint: '2.5 MB', redundancy: 'DUAL', desc: 'Dynamic load-shedder and processor frequency controller under thermal/power stress.', status: 'COMPILED', checksum: '4FF0E12', signalsIn: ['TemperatureSensorC', 'PowerLoad_kW'], signalsOut: ['ProcessLedsThrottle', 'FailsafeTrigger'] },
  { id: 'developer_sdk', name: 'Developer Sandboxed SDK', category: 'Foundation', dal: 'DAL C', footprint: '12.4 MB', redundancy: 'SINGLE', desc: 'Sandboxed code playground for real-time sensor simulator tests.', status: 'COMPILED', checksum: '84BEE09', signalsIn: ['HarnessCodeSnippet'], signalsOut: ['SimulatedWaveFeedback'] },
  { id: 'simulation_test_harness', name: 'Hardware Simulation Test Harness', category: 'Foundation', dal: 'DAL B', footprint: '15.1 MB', redundancy: 'DUAL', desc: 'Simulated bus signal injector validating edge-controller feedback loops.', status: 'COMPILED', checksum: '99CC01E', signalsIn: ['TestScenarioDef'], signalsOut: ['MockSensorTelemetry'] },

  // 2. Spine Modules
  { id: 'legacy_signal_consolidation', name: 'Legacy Signal Consolidation', category: 'Spine', dal: 'DAL B', footprint: '3.1 MB', redundancy: 'DUAL', desc: 'Translator for serial ARINC-429 telemetry lines into modern ethernet frames.', status: 'COMPILED', checksum: '9EFF45E', signalsIn: ['Serial429Line', 'DACIn'], signalsOut: ['EthernetSpineMessage'] },
  { id: 'spine_manager', name: 'Distributed Spine Manager', category: 'Spine', dal: 'DAL A', footprint: '1.5 MB', redundancy: 'TRIPLE_RING', desc: 'Dual-ring optical fiber routing network master controller.', status: 'COMPILED', checksum: 'A4EE2CD', signalsIn: ['PhysicalFiberPing'], signalsOut: ['FiberBypassActive'] },
  { id: 'primary_flight_spine', name: 'Primary Flight Spine', category: 'Spine', dal: 'DAL A', footprint: '2.0 MB', redundancy: 'TRIPLE_RING', desc: 'Dedicated physical channel for altitude, pitch, velocity, and power commands.', status: 'COMPILED', checksum: 'C0EE2B8', signalsIn: ['ElevatorDefDeg', 'AileronDefDeg'], signalsOut: ['DirectFBWCommands'] },
  { id: 'mission_airspace_spine', name: 'Mission Airspace Spine', category: 'Spine', dal: 'DAL B', footprint: '3.5 MB', redundancy: 'DUAL', desc: 'Airspace surveillance and tactical situational awareness bus channel.', status: 'COMPILED', checksum: 'FFDE10A', signalsIn: ['ADSBIn', 'RadarTarget'], signalsOut: ['AirspaceSituationMap'] },
  { id: 'diagnostics_health_spine', name: 'Diagnostics & Health Spine', category: 'Spine', dal: 'DAL B', footprint: '4.2 MB', redundancy: 'DUAL', desc: 'Continuous background bite status bus aggregating controller state pings.', status: 'COMPILED', checksum: '31FDE21', signalsIn: ['HeartbeatTick'], signalsOut: ['SystemHealthSummary'] },
  { id: 'emergency_safe_state_spine', name: 'Emergency Safe State Spine', category: 'Spine', dal: 'DAL A', footprint: '0.8 MB', redundancy: 'TRIPLE_RING', desc: 'Hardwired bypass ring triggering ballistic glide and shutdown profiles.', status: 'COMPILED', checksum: 'A9E1E4F', signalsIn: ['HardwareEmergencySwitch'], signalsOut: ['ForcedGlidePathState'] },
  { id: 'redundancy_failover_manager', name: 'Redundancy Failover Manager', category: 'Spine', dal: 'DAL A', footprint: '1.1 MB', redundancy: 'TRIPLE_RING', desc: 'Dynamic watcher which hot-swaps to backup fiber rings when link errors spike.', status: 'COMPILED', checksum: '2EE3194', signalsIn: ['RingLinkErrorRate', 'RxNoCarrier'], signalsOut: ['HotRingSwapCommand'] },
  { id: 'isolation_boundary_manager', name: 'Isolation Boundary Manager', category: 'Spine', dal: 'DAL A', footprint: '1.4 MB', redundancy: 'TRIPLE_RING', desc: 'Memory-mapping barrier preventing lower-DAL modules from mutating DAL-A space.', status: 'COMPILED', checksum: 'C92A13D', signalsIn: ['PageFaultAddr'], signalsOut: ['IllegalAccessVeto'] },

  // 3. Authority Modules
  { id: 'doolittle_authorization_suite', name: 'Doolittle Authorization Suite', category: 'Authority', dal: 'DAL A', footprint: '5.2 MB', redundancy: 'TRIPLE_RING', desc: 'Cryptographic pilot identity registry authorizing manual flight command takeover.', status: 'COMPILED', checksum: '00E4A42', signalsIn: ['OperatorLogin', 'CryptoKeyFingerprint'], signalsOut: ['ActiveOperatorClearance'] },
  { id: 'biometric_command_service', name: 'Biometric Command Service', category: 'Authority', dal: 'DAL A', footprint: '4.8 MB', redundancy: 'DUAL', desc: 'Capacitive grip and pulse analyzer translating biomechanical signatures.', status: 'COMPILED', checksum: 'F73C2C4', signalsIn: ['CapacitiveRaw', 'HeartRateBPM'], signalsOut: ['BiometricGripForceFeedback'] },
  { id: 'captain_central_biometric_surface', name: 'Captain Central Biometric Surface', category: 'Authority', dal: 'DAL A', footprint: '1.2 MB', redundancy: 'TRIPLE_RING', desc: 'Central pilot panel biometric pressure grid and multi-finger reader.', status: 'COMPILED', checksum: 'DDE3291', signalsIn: ['PilotGridTouch'], signalsOut: ['AuthorizedControlTokens'] },
  { id: 'left_commander_biometric_surface', name: 'Left Commander Biometric Surface', category: 'Authority', dal: 'DAL A', footprint: '1.2 MB', redundancy: 'DUAL', desc: 'Left seat side-stick capacitive telemetry feedback sensor interface.', status: 'COMPILED', checksum: '37CD921', signalsIn: ['LeftStickTouch'], signalsOut: ['LeftActiveAuthorizedToken'] },
  { id: 'right_commander_biometric_surface', name: 'Right Commander Biometric Surface', category: 'Authority', dal: 'DAL A', footprint: '1.2 MB', redundancy: 'DUAL', desc: 'Right seat side-stick capacitive telemetry feedback sensor interface.', status: 'COMPILED', checksum: '921FFEC', signalsIn: ['RightStickTouch'], signalsOut: ['RightActiveAuthorizedToken'] },
  { id: 'voice_command_service', name: 'Voice Command Service', category: 'Authority', dal: 'DAL B', footprint: '6.1 MB', redundancy: 'DUAL', desc: 'Secure spectral filter auditing verbal checklist callouts.', status: 'COMPILED', checksum: '312EE34', signalsIn: ['SpectralMicSignal'], signalsOut: ['ParsedVoiceCommandTokens'] },
  { id: 'liveness_presence_service', name: 'Liveness & Presence Service', category: 'Authority', dal: 'DAL A', footprint: '2.3 MB', redundancy: 'TRIPLE_RING', desc: 'Infrared gaze counter verifying active operator visual attention.', status: 'COMPILED', checksum: 'AAEE013', signalsIn: ['GazeVectorRaw', 'PupilDiameter_mm'], signalsOut: ['OperatorLivenessRating'] },
  { id: 'authority_transfer_manager', name: 'Authority Transfer Manager', category: 'Authority', dal: 'DAL A', footprint: '1.1 MB', redundancy: 'TRIPLE_RING', desc: 'Validated handshake sequencer shifting primary controls from Captain to Copilot.', status: 'COMPILED', checksum: 'AA98CCD', signalsIn: ['TransferRequest', 'AcceptHandshake'], signalsOut: ['ActiveControlLeverState'] },
  { id: 'bad_actor_revocation_service', name: 'Bad Actor Revocation Service', category: 'Authority', dal: 'DAL A', footprint: '1.7 MB', redundancy: 'TRIPLE_RING', desc: 'Automatic lockout override triggered if erratic biomechanical patterns indicate operator incapacitation.', status: 'COMPILED', checksum: 'FF92CCE', signalsIn: ['AnomalousPulse', 'ViolentVibrationInput'], signalsOut: ['EmergencyAutonomicGlideUnlock'] },
  { id: 'military_high_authority_gateway', name: 'Military High-Authority Gateway', category: 'Authority', dal: 'DAL B', footprint: '9.4 MB', redundancy: 'DUAL', desc: 'Encrypted Link-16 satellite pipeline for tactical command authorization.', status: 'COMPILED', checksum: '5E2B9EE', signalsIn: ['Link16RadioSignal'], signalsOut: ['TacticalAirwaysUnlock'] },

  // 4. Airspace / Mission Modules
  { id: 'aes_airspace_execution_system', name: 'AES Airspace Execution System', category: 'Airspace / Mission', dal: 'DAL B', footprint: '10.5 MB', redundancy: 'DUAL', desc: 'Active flight hazard monitor mapping physical aircraft into 3D airspace corridors.', status: 'COMPILED', checksum: '3E2B1CC', signalsIn: ['GlobalGPSCoordinates'], signalsOut: ['SafeFlightPathSlices'] },
  { id: 'defense_mode', name: 'Tactical Defense Mode Controller', category: 'Airspace / Mission', dal: 'DAL B', footprint: '18.2 MB', redundancy: 'DUAL', desc: 'Active defense coordination mapping terrain-mask corridors and threats.', status: 'COMPILED', checksum: '4FFDDCD', signalsIn: ['ThreatRadars', 'WaypointList'], signalsOut: ['TacticalAutoSteerVector'] },
  { id: 'nas_mode', name: 'National Airspace (NAS) Mode', category: 'Airspace / Mission', dal: 'DAL B', footprint: '6.4 MB', redundancy: 'DUAL', desc: 'Compliant air-traffic-control transponder router managing standard terminal areas.', status: 'COMPILED', checksum: '11C4FCD', signalsIn: ['SSRInterrogations'], signalsOut: ['ModeSTransmissions'] },
  { id: 'faa_regulator_mode', name: 'FAA Regulator Mode Controller', category: 'Airspace / Mission', dal: 'DAL B', footprint: '4.8 MB', redundancy: 'DUAL', desc: 'Continuous compliance audit logging proving adherence to FAR Part 121.', status: 'COMPILED', checksum: 'FAAC09C', signalsIn: ['FlightPlanSummary'], signalsOut: ['FAR121ComplianceTelemetry'] },
  { id: 'commercial_mode', name: 'Standard Commercial Mode', category: 'Airspace / Mission', dal: 'DAL C', footprint: '5.2 MB', redundancy: 'DUAL', desc: 'Optimized passenger flight profile maximizing aerodynamic comfort and fuel.', status: 'COMPILED', checksum: '54EEB2C', signalsIn: ['TurbulenceIndex'], signalsOut: ['SmoothGlideSlopFactors'] },
  { id: 'warfighter_mode', name: 'Direct Warfighter Mode Controller', category: 'Airspace / Mission', dal: 'DAL B', footprint: '15.5 MB', redundancy: 'TRIPLE_RING', desc: 'High-maneuver mode unlocking structural overload thresholds.', status: 'COMPILED', checksum: '992FECA', signalsIn: ['DefensiveEngagementRequest'], signalsOut: ['OverthrustThresholdCommand'] },
  { id: 'mission_router', name: 'Tactical Mission Router', category: 'Airspace / Mission', dal: 'DAL B', footprint: '8.4 MB', redundancy: 'DUAL', desc: 'Continuous dynamic recalculation of fuel bounds over tactical flightpaths.', status: 'COMPILED', checksum: 'AA9981E', signalsIn: ['RerouteCommands', 'TankFuelVols_lbs'], signalsOut: ['OptimumMachIndex'] },
  { id: 'atc_datalink_interface', name: 'ATC CPDLC Datalink Interface', category: 'Airspace / Mission', dal: 'DAL B', footprint: '4.2 MB', redundancy: 'DUAL', desc: 'Digital air-traffic communication router for real-time clearance uploads.', status: 'COMPILED', checksum: '31F44E7', signalsIn: ['VHFDataLinkA'], signalsOut: ['ClearanceLog'] },
  { id: 'satellite_comms_interface', name: 'Satellite Comms Interface', category: 'Airspace / Mission', dal: 'DAL B', footprint: '11.0 MB', redundancy: 'DUAL', desc: 'COSPAS/Sarsat link manager keeping worldwide control telemetry online.', status: 'COMPILED', checksum: 'CCFEE09', signalsIn: ['L_BandTxCarrier'], signalsOut: ['SatcomSystemAudit'] },
  { id: 'divert_reroute_manager', name: 'Divert & Reroute Manager', category: 'Airspace / Mission', dal: 'DAL B', footprint: '3.6 MB', redundancy: 'DUAL', desc: 'Real-time contingency planner identifying close emergency landing strips.', status: 'COMPILED', checksum: 'AAEECC3', signalsIn: ['AlternateAirportsReady'], signalsOut: ['DivertVectorCommand'] },

  // 5. Primary Flight Modules
  { id: 'engine_power_stage_control', name: 'Engine Power Stage Control', category: 'Primary Flight', dal: 'DAL A', footprint: '3.1 MB', redundancy: 'TRIPLE_RING', desc: 'FADEC interconnect regulating digital throttle fuel sprays directly.', status: 'COMPILED', checksum: '3FFED4C', signalsIn: ['ThrustPercentState', 'CoreN1ExhaustC'], signalsOut: ['EngPowerActuatorIn'] },
  { id: 'flight_surface_authority', name: 'Flight Surface Authority', category: 'Primary Flight', dal: 'DAL A', footprint: '2.5 MB', redundancy: 'TRIPLE_RING', desc: 'Primary fly-by-wire controller converting pilot stick pitches into aileron deflections.', status: 'COMPILED', checksum: 'AA994E1', signalsIn: ['JoystickPitchDeg', 'AileronPitchDeg'], signalsOut: ['DeflectedSurfaceCommand'] },
  { id: 'stabilizer_trim_module', name: 'Stabilizer Trim Module', category: 'Primary Flight', dal: 'DAL A', footprint: '1.4 MB', redundancy: 'TRIPLE_RING', desc: 'Pitch rate stabilizer and autopilot auto-trim offset manager.', status: 'COMPILED', checksum: 'D909CDD', signalsIn: ['IAS_KnotsSpeed', 'PitchGForceRate'], signalsOut: ['ElevatorTrimDegreesServo'] },
  { id: 'flap_module', name: 'Flap & Slat Control Module', category: 'Primary Flight', dal: 'DAL A', footprint: '1.8 MB', redundancy: 'TRIPLE_RING', desc: 'Sequencer preventing flap deployment at speeds exceeding envelope structural limits.', status: 'COMPILED', checksum: 'CCEEAA0', signalsIn: ['DesiredFlapPosIndex', 'Airspeed_KIAS'], signalsOut: ['ActuatorHydOpenFlap'] },
  { id: 'spoiler_speed_brake_module', name: 'Spoiler & Speed Brake Module', category: 'Primary Flight', dal: 'DAL A', footprint: '1.6 MB', redundancy: 'DUAL', desc: 'Lift-dumping spoiler authority balancing left-to-right lateral roll rate.', status: 'COMPILED', checksum: 'BBEE110', signalsIn: ['DecelStickInRatio'], signalsOut: ['SpeedBrakeDeployActuator'] },
  { id: 'rudder_yaw_module', name: 'Rudder & Yaw Control Module', category: 'Primary Flight', dal: 'DAL A', footprint: '1.5 MB', redundancy: 'TRIPLE_RING', desc: 'Yaw-damper component suppressing dynamic Dutch roll cycles.', status: 'COMPILED', checksum: '31FCEED', signalsIn: ['YawRateDegSec'], signalsOut: ['RudderYawServoCommand'] },
  { id: 'elevator_pitch_module', name: 'Elevator & Pitch Control Module', category: 'Primary Flight', dal: 'DAL A', footprint: '1.6 MB', redundancy: 'TRIPLE_RING', desc: 'High-integrity elevator actuator driver guarding against vertical stalls.', status: 'COMPILED', checksum: '48FFCCA', signalsIn: ['AoA_DegPitchAirflow'], signalsOut: ['ElevatorHydraulicThrow'] },
  { id: 'aileron_roll_module', name: 'Aileron & Roll Control Module', category: 'Primary Flight', dal: 'DAL A', footprint: '1.6 MB', redundancy: 'TRIPLE_RING', desc: 'Aileron actuator sync aligning lateral trim dynamics.', status: 'COMPILED', checksum: 'FF9922D', signalsIn: ['RollPositionDeg'], signalsOut: ['AileronActuationVolts'] },
  { id: 'flight_envelope_prediction', name: 'Flight Envelope Prediction', category: 'Primary Flight', dal: 'DAL A', footprint: '4.9 MB', redundancy: 'TRIPLE_RING', desc: 'Predictive neural model mapping instant structural load limits.', status: 'COMPILED', checksum: '3E2B889', signalsIn: ['GForceZLoad', 'AltitudeFt_Raw'], signalsOut: ['EnvelopeBoundaryAlert'] },
  { id: 'autonomy_workflow_engine', name: 'Autonomy Workflow Engine', category: 'Primary Flight', dal: 'DAL B', footprint: '9.2 MB', redundancy: 'DUAL', desc: 'Closed-loop waypoint-following autopilot and search pattern driver.', status: 'COMPILED', checksum: 'CC99BEE', signalsIn: ['NextWaypointXYZ'], signalsOut: ['DesiredFlightDirectorEuler'] },

  // 6. Aircraft State Input Modules
  { id: 'air_data_edge_module', name: 'Air Data Edge Module', category: 'Aircraft State Input', dal: 'DAL A', footprint: '1.1 MB', redundancy: 'TRIPLE_RING', desc: 'Interface capturing Pitot system airspeeds, AoA angle, and air temperatures.', status: 'COMPILED', checksum: 'F73C2EE', signalsIn: ['PitotStaticPressure', 'OATTempC'], signalsOut: ['IAS_KnotsSpeed', 'AirDensity_kgm3'] },
  { id: 'inertial_gnss_module', name: 'Inertial & GNSS Module', category: 'Aircraft State Input', dal: 'DAL A', footprint: '2.4 MB', redundancy: 'TRIPLE_RING', desc: 'Symmetric Kalman filter aligning GPS coordinates and gyro velocities.', status: 'COMPILED', checksum: 'A4EE7BC', signalsIn: ['MEMSAccelerations', 'RawSatelliteCarrier'], signalsOut: ['AlignedEulerRotations', 'InertialSpeedKnots'] },
  { id: 'radar_altimeter_module', name: 'Radar Altimeter Module', category: 'Aircraft State Input', dal: 'DAL A', footprint: '1.5 MB', redundancy: 'DUAL', desc: 'Ground-proximity warning sensor interface tracking actual terrain clearance.', status: 'COMPILED', checksum: '84BEE0F', signalsIn: ['GHzECHO_ReturnMs'], signalsOut: ['TerrainClearanceHeight_Ft'] },
  { id: 'navigation_radio_module', name: 'Navigation Radio Module', category: 'Aircraft State Input', dal: 'DAL B', footprint: '3.1 MB', redundancy: 'DUAL', desc: 'Receiver processing ILS beams and VOR navigation frequencies.', status: 'COMPILED', checksum: '31FDEC4', signalsIn: ['VORBeacon115MHz'], signalsOut: ['RadialDegreesToStation'] },
  { id: 'engine_fuel_sensor_module', name: 'Engine Fuel Sensor Module', category: 'Aircraft State Input', dal: 'DAL A', footprint: '1.0 MB', redundancy: 'DUAL', desc: 'Fuel flow rate sensor validating tank volumes and densities.', status: 'COMPILED', checksum: 'AA998EE', signalsIn: ['FuelTankFloatAnalog'], signalsOut: ['UsableFuelVolume_Lbs'] },
  { id: 'wheel_pressure_sensor_module', name: 'Wheel Pressure Sensor Module', category: 'Aircraft State Input', dal: 'DAL B', footprint: '0.8 MB', redundancy: 'DUAL', desc: 'Landing gear tire pressure and brake temperature monitor.', status: 'COMPILED', checksum: '31FDDDE', signalsIn: ['TirePiezoPressure'], signalsOut: ['TireTempCAlert'] },
  { id: 'payload_floor_sensor_module', name: 'Payload Floor Sensor Module', category: 'Aircraft State Input', dal: 'DAL C', footprint: '1.4 MB', redundancy: 'SINGLE', desc: 'Cargo weight floor transducer matrix verifying center of gravity boundaries.', status: 'COMPILED', checksum: 'AAEECC0', signalsIn: ['FloorRibStrainArray'], signalsOut: ['PayloadCenterGravityOffset'] },
  { id: 'structural_load_sensor_module', name: 'Structural Load Sensor Module', category: 'Aircraft State Input', dal: 'DAL B', footprint: '2.1 MB', redundancy: 'DUAL', desc: 'Wing spark and bulkhead strain gauges monitoring material fatigue.', status: 'COMPILED', checksum: 'FF92CE0', signalsIn: ['WingSparkFoilV'], signalsOut: ['BulkheadStructuralStressPercent'] },
  { id: 'vibration_sensor_module', name: 'Vibration Sensor Module', category: 'Aircraft State Input', dal: 'DAL B', footprint: '1.6 MB', redundancy: 'DUAL', desc: 'Engine rotor and gearbox acoustic sensors signaling mechanical bearing wear.', status: 'COMPILED', checksum: '31FE12C', signalsIn: ['GearboxVibrationAudio_kHz'], signalsOut: ['AcousticFatigueWarning'] },
  { id: 'temperature_heat_sensor_module', name: 'Temperature Heat Sensor Module', category: 'Aircraft State Input', dal: 'DAL A', footprint: '1.2 MB', redundancy: 'DUAL', desc: 'Avionics compartment temperature sensors preventing structural computer damage.', status: 'COMPILED', checksum: 'AAEE55D', signalsIn: ['AftThermocouple_V'], signalsOut: ['AvionicsCoreTempC'] },

  // 7. Aircraft Effectors / Utilities Modules
  { id: 'engine_edge_controller', name: 'Engine Edge Controller Proxy', category: 'Aircraft Effectors / Utilities', dal: 'DAL A', footprint: '2.2 MB', redundancy: 'TRIPLE_RING', desc: 'Dual-channel FADEC governor proxy managing engine thrust valves.', status: 'COMPILED', checksum: 'A4EEBBB', signalsIn: ['DesiredThrustPercent'], signalsOut: ['FADECTargetThrustSprays'] },
  { id: 'flight_surface_edge_controller', name: 'Flight Surface Edge Controller', category: 'Aircraft Effectors / Utilities', dal: 'DAL A', footprint: '2.5 MB', redundancy: 'TRIPLE_RING', desc: 'Interface regulating hydraulic pressure valves on primary control flaps.', status: 'COMPILED', checksum: 'FFDE101', signalsIn: ['SurfaceCommandArray'], signalsOut: ['PistonMicroPositions'] },
  { id: 'landing_gear_module', name: 'Landing Gear Module', category: 'Aircraft Effectors / Utilities', dal: 'DAL A', footprint: '1.8 MB', redundancy: 'DUAL', desc: 'Solenoid solenoid controller extending wheels under flight limits.', status: 'COMPILED', checksum: '2EE33BB', signalsIn: ['LeverLowerCommand'], signalsOut: ['ExtendSolenoidSignal'] },
  { id: 'braking_module', name: 'Anti-Skid Braking Module', category: 'Aircraft Effectors / Utilities', dal: 'DAL A', footprint: '1.6 MB', redundancy: 'DUAL', desc: 'Anti-lock braking system manager maximizing ground control decelerations.', status: 'COMPILED', checksum: 'FFDEEBC', signalsIn: ['WheelRPMReading'], signalsOut: ['PulsedHydraulicBrakeValves'] },
  { id: 'hydraulic_system_module', name: 'Hydraulic System Module', category: 'Aircraft Effectors / Utilities', dal: 'DAL A', footprint: '2.0 MB', redundancy: 'DUAL', desc: 'Physical pump dispatcher monitoring fluid temperatures and emergency accumulators.', status: 'COMPILED', checksum: '12FDEBA', signalsIn: ['ReservoirFluidLevel'], signalsOut: ['EnginePumpsSolenoids'] },
  { id: 'electrical_system_module', name: 'Electrical System Module', category: 'Aircraft Effectors / Utilities', dal: 'DAL A', footprint: '2.5 MB', redundancy: 'TRIPLE_RING', desc: 'Power distribution manager switching battery backups and engine dynamos.', status: 'COMPILED', checksum: 'CCFFA12', signalsIn: ['AmperesLoadAmp', 'GeneratorStatus'], signalsOut: ['BusContactorCommands'] },
  { id: 'environmental_system_module', name: 'Environmental System Module', category: 'Aircraft Effectors / Utilities', dal: 'DAL C', footprint: '3.1 MB', redundancy: 'SINGLE', desc: 'Cabin pressure and cockpit heating controller.', status: 'COMPILED', checksum: 'AAEECC4', signalsIn: ['DialCabinTempIndex'], signalsOut: ['BleedAftFlapsSolenoid'] },
  { id: 'fuel_system_module', name: 'Fuel Management System Module', category: 'Aircraft Effectors / Utilities', dal: 'DAL B', footprint: '2.8 MB', redundancy: 'DUAL', desc: 'Tank pump sequencer and dynamic fuel weight balancer.', status: 'COMPILED', checksum: 'FFCCA21', signalsIn: ['DynamicRollAxisDeflection'], signalsOut: ['CrossfeedValvesSolenoid'] },
  { id: 'cargo_ramp_module', name: 'Cargo Ramp Actuator Module', category: 'Aircraft Effectors / Utilities', dal: 'DAL C', footprint: '1.5 MB', redundancy: 'SINGLE', desc: 'Cargo ramp deployment safety actuator inhibited during aircraft motion.', status: 'COMPILED', checksum: 'FF92CE4', signalsIn: ['CargoRampToggleSwitch'], signalsOut: ['HydraulicRampArmCommand'] },
  { id: 'cargo_door_module', name: 'Cargo Door Lock Module', category: 'Aircraft Effectors / Utilities', dal: 'DAL B', footprint: '1.3 MB', redundancy: 'DUAL', desc: 'Safety locks ensuring full fuselage enclosure prior to altitude ascent.', status: 'COMPILED', checksum: '992FECE', signalsIn: ['CabPressurizedRating'], signalsOut: ['ForcedDeadboltLatchLock'] },
  { id: 'emergency_power_module', name: 'Emergency Power Module (RAT)', category: 'Aircraft Effectors / Utilities', dal: 'DAL A', footprint: '0.9 MB', redundancy: 'TRIPLE_RING', desc: 'Ram Air Turbine deployer providing hydraulics during full electrical outages.', status: 'COMPILED', checksum: 'AAEECC9', signalsIn: ['ZeroVoltsMainAcBus'], signalsOut: ['DeployRATAirturbineSwitch'] },

  // 8. Digital Twin / Game Engine Modules
  { id: 'digital_twin_runtime', name: 'Digital Twin Runtime Engine', category: 'Digital Twin / Game Engine', dal: 'DAL B', footprint: '18.4 MB', redundancy: 'DUAL', desc: 'Real-time shadow state space model tracking continuous structural deformations.', status: 'COMPILED', checksum: 'FEEC984', signalsIn: ['ContinuousActuatorPositions'], signalsOut: ['DigitalPredictionMap'] },
  { id: 'aircraft_3d_model_framework', name: 'Aircraft 3D Model Framework', category: 'Digital Twin / Game Engine', dal: 'DAL C', footprint: '24.1 MB', redundancy: 'SINGLE', desc: '3D structural renderer drawing structural stress points in the GUI.', status: 'COMPILED', checksum: 'FFAA92C', signalsIn: ['StrainGaugeMatrix'], signalsOut: ['ColorMapped3DRendering'] },
  { id: 'physics_state_manager', name: 'Avionics Physics State Manager', category: 'Digital Twin / Game Engine', dal: 'DAL B', footprint: '8.4 MB', redundancy: 'DUAL', desc: 'Mathematical engine tracking instantaneous moments of inertia.', status: 'COMPILED', checksum: 'EECA284', signalsIn: ['ThrottleCommands', 'RotaryEulerG'], signalsOut: ['VirtualAeroMomentsForces'] },
  { id: 'payload_cg_simulation', name: 'Payload & CG Simulation', category: 'Digital Twin / Game Engine', dal: 'DAL C', footprint: '4.2 MB', redundancy: 'SINGLE', desc: 'Dynamic center of gravity slider simulator calculating real-time pitch offsets.', status: 'COMPILED', checksum: 'CC99BEE', signalsIn: ['VirtualWheelWeightsLbs'], signalsOut: ['CG_PositionPercentChord'] },
  { id: 'runway_simulation', name: 'Runway Flightpath Simulation', category: 'Digital Twin / Game Engine', dal: 'DAL C', footprint: '9.0 MB', redundancy: 'SINGLE', desc: 'Virtual ground-effect drag and friction coefficients calculator.', status: 'COMPILED', checksum: 'FFAABB9', signalsIn: ['TireRollingV_Knots'], signalsOut: ['VirtualFrictionalDragCoef'] },
  { id: 'weather_wind_simulation', name: 'Weather & Shear Simulation', category: 'Digital Twin / Game Engine', dal: 'DAL B', footprint: '6.5 MB', redundancy: 'DUAL', desc: 'Stochastic wind shear and microburst vector generator.', status: 'COMPILED', checksum: 'FF92CE7', signalsIn: ['AltFtForWindCalculations'], signalsOut: ['AerodynamicWindShearM_S'] },
  { id: 'dirt_sand_contamination_simulation', name: 'Rotor Contamination Simulator', category: 'Digital Twin / Game Engine', dal: 'DAL C', footprint: '5.1 MB', redundancy: 'SINGLE', desc: 'Simulated dust, dirt, and sand composite wear calculation.', status: 'COMPILED', checksum: 'CCEE881', signalsIn: ['SandFowlExposure_ppm'], signalsOut: ['ComponentWearIndexFactor'] },
  { id: 'engine_stress_simulation', name: 'Engine Stress Simulation', category: 'Digital Twin / Game Engine', dal: 'DAL B', footprint: '4.8 MB', redundancy: 'DUAL', desc: 'Virtually simulating thermo-mechanical fatigue over continuous flight-hours.', status: 'COMPILED', checksum: 'A9E1983', signalsIn: ['CumulativeExhaustTempFactor'], signalsOut: ['TurbineFatigueRatingPercent'] },
  { id: 'flap_stabilizer_stress_simulation', name: 'Flap Stabilizer Stress Sim', category: 'Digital Twin / Game Engine', dal: 'DAL B', footprint: '3.6 MB', redundancy: 'DUAL', desc: 'Virtual aerodynamic flutter stress calculations on wings.', status: 'COMPILED', checksum: 'FFAAEEC', signalsIn: ['ExtremeStallAoADeg'], signalsOut: ['StructuralTorsionMoments_kNm'] },
  { id: 'landing_gear_stress_simulation', name: 'Landing Gear Stress Sim', category: 'Digital Twin / Game Engine', dal: 'DAL C', footprint: '3.8 MB', redundancy: 'SINGLE', desc: 'Tire deceleration dynamic loading simulation.', status: 'COMPILED', checksum: 'CCFFA33', signalsIn: ['LandingThrustSink_M_S'], signalsOut: ['ImpactShearMaxForce_kN'] },
  { id: 'brake_heat_simulation', name: 'Brake Heat & Cooling Sim', category: 'Digital Twin / Game Engine', dal: 'DAL B', footprint: '2.5 MB', redundancy: 'DUAL', desc: 'Real-time kinetic friction heating and convection thermal model.', status: 'COMPILED', checksum: '9EFF4E3', signalsIn: ['FrictionBrakingWatts'], signalsOut: ['SimulatedPadTempC'] },
  { id: 'mismatch_detection_engine', name: 'Sensor Mismatch Detection Engine', category: 'Digital Twin / Game Engine', dal: 'DAL A', footprint: '2.1 MB', redundancy: 'TRIPLE_RING', desc: 'Voter logic checking real sensors against digital twin mathematical shadow states.', status: 'COMPILED', checksum: 'CC99EE0', signalsIn: ['ActualRudderSensorDeg', 'DigitalRudderAngleDeg'], signalsOut: ['DeflectionMismatchFlag'] },
  { id: 'scenario_playback_engine', name: 'Scenario Playback Engine', category: 'Digital Twin / Game Engine', dal: 'DAL C', footprint: '14.2 MB', redundancy: 'SINGLE', desc: 'Replays historical flight data recorder files for offline diagnostics.', status: 'COMPILED', checksum: 'FFAACCD', signalsIn: ['FlashSDFileLocation'], signalsOut: ['SynchronizedSensorTapes'] },
  { id: 'unity_adapter', name: 'Unity 3D Engine Adapter', category: 'Digital Twin / Game Engine', dal: 'DAL D', footprint: '22.0 MB', redundancy: 'SINGLE', desc: 'External graphics stream bridge enabling telemetry visualizations.', status: 'COMPILED', checksum: 'EEFF001', signalsIn: ['FlightMatricesXYZ'], signalsOut: ['DirectWebSocketRawFrame'] },
  { id: 'unreal_adapter', name: 'Unreal Engine 5 Adapter', category: 'Digital Twin / Game Engine', dal: 'DAL D', footprint: '35.4 MB', redundancy: 'SINGLE', desc: 'Alternative high-fidelity rendering pipeline connector.', status: 'COMPILED', checksum: 'CC99CCA', signalsIn: ['RawGripDataVector'], signalsOut: ['GripHapticRenderPayload'] },
  { id: 'godot_adapter', name: 'Godot Engine Adapter', category: 'Digital Twin / Game Engine', dal: 'DAL D', footprint: '11.2 MB', redundancy: 'SINGLE', desc: 'Lightweight local 3D rendering pipeline web-gl framework.', status: 'COMPILED', checksum: '992FECA', signalsIn: ['SimpleCoordinateEuler'], signalsOut: ['RenderCanvas3DFrame'] },

  // 9. Camera / Perception Modules
  { id: 'geospatial_camera_matrix', name: 'Geospatial Camera Matrix', category: 'Camera / Perception', dal: 'DAL B', footprint: '15.4 MB', redundancy: 'DUAL', desc: 'Orchestrator syncing GPS locations to external gimbaled optics.', status: 'COMPILED', checksum: '9EFF110', signalsIn: ['CurrentLatLonAlt', 'PanTiltCommand'], signalsOut: ['OpticalTargetHeadingDegrees'] },
  { id: 'wing_surface_camera_module', name: 'Wing Surface Camera Module', category: 'Camera / Perception', dal: 'DAL B', footprint: '8.2 MB', redundancy: 'DUAL', desc: 'High-speed optic checking flaps and lift panels for ice sheets.', status: 'COMPILED', checksum: 'CC99CCD', signalsIn: ['InfraredFlashControl'], signalsOut: ['WingIceFidelityDecimal'] },
  { id: 'stabilizer_camera_module', name: 'Stabilizer Camera Module', category: 'Camera / Perception', dal: 'DAL B', footprint: '7.8 MB', redundancy: 'DUAL', desc: 'Tail-mounted visual feed inspecting stabilizer elevator trims.', status: 'COMPILED', checksum: 'EEA9983', signalsIn: ['UpperEmpennageRawFrame'], signalsOut: ['ElevatorTravelFidelityIndex'] },
  { id: 'landing_gear_camera_module', name: 'Landing Gear Camera Module', category: 'Camera / Perception', dal: 'DAL B', footprint: '8.5 MB', redundancy: 'DUAL', desc: 'Ventral optic confirming landing gear full locks under emergency extension.', status: 'COMPILED', checksum: 'CCEEFFA', signalsIn: ['LockSensorVoltReading'], signalsOut: ['LandingGearEnclosureVerify'] },
  { id: 'engine_area_camera_module', name: 'Engine Nacelle Camera Module', category: 'Camera / Perception', dal: 'DAL B', footprint: '9.2 MB', redundancy: 'DUAL', desc: 'Active camera watching engine exhaust cowls for structural debris.', status: 'COMPILED', checksum: '9EFF9EE', signalsIn: ['RotorIntakeRawFrame'], signalsOut: ['IntakeDebrisThreatRating'] },
  { id: 'cargo_bay_camera_module', name: 'Cargo Bay Camera Module', category: 'Camera / Perception', dal: 'DAL C', footprint: '6.1 MB', redundancy: 'SINGLE', desc: 'Interior camera detecting load shifting or movement during flights.', status: 'COMPILED', checksum: '8F2BCE9', signalsIn: ['InteriorCargoFoilFrame'], signalsOut: ['ShiftSensingIndexRating'] },
  { id: 'runway_object_detection', name: 'Runway Object Detection (AI)', category: 'Camera / Perception', dal: 'DAL B', footprint: '18.5 MB', redundancy: 'DUAL', desc: 'Tensorflow-powered object detection labeling runway debris or vehicles.', status: 'COMPILED', checksum: 'EEF1FFC', signalsIn: ['VentralForwardAOVFrame'], signalsOut: ['LabelDebrisHazardLevel'] },
  { id: 'ground_vehicle_detection', name: 'Ground Vehicle Detection (AI)', category: 'Camera / Perception', dal: 'DAL B', footprint: '12.4 MB', redundancy: 'DUAL', desc: 'Identifies airport service trucks and cargo towers during taxi protocols.', status: 'COMPILED', checksum: 'CCEE12B', signalsIn: ['AirportGroundWebcam'], signalsOut: ['SafetyVehicleCoordinates'] },
  { id: 'camera_confidence_engine', name: 'Camera Optical Confidence Engine', category: 'Camera / Perception', dal: 'DAL B', footprint: '4.6 MB', redundancy: 'DUAL', desc: 'Calculates structural pixel fidelity under severe lens dirt or lens flare.', status: 'COMPILED', checksum: '88BEEFC', signalsIn: ['OpticsLightSensorA'], signalsOut: ['GlareFaintnessIndexRating'] },
  { id: 'visual_mismatch_detector', name: 'Visual Mismatch Detector', category: 'Camera / Perception', dal: 'DAL B', footprint: '11.0 MB', redundancy: 'DUAL', desc: 'Cross-audits visual object labels against radar and navigation radios.', status: 'COMPILED', checksum: 'FF92CEB', signalsIn: ['VisualLabelMatrix', 'InstrumentBeaconPitch'], signalsOut: ['InstrumentVisualMismatchFlag'] }
];

type ModuleTab = 
  | 'aerospace_module_registry'
  | 'engineering_diagnostics'
  | 'built_in_test_manager'
  | 'preflight_stress_test_manager'
  | 'postflight_maintenance_download'
  | 'fault_history_manager'
  | 'trend_analysis_module'
  | 'predictive_maintenance_module'
  | 'edge_controller_health_registry'
  | 'digital_twin_mismatch_registry'
  | 'maintenance_work_order_generator';

interface FaultRecord {
  id: string;
  timestamp: string;
  component: string;
  errorCode: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  status: 'ACTIVE' | 'RESOLVED' | 'INHIBITED';
}

export const EngineeringDiagnosticsConsole: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ModuleTab>('aerospace_module_registry');
  const [probeLog, setProbeLog] = useState<string[]>(['Telemetry core initialized.', 'System bus bound to Port 3000.', 'No persistent error flags raised.']);
  const [isInjecting, setIsInjecting] = useState(false);

  // States for Aerospace Module Registry & Compiler
  const [aerospaceModules, setAerospaceModules] = useState<AerospaceModule[]>(INITIAL_AEROSPACE_MODULES);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('ALL');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('ALL');
  const [selectedModuleId, setSelectedModuleId] = useState<string>('shakespeare_os_core');
  const [compilerStatus, setCompilerStatus] = useState<'IDLE' | 'COMPILING' | 'COMPLETE'>('IDLE');
  const [compilerProgress, setCompilerProgress] = useState<number>(0);
  const [compileLog, setCompileLog] = useState<string[]>(['Compiler core standing by.', 'All 9 micro-kernels ready for hot rebuilds.']);
  
  // Built in test manager state
  const [bitProgress, setBitProgress] = useState(0);
  const [bitPhase, setBitPhase] = useState<'STANDBY' | 'PBIT' | 'IBIT' | 'CBIT' | 'COMPLETE'>('STANDBY');
  const [bitResults, setBitResults] = useState<{name: string, status: 'PASS' | 'FAIL' | 'PENDING', val: string}[]>([
    { name: 'NPU-01 Core Clock Align', status: 'PENDING', val: '--' },
    { name: 'Fiber Spine Integrity Link', status: 'PENDING', val: '--' },
    { name: 'MEMS Gyro Z-Axis Bias', status: 'PENDING', val: '--' },
    { name: 'Actuator Control Feedback', status: 'PENDING', val: '--' },
    { name: 'Aerodynamic Envelope Limiter', status: 'PENDING', val: '--' },
  ]);

  // Preflight Stress state
  const [stressFactor, setStressFactor] = useState(1.0);
  const [vibrationHz, setVibrationHz] = useState(12);
  const [surfaceFlutter, setSurfaceFlutter] = useState(0.04);
  const [stressData, setStressData] = useState<{time: number, actual: number, limit: number}[]>([]);

  // Postflight maintenance download state
  const [downloadProgress, setDownloadProgress] = useState(-1);
  const [downloadLog, setDownloadLog] = useState<string[]>([]);
  const [exportedData, setExportedData] = useState<string>('');

  // Fault history state
  const [faultLogs, setFaultLogs] = useState<FaultRecord[]>([
    { id: 'FLT-1102', timestamp: '2026-06-18 10:15:30', component: 'Primary Actuator Left Aileron', errorCode: 'ACT_HYD_PRESS_WARN', severity: 'HIGH', description: 'Hydraulic flow pressure drop transient on extreme control throw.', status: 'INHIBITED' },
    { id: 'FLT-0984', timestamp: '2026-06-18 10:45:11', component: 'Starboard Outer NPU Node', errorCode: 'NPU_WARN_THERMAL_SHIELD', severity: 'MEDIUM', description: 'Thermal envelope reached 39.5°C threshold under load test.', status: 'ACTIVE' },
    { id: 'FLT-0130', timestamp: '2026-06-18 11:20:00', component: 'Inertial Navigation Unit (INU)', errorCode: 'INU_HEADING_DRIFT_COMP', severity: 'LOW', description: 'Kalman filter heading compensation correction successfully applied.', status: 'RESOLVED' },
    { id: 'FLT-4819', timestamp: '2026-06-18 12:02:44', component: 'Primary Pitot Assembly 1', errorCode: 'PITOT_STATIC_ICE_INHIBIT', severity: 'CRITICAL', description: 'Static port heater current limit exceeded. Secondary static backup fully engaged.', status: 'ACTIVE' },
  ]);
  const [faultFilter, setFaultFilter] = useState<'ALL' | 'CRITICAL' | 'ACTIVE'>('ALL');

  // Trend analysis state
  const [fatigueTrend, setFatigueTrend] = useState<{flight: string, wingFatigue: number, tailFatigue: number, avgG: number}[]>([]);

  // Predictive maintenance state
  const [humidity, setHumidity] = useState(45);
  const [saltExposure, setSaltExposure] = useState(15);
  const [predictedRulHours, setPredictedRulHours] = useState(4820);

  // Edge controllers state
  const [edgeReg, setEdgeReg] = useState([
    { id: 'ctrl-sb-outer', name: 'Starboard Outer NPU', voltage: 12.04, tempC: 38.6, workload: 0.42, warning: false, fallback: false },
    { id: 'ctrl-sb-inner', name: 'Starboard Inner NPU', voltage: 11.98, tempC: 36.1, workload: 0.31, warning: false, fallback: false },
    { id: 'ctrl-pt-outer', name: 'Port Outer NPU', voltage: 12.11, tempC: 44.5, workload: 0.78, warning: true, fallback: false },
    { id: 'ctrl-pt-inner', name: 'Port Inner NPU', voltage: 12.01, tempC: 35.8, workload: 0.28, warning: false, fallback: false },
  ]);

  // Digital twin mismatch state
  const [twinMismatches, setTwinMismatches] = useState<{id: string, sensor: string, realValue: number, twinValue: number, delta: number, status: 'NOMINAL' | 'MISMATCH' | 'HIGH_DRIFT'}[]>([
    { id: 'MIS-1', sensor: 'Yaw-Axis Gyro Drift', realValue: 245.50, twinValue: 245.52, delta: 0.02, status: 'NOMINAL' },
    { id: 'MIS-2', sensor: 'Angle of Attack (AoA) Potentiometer', realValue: 3.42, twinValue: 3.20, delta: 0.22, status: 'MISMATCH' },
    { id: 'MIS-3', sensor: 'Static Port Alt Meter Ft', realValue: 28420.0, twinValue: 28400.0, delta: 20.00, status: 'NOMINAL' },
    { id: 'MIS-4', sensor: 'Elevator Trim Position Degrees', realValue: -1.24, twinValue: -0.82, delta: 0.42, status: 'HIGH_DRIFT' },
  ]);

  // Maintenance work order status
  const [maintTechId, setMaintTechId] = useState('TECH-4091A');
  const [maintScope, setMaintScope] = useState('NPU Starboard Probe and Pitot Ice Inhibitor Replacement');
  const [maintSeverity, setMaintSeverity] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('HIGH');
  const [orderHash, setOrderHash] = useState('');

  // Pre-populate trend data
  useEffect(() => {
    const data = [];
    for (let i = 1; i <= 15; i++) {
      data.push({
        flight: `AF-C17-${100 + i}`,
        wingFatigue: parseFloat((5.1 + i * 0.42 + Math.sin(i) * 0.5).toFixed(2)),
        tailFatigue: parseFloat((2.5 + i * 0.21 + Math.cos(i) * 0.3).toFixed(2)),
        avgG: parseFloat((1.02 + Math.random() * 0.15).toFixed(3)),
      });
    }
    setFatigueTrend(data);

    // Initial stress data
    const stress = [];
    for (let i = 0; i < 20; i++) {
      stress.push({
        time: i,
        actual: 40 + Math.sin(i / 1.5) * 10 + Math.random() * 5,
        limit: 85
      });
    }
    setStressData(stress);
  }, []);

  // Simulating real-time drift changes
  useEffect(() => {
    const timer = setInterval(() => {
      setTwinMismatches(prev => prev.map(m => {
        const drift = (Math.random() - 0.5) * 0.05;
        const newVal = parseFloat((m.realValue + drift).toFixed(2));
        const currentDelta = Math.abs(newVal - m.twinValue);
        let stat: 'NOMINAL' | 'MISMATCH' | 'HIGH_DRIFT' = 'NOMINAL';
        if (currentDelta > 0.35) {
          stat = 'HIGH_DRIFT';
        } else if (currentDelta > 0.15) {
          stat = 'MISMATCH';
        }
        return {
          ...m,
          realValue: newVal,
          delta: parseFloat(currentDelta.toFixed(3)),
          status: stat
        };
      }));

      // Update temperature and load transients for edge controller regist
      setEdgeReg(prev => prev.map(c => {
        const temperatureDrift = (Math.random() - 0.5) * 0.6;
        const workloadDrift = (Math.random() - 0.5) * 0.08;
        const newTemp = parseFloat(Math.min(95, Math.max(30, c.tempC + temperatureDrift)).toFixed(1));
        const newWorkload = parseFloat(Math.min(1.0, Math.max(0.05, c.workload + workloadDrift)).toFixed(2));
        return {
          ...c,
          tempC: newTemp,
          workload: newWorkload,
          warning: newTemp > 45 || newWorkload > 0.85
        };
      }));
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  // Trigger bus probe injection
  const handleInjectProbe = () => {
    setIsInjecting(true);
    setProbeLog(p => [...p, `Initializing bus continuity ping sequence...`]);
    setTimeout(() => {
      const responses = [
        'ADDR [0x4F09] -> fbCore module responded: SATISFACTORY',
        'ADDR [0x5E2B] -> biomeGate module responded: SATISFACTORY',
        'ADDR [0x1121] -> spineFiber_01 ring latency: 0.14ms (OPTIMAL)',
        'ADDR [0xFF0C] -> commandIntentBuffer response: DEVIATION 0.00%',
        'Diagnostic continuity probe verification complete. Loop stable.'
      ];
      setProbeLog(p => [...p, ...responses]);
      setIsInjecting(false);
    }, 850);
  };

  // Run IBIT Test Manager
  const handleRunBuiltInTests = () => {
    setBitProgress(0);
    setBitPhase('IBIT');
    setBitResults(r => r.map(x => ({ ...x, status: 'PENDING', val: 'RUNNING' })));

    let currentStep = 0;
    const testNames = ['NPU-01 Core Clock Align', 'Fiber Spine Integrity Link', 'MEMS Gyro Z-Axis Bias', 'Actuator Control Feedback', 'Aerodynamic Envelope Limiter'];
    
    const interval = setInterval(() => {
      currentStep++;
      setBitProgress(currentStep * 20);

      setBitResults(prev => prev.map((item, idx) => {
        if (idx < currentStep) {
          return {
            ...item,
            status: Math.random() > 0.05 ? 'PASS' : 'FAIL',
            val: Math.random() > 0.05 ? '100% Match' : 'Bias Drift Out'
          };
        }
        return item;
      }));

      if (currentStep >= 5) {
        clearInterval(interval);
        setBitPhase('COMPLETE');
      }
    }, 600);
  };

  // Real-time Stress Factor Modulator
  const handleModulateStress = (value: number) => {
    setStressFactor(value);
    setVibrationHz(Math.round(12 * value));
    setSurfaceFlutter(parseFloat((0.04 * value).toFixed(3)));

    // update stress chart
    setStressData(prev => {
      const next = prev.slice(5);
      for (let i = 0; i < 5; i++) {
        next.push({
          time: Date.now() + i,
          actual: parseFloat((value * 42 + Math.sin(i) * 12 + Math.random() * 8).toFixed(1)),
          limit: 85
        });
      }
      return next;
    });
  };

  // Postflight download sequence
  const handlePostflightDownload = () => {
    setDownloadProgress(0);
    setDownloadLog(['Handshaking with BlackBox memory array...', 'Establishing 10Gbps serial optical downlink...']);
    
    let chunk = 0;
    const logs = [
      'Reading Block #01-100: Flight Data Envelope CVO-3 validated.',
      'Decrypting cockpit voice transcript logs...',
      'Checksum verify block 0xEE441FF -> PASSED.',
      'Parsing actuator structural deviations logs over Travis sector flight path.',
      'Assembling operational metrics profile... SUCCESS.',
    ];

    const intv = setInterval(() => {
      chunk += 25;
      setDownloadProgress(chunk);
      setDownloadLog(prev => [...prev, logs[chunk / 25 - 1] || 'Transferring chunks...']);

      if (chunk >= 100) {
        clearInterval(intv);
        setExportedData(JSON.stringify({
          downloadIdentity: "FLIGHT-DOWN-C1701-AF102",
          originatingTail: "AF-C1701",
          missionRoute: "KSUU_TRAVIS_AFB_TACTICAL_WAV",
          downloadTime: new Date().toISOString(),
          metricsExtracted: {
            totalFrames: 194480,
            recordedDurationHours: 4.82,
            peakGForce: 2.15,
            averageAoA: 3.84,
            structuralMismatchScore: 0.038
          },
          faultCountRaised: faultLogs.length,
          integrityCheck: "SHA256:4ea99fb02c11ee3"
        }, null, 2));
      }
    }, 500);
  };

  // Toggle faults
  const toggleFaultStatus = (id: string) => {
    setFaultLogs(prev => prev.map(f => {
      if (f.id === id) {
        const nextStatus: 'ACTIVE' | 'RESOLVED' | 'INHIBITED' = 
          f.status === 'ACTIVE' ? 'RESOLVED' : f.status === 'RESOLVED' ? 'INHIBITED' : 'ACTIVE';
        return { ...f, status: nextStatus };
      }
      return f;
    }));
  };

  // Calculate predicted remaining structural life hours
  useEffect(() => {
    // A simplified mechanical corrosion estimate
    // base life is 6000 hours, degraded by high humidity and salt exposure coef
    const humFactor = (humidity - 40) * 12;
    const saltFactor = (saltExposure - 10) * 55;
    const computed = Math.max(120, Math.round(5200 - humFactor - saltFactor));
    setPredictedRulHours(computed);
  }, [humidity, saltExposure]);

  // Work order signature hash generator
  const handleGenerateWorkOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const tokenMaterials = `${maintTechId}|${maintScope}|${maintSeverity}|${Date.now()}`;
    // Simple mock signature token
    const mockHashLabel = `WORK-ORD-[${maintSeverity}]-SHA256:${Array.from({length: 16}, () => Math.floor(Math.random()*16).toString(16)).join('')}`;
    setOrderHash(mockHashLabel);
  };

  // Handlers for Aerospace Module Registry
  const handleCompileAerospaceModules = () => {
    if (compilerStatus === 'COMPILING') return;
    setCompilerStatus('COMPILING');
    setCompilerProgress(0);
    setCompileLog(['Initializing Shakespeare OS compiler...', 'Mounting secure compartmentalized seL4 directories...', 'Scanning 9 aerospace segments...']);

    const compileSteps = [
      { p: 12, log: 'Compiling Foundation: shakespeare_os_core microkernel linked successfully (DAL-A).' },
      { p: 25, log: 'Compiling Spine Segments: primary_flight_spine & redundancy_failover_manager maps verified.' },
      { p: 40, log: 'Validating Authority Matrix: doolittle_authorization_suite secure crypto hashes loaded.' },
      { p: 55, log: 'Assembling Airspace: aes_airspace_execution_system terrain tables integrated.' },
      { p: 70, log: 'Testing Primary Flight Rules: elevator_pitch_module wing deflection predictive limits compiled.' },
      { p: 85, log: 'Binding Effects & Perceive Cameras: ground_vehicle_detection tensorflow confidence threshold bound.' },
      { p: 100, log: 'All 95 target modules successfully compiled. DAL-A compliance checklist signed.' }
    ];

    let currentStepIdx = 0;
    const interval = setInterval(() => {
      setCompilerProgress(prev => {
        const nextProgress = prev + 5;
        const currentMilestone = compileSteps[currentStepIdx];
        if (currentMilestone && nextProgress >= currentMilestone.p) {
          setCompileLog(log => [...log, currentMilestone.log]);
          currentStepIdx++;
        }
        if (nextProgress >= 100) {
          clearInterval(interval);
          setCompilerStatus('COMPLETE');
          // Repair broken/degraded modules back to compiled
          setAerospaceModules(prevMods => prevMods.map(m => {
            if (m.status === 'ERROR' || m.status === 'DEGRADED') {
              return { ...m, status: 'COMPILED' };
            }
            return m;
          }));
          return 100;
        }
        return nextProgress;
      });
    }, 150);
  };

  const toggleModuleFault = (modId: string) => {
    setAerospaceModules(prev => prev.map(m => {
      if (m.id === modId) {
        const isError = m.status === 'ERROR';
        const nextStatus = isError ? 'COMPILED' : 'ERROR';
        
        if (nextStatus === 'ERROR') {
          // Push a dynamic fault directly to faultLogs state
          const newFault: FaultRecord = {
            id: `REG-FLT-${Math.floor(1000 + Math.random() * 9000)}`,
            timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
            component: m.name,
            errorCode: `${m.id.toUpperCase()}_FAULT_INJECT`,
            severity: m.dal === 'DAL A' ? 'CRITICAL' : 'HIGH',
            description: `MANUAL FAULT INJECTED on ${m.name} (${m.category}) - Deflection/continuity validation failed.`,
            status: 'ACTIVE'
          };
          setFaultLogs(f => [newFault, ...f]);
        } else {
          // Resolve manual faults of this component
          setFaultLogs(f => f.map(x => {
            if (x.component === m.name && x.status === 'ACTIVE') {
              return { ...x, status: 'RESOLVED' };
            }
            return x;
          }));
        }
        return { ...m, status: nextStatus };
      }
      return m;
    }));
  };

  const toggleModuleMute = (modId: string) => {
    setAerospaceModules(prev => prev.map(m => {
      if (m.id === modId) {
        const nextStatus = m.status === 'MUTED' ? 'COMPILED' : 'MUTED';
        return { ...m, status: nextStatus };
      }
      return m;
    }));
  };

  const filteredFaults = faultLogs.filter(f => {
    if (faultFilter === 'CRITICAL') return f.severity === 'CRITICAL' || f.severity === 'HIGH';
    if (faultFilter === 'ACTIVE') return f.status === 'ACTIVE';
    return true;
  });

  return (
    <div className="flex h-full bg-slate-950 text-slate-300 font-sans">
      
      {/* Sidebar for 10 Modules */}
      <div className="w-80 bg-slate-900 border-r border-white/5 flex flex-col shrink-0 select-none">
        <div className="p-4 border-b border-white/5 bg-slate-950/25">
          <div className="flex items-center gap-2 mb-1">
            <Wrench className="w-4 h-4 text-cyan-400" />
            <h2 className="text-xs font-black uppercase text-white tracking-[0.15em] font-mono">
              Diagnostics / Maintenance
            </h2>
          </div>
          <p className="text-[9.5px] text-slate-500 font-mono">
            11 Interconnected Tactical Edge Flight Registries
          </p>
        </div>

        {/* Modules selection List */}
        <div className="flex-1 overflow-y-auto p-2.5 space-y-1">
          {[
            { id: 'aerospace_module_registry', name: 'Aerospace Module Registry', icon: Layers, desc: '9 Segments // 95 Precision Modules' },
            { id: 'engineering_diagnostics', name: 'Engineering Diagnostics', icon: Terminal, desc: 'Real-time telemetry and registers' },
            { id: 'built_in_test_manager', name: 'Built-in Test Manager', icon: Cpu, desc: 'PBIT, IBIT, and CBIT testing loops' },
            { id: 'preflight_stress_test_manager', name: 'Preflight Stress Test', icon: Activity, desc: 'Structure loads and envelope stress' },
            { id: 'postflight_maintenance_download', name: 'Postflight Download', icon: Download, desc: 'BlackBox flight data acquisition' },
            { id: 'fault_history_manager', name: 'Fault History Manager', icon: ShieldAlert, desc: 'Hardened diagnostic fault logger' },
            { id: 'trend_analysis_module', name: 'Trend Analysis Module', icon: TrendingUp, desc: 'Historic airframe fatigue wear charts' },
            { id: 'predictive_maintenance_module', name: 'Predictive Maintenance', icon: Workflow, desc: 'ML estimated remaining useful life' },
            { id: 'edge_controller_health_registry', name: 'Edge Controller Health', icon: Gauge, desc: 'NPU temperature and workloads' },
            { id: 'digital_twin_mismatch_registry', name: 'Digital Twin Mismatch', icon: Sliders, desc: 'Sensor deviation alignment flags' },
            { id: 'maintenance_work_order_generator', name: 'Work Order Generator', icon: FileText, desc: 'Automobile technicians work log' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as ModuleTab)}
              className={`w-full text-left p-2.5 rounded-xl border flex gap-3 transition-all ${
                activeTab === tab.id
                  ? 'bg-cyan-500/10 border-cyan-500/30 text-white shadow-sm shadow-cyan-950/50'
                  : 'bg-transparent border-transparent hover:bg-slate-800/40 text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className={`p-1.5 rounded-lg border shrink-0 ${activeTab === tab.id ? 'bg-cyan-950/50 border-cyan-500/30 text-cyan-400' : 'bg-slate-950 border-white/5 text-slate-500'}`}>
                <tab.icon className="w-3.5 h-3.5" />
              </div>
              <div className="truncate">
                <span className="text-[10.5px] font-bold font-mono tracking-wide block truncate">{tab.name}</span>
                <span className="text-[9.5px] text-slate-500 font-mono truncate block leading-tight">{tab.desc}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Pane */}
      <div className="flex-1 flex flex-col h-full bg-slate-950/30 overflow-hidden">
        
        {/* Header Ribbon */}
        <div className="flex justify-between items-center px-6 py-4 bg-slate-900/40 border-b border-white/5 select-none shrink-0">
          <div>
            <h1 className="text-sm font-extrabold uppercase text-white font-mono tracking-wider">
              {activeTab.replace(/_/g, ' ')}
            </h1>
            <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider mt-0.5">
              SECURE SECTOR // DI Diagnostics // Operational Envelope Vault
            </p>
          </div>
          <div className="flex items-center gap-2 text-[10px] bg-slate-900 border border-white/5 px-3 py-1 rounded">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
            <span className="font-mono text-slate-400 uppercase text-[9px] font-black">BUS CONGESTION: 0.12%</span>
          </div>
        </div>

        {/* View Layouts */}
        <div className="flex-1 overflow-y-auto p-6 min-h-0">

          {/* TAB 0: Aerospace Module Registry */}
          {activeTab === 'aerospace_module_registry' && (() => {
            const filteredModules = aerospaceModules.filter(m => {
              const matchesSearch = m.name.toLowerCase().includes(searchQuery.toLowerCase()) || m.id.toLowerCase().includes(searchQuery.toLowerCase());
              const matchesCategory = selectedCategoryFilter === 'ALL' || m.category === selectedCategoryFilter;
              const matchesStatus = selectedStatusFilter === 'ALL' || m.status === selectedStatusFilter;
              return matchesSearch && matchesCategory && matchesStatus;
            });

            const selectedM = aerospaceModules.find(m => m.id === selectedModuleId) || aerospaceModules[0];

            return (
              <div className="space-y-6">
                
                {/* GLOBAL SYSTEM BUILD COMPILER SUITE INTEGRATOR */}
                <div className="bg-slate-900 border border-white/10 rounded-2xl overflow-hidden shadow-lg">
                  <div className="px-5 py-4 bg-slate-950/60 border-b border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Cpu className="w-4 h-4 text-cyan-400" />
                        <span className="text-[10px] font-black uppercase tracking-wider text-cyan-400 font-mono">SYSTEM COMPILER & ADAPTER CONTROL</span>
                      </div>
                      <h3 className="text-sm font-black text-white font-mono uppercase tracking-tight">Shakespeare OS Core Integration Build System</h3>
                      <p className="text-[10.5px] text-slate-400 font-mono">Compile-time structural code binding, DAL clearance validation, and secure address packing.</p>
                    </div>
                    <button
                      onClick={handleCompileAerospaceModules}
                      disabled={compilerStatus === 'COMPILING'}
                      className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 disabled:from-slate-800 disabled:to-slate-800 text-white font-mono font-black text-xs rounded-xl shadow-md transition-all active:scale-98 flex items-center gap-2 cursor-pointer border border-white/10"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${compilerStatus === 'COMPILING' ? 'animate-spin' : ''}`} />
                      {compilerStatus === 'COMPILING' ? 'COMPILING 95 MODULES...' : 'TRIGGER FULL SYSTEM BUILD'}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-white/5 bg-slate-900/50">
                    <div className="lg:col-span-4 p-5 space-y-4">
                      <div className="flex justify-between items-center text-xs font-mono">
                        <span className="text-slate-400 text-[10px] uppercase font-bold">Clearance Level</span>
                        <span className="text-emerald-400 font-black tracking-wide">LEVEL A (RTCA DO-178C)</span>
                      </div>
                      <div className="flex justify-between items-center text-xs font-mono">
                        <span className="text-slate-400 text-[10px] uppercase font-bold">Total Target Footprint</span>
                        <span className="text-indigo-400 font-bold">394.2 MB</span>
                      </div>
                      <div className="flex justify-between items-center text-xs font-mono">
                        <span className="text-slate-400 text-[10px] uppercase font-bold">Dynamic Relocation Registers</span>
                        <span className="text-cyan-400 font-bold">95 Nodes Online</span>
                      </div>

                      {/* Compiler progress percentage bar */}
                      <div className="space-y-1.5 pt-2">
                        <div className="flex justify-between font-mono text-[10px] uppercase">
                          <span className="text-slate-500">BUILD INTEGRATION INDEX</span>
                          <span className={compilerStatus === 'COMPLETE' ? "text-emerald-400 font-bold" : "text-cyan-400 font-bold"}>
                            {compilerStatus === 'COMPLETE' ? '100% COMPILED' : `${compilerProgress}%`}
                          </span>
                        </div>
                        <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-white/5">
                          <div 
                            className={`h-full transition-all duration-150 ${compilerStatus === 'COMPLETE' ? 'bg-emerald-500' : 'bg-gradient-to-r from-cyan-500 to-indigo-500'}`} 
                            style={{ width: `${compilerProgress}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>

                    {/* Compile Logs Console */}
                    <div className="lg:col-span-8 p-4 bg-slate-950 font-mono text-xs select-text">
                      <div className="flex items-center justify-between border-b border-white/5 pb-2 mb-2 text-slate-500 text-[9.5px]">
                        <span>BUILD LOG TELEMETRY INTERFACE</span>
                        <span className="animate-pulse flex items-center gap-1">
                          <span className={`w-1.5 h-1.5 rounded-full ${compilerStatus === 'COMPILING' ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
                          {compilerStatus === 'COMPILING' ? 'COMPILING' : 'STANDBY'}
                        </span>
                      </div>
                      <div className="space-y-1.5 max-h-[141px] overflow-y-auto scrollbar-thin text-slate-300 pr-1 select-all">
                        {compileLog.map((log, index) => (
                          <div key={index} className="flex gap-2 items-start leading-relaxed text-[11px]">
                            <span className="text-slate-500 text-[9.5px] select-none">[{index}]</span>
                            <span className="text-indigo-400 font-bold">&gt;&gt;</span>
                            <span className="text-slate-300 font-mono">{log}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* FILTERS AND METRICS BAR */}
                <div className="bg-slate-900 border border-white/5 rounded-2xl p-4.5 space-y-4">
                  <div className="flex flex-col xl:flex-row gap-4 items-stretch xl:items-center justify-between">
                    
                    {/* Search Field */}
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                      <input
                        type="text"
                        placeholder="Filter active modules by human-friendly name or physical ID key..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-slate-950 text-xs text-white pl-10 pr-4 py-2 rounded-xl border border-white/10 focus:outline-none focus:border-cyan-500 font-mono"
                      />
                    </div>

                    {/* Status selection filter */}
                    <div className="flex gap-1.5 text-[10.5px] font-mono shrink-0 bg-slate-950 p-1 rounded-xl border border-white/5">
                      {(['ALL', 'COMPILED', 'MUTED', 'ERROR'] as const).map(st => (
                        <button
                          key={st}
                          onClick={() => setSelectedStatusFilter(st)}
                          className={`px-3 py-1.5 rounded-lg transition-all font-bold ${
                            selectedStatusFilter === st 
                              ? 'bg-slate-800 text-white border border-white/5' 
                              : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {st === 'ALL' ? 'ALL STATUS' : st}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Category Scroll Horizon pills */}
                  <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none text-[10.5px] font-mono">
                    {['ALL', 'Foundation', 'Spine', 'Authority', 'Airspace / Mission', 'Primary Flight', 'Aircraft State Input', 'Aircraft Effectors / Utilities', 'Digital Twin / Game Engine', 'Camera / Perception'].map(cat => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategoryFilter(cat)}
                        className={`px-3 py-1.5 rounded-lg transition-all whitespace-nowrap shrink-0 border ${
                          selectedCategoryFilter === cat 
                            ? 'bg-cyan-500/10 border-cyan-500/30 text-white font-bold' 
                            : 'bg-transparent border-transparent text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* DOUBLE COLUMN PANELS */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  
                  {/* LEFT COLUMN: BROWSER */}
                  <div className="lg:col-span-5 bg-slate-900 border border-white/5 rounded-2xl overflow-hidden flex flex-col h-[520px]">
                    <div className="px-4 py-3 bg-slate-950/30 border-b border-white/5 flex justify-between items-center text-[10px] font-mono text-slate-400">
                      <span className="font-bold">REGISTERED TARGETS ({filteredModules.length})</span>
                      <span className="text-slate-500">SORT: DEFAULT INDEX</span>
                    </div>

                    <div className="flex-1 overflow-y-auto divide-y divide-white/[0.04] p-2 space-y-1">
                      {filteredModules.length > 0 ? (
                        filteredModules.map(m => {
                          const isSelected = selectedModuleId === m.id;
                          return (
                            <button
                              key={m.id}
                              onClick={() => setSelectedModuleId(m.id)}
                              className={`w-full text-left p-3 rounded-xl transition-all flex items-center justify-between gap-3 ${
                                isSelected 
                                  ? 'bg-cyan-950/20 border border-cyan-500/30 shadow-md shadow-cyan-950/20 text-white' 
                                  : 'bg-transparent border border-transparent hover:bg-slate-800/10 text-slate-400 hover:text-slate-200'
                              }`}
                            >
                              <div className="truncate space-y-0.5">
                                <div className="flex items-center gap-1.5 truncate">
                                  <span className={`text-[10.5px] font-mono leading-none truncate ${isSelected ? 'font-black text-cyan-400' : 'font-medium text-slate-200'}`}>
                                    {m.name}
                                  </span>
                                  <span className="text-[8px] px-1 py-0.5 bg-slate-950 text-slate-500 rounded font-mono border border-white/5 uppercase shrink-0 scale-90">
                                    {m.dal}
                                  </span>
                                </div>
                                <span className="text-[9px] text-slate-500 font-mono tracking-wider block truncate uppercase">
                                  {m.category} // {m.id}
                                </span>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0 font-mono text-[9.5px]">
                                {m.status === 'ERROR' && (
                                  <span className="px-2 py-0.5 bg-red-950/30 border border-red-500/20 rounded text-red-400 text-[8.5px] font-black uppercase tracking-wider animate-pulse flex items-center gap-1">
                                    <AlertTriangle className="w-2.5 h-2.5 text-red-500 shrink-0" /> FAULTED
                                  </span>
                                )}
                                {m.status === 'MUTED' && (
                                  <span className="px-2 py-0.5 bg-amber-950/30 border border-amber-500/20 rounded text-amber-400 text-[8.5px] font-bold uppercase tracking-wider">
                                    MUTED / INH
                                  </span>
                                )}
                                {m.status === 'COMPILED' && (
                                  <span className="px-2 py-0.5 bg-emerald-950/10 border border-emerald-500/10 rounded text-emerald-400 text-[8.5px] font-medium uppercase tracking-wider flex items-center gap-1">
                                    <Check className="w-2.5 h-2.5 text-emerald-400" /> COMPILED
                                  </span>
                                )}
                              </div>
                            </button>
                          );
                        })
                      ) : (
                        <div className="flex flex-col items-center justify-center p-8 text-center text-slate-500 space-y-2 h-full font-mono">
                          <Cpu className="w-8 h-8 opacity-25" />
                          <span className="text-xs">No active nodes match index query</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* RIGHT COLUMN: INSPECTOR */}
                  {selectedM ? (
                    <div className="lg:col-span-7 space-y-5">
                      
                      {/* Central Details Card */}
                      <div className="bg-slate-900 border border-white/5 rounded-2xl p-5 space-y-5 shadow-lg relative overflow-hidden">
                        
                        {/* Decorative background grid token */}
                        <div className="absolute right-0 top-0 text-[100px] text-slate-950 font-black font-mono tracking-tighter opacity-10 leading-none select-none pointer-events-none uppercase">
                          {selectedM.id.substring(0, 4)}
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[9.5px] px-2 py-0.5 bg-cyan-950/30 border border-cyan-500/30 text-cyan-400 rounded font-mono uppercase font-black">
                              {selectedM.category} segment
                            </span>
                            <span className="text-[9.5px] px-2 py-0.5 bg-slate-950 text-slate-400 rounded font-mono border border-white/5">
                              ID: {selectedM.id}
                            </span>
                          </div>
                          <h2 className="text-base font-black font-mono text-white tracking-wide uppercase pt-1">
                            {selectedM.name}
                          </h2>
                          <p className="text-xs text-slate-400 leading-relaxed font-mono">
                            {selectedM.desc}
                          </p>
                        </div>

                        {/* SPECIFICATION PARAMETERS TABLE GRID */}
                        <div className="bg-slate-950 rounded-xl p-4.5 border border-white/5 grid grid-cols-2 gap-4 font-mono text-xs">
                          <div>
                            <span className="block text-[9.5px] uppercase font-bold text-slate-500 mb-0.5">Physical Footprint</span>
                            <span className="text-slate-200 font-bold">{selectedM.footprint}</span>
                          </div>
                          <div>
                            <span className="block text-[9.5px] uppercase font-bold text-slate-500 mb-0.5">Assurance Clearance</span>
                            <span className="text-cyan-400 font-extrabold">{selectedM.dal} Certified</span>
                          </div>
                          <div>
                            <span className="block text-[9.5px] uppercase font-bold text-slate-500 mb-0.5">Bus Redundancy Mode</span>
                            <span className="text-slate-200 font-bold uppercase">{selectedM.redundancy.replace(/_/g, ' ')}</span>
                          </div>
                          <div>
                            <span className="block text-[9.5px] uppercase font-bold text-slate-500 mb-0.5">Failsafe Microkey Hash</span>
                            <span className="text-indigo-400 font-mono font-bold select-all">0x{selectedM.checksum}</span>
                          </div>
                        </div>

                        {/* SIGNALS PIPELINE (INPUTS / OUTPUTS MAP) */}
                        <div className="space-y-3.5">
                          <div>
                            <span className="block text-[9.5px] font-mono uppercase font-bold text-slate-400 mb-1.5 flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full"></span> Inputs Signal Pipeline (Bus In)
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {selectedM.signalsIn.map(sig => (
                                <span key={sig} className="px-2 py-1 bg-slate-950 border border-white/5 rounded-lg text-[10px] font-mono text-slate-300 select-all hover:bg-slate-800/40 transition-all">
                                  {sig}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div>
                            <span className="block text-[9.5px] font-mono uppercase font-bold text-slate-400 mb-1.5 flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></span> Outputs Control Pipeline (Bus Out)
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {selectedM.signalsOut.map(sig => (
                                <span key={sig} className="px-2 py-1 bg-slate-950 border border-white/5 rounded-lg text-[10px] font-mono text-cyan-400 select-all hover:bg-slate-800/40 transition-all">
                                  {sig}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* TACTICAL FAULT INJECTION OVERRIDES (DIAG OVERRIDES) */}
                        <div className="border-t border-white/5 pt-5 space-y-3.5">
                          <span className="block text-[10px] font-mono uppercase font-black text-slate-400 tracking-wider">
                            Interactive Core Intervention Protocols
                          </span>
                          
                          <div className="flex flex-col sm:flex-row gap-3">
                            <button
                              onClick={() => toggleModuleFault(selectedM.id)}
                              className={`flex-1 py-2.5 px-4 font-mono font-black text-xs rounded-xl shadow-md border transition-all active:scale-98 flex items-center justify-center gap-2 cursor-pointer ${
                                selectedM.status === 'ERROR'
                                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 border-emerald-500 text-white hover:opacity-90'
                                  : 'bg-gradient-to-r from-red-600 to-amber-600 border-red-500 text-white hover:opacity-90'
                              }`}
                            >
                              <ShieldAlert className="w-4 h-4 shrink-0 text-white" />
                              {selectedM.status === 'ERROR' ? 'RESOLVE / RE-VALIDATE' : 'INJECT BUS OVERFLOW FAULT'}
                            </button>

                            <button
                              onClick={() => toggleModuleMute(selectedM.id)}
                              className={`py-2.5 px-4 font-mono font-black text-xs rounded-xl shadow-md border transition-all active:scale-98 flex items-center justify-center gap-1.5 cursor-pointer ${
                                selectedM.status === 'MUTED'
                                  ? 'bg-slate-800 border-white/10 text-white'
                                  : 'bg-transparent border-white/5 hover:border-amber-500/20 text-slate-300 hover:text-white'
                              }`}
                            >
                              <Sliders className="w-4 h-4 shrink-0" />
                              {selectedM.status === 'MUTED' ? 'ACTIVATE NODE' : 'MUTE GATED FLOW'}
                            </button>
                          </div>
                        </div>

                      </div>

                      {/* Diagnostic Alert Box if Faulted */}
                      {selectedM.status === 'ERROR' && (
                        <div className="bg-red-950/20 border border-red-500/20 rounded-2xl p-4.5 flex gap-3 text-xs font-mono text-red-400">
                          <AlertTriangle className="w-5 h-5 text-red-500 shrink-0" />
                          <div className="space-y-1">
                            <span className="font-extrabold uppercase block text-red-300 tracking-wide text-[10px]">
                              ACTIVE REGISTER FAULT INJECTED
                            </span>
                            <p className="text-slate-300 text-[11px] leading-relaxed">
                              Voter engine reporting state deviation index mismatch. Redundant flight controllers on <span className="text-white font-bold">diagnostics_health_spine</span> are resolving this by hot-swapping to channel backup registers.
                            </p>
                          </div>
                        </div>
                      )}

                    </div>
                  ) : null}

                </div>

              </div>
            );
          })()}

          {/* TAB 1: Engineering Diagnostics */}
          {activeTab === 'engineering_diagnostics' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-900 border border-white/5 rounded-xl p-4.5 space-y-2">
                  <span className="text-[10px] font-black uppercase text-cyan-400 font-mono tracking-wider">Primary System Bus</span>
                  <div className="text-xl font-bold text-white font-mono">10.0 Gbps (Fiber Ring)</div>
                  <div className="text-[10.5px] text-slate-400 font-mono leading-relaxed">Line diagnostics indicate full physical alignment of outer data spines.</div>
                </div>
                <div className="bg-slate-900 border border-white/5 rounded-xl p-4.5 space-y-2">
                  <span className="text-[10px] font-black uppercase text-cyan-400 font-mono tracking-wider">Transducer Power rails</span>
                  <div className="text-xl font-bold text-white font-mono">12.04 V Stable</div>
                  <div className="text-[10.5px] text-slate-400 font-mono leading-relaxed">Power factor deflection matches standard preflight nominal envelope (±0.05V).</div>
                </div>
                <div className="bg-slate-900 border border-white/5 rounded-xl p-4.5 space-y-2">
                  <span className="text-[10px] font-black uppercase text-cyan-400 font-mono tracking-wider">Memory Allocation</span>
                  <div className="text-xl font-bold text-white font-mono">14.2% Volatile</div>
                  <div className="text-[10.5px] text-slate-400 font-mono leading-relaxed">Partition bounds strictly maintained. Flight law thread isolation checked.</div>
                </div>
              </div>

              <div className="bg-slate-900 border border-white/10 rounded-xl overflow-hidden shadow-sm">
                <div className="px-4 py-3 bg-slate-950/50 border-b border-white/5 flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                    <span className="text-[10px] font-mono font-black uppercase tracking-wider text-white">Diagnostics Command Bus Probe console</span>
                  </div>
                  <button 
                    onClick={handleInjectProbe}
                    disabled={isInjecting}
                    className="px-3 py-1 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 text-slate-900 font-mono font-black text-[10px] rounded hover:scale-102 transition-all flex items-center gap-1.5 cursor-pointer text-white"
                  >
                    {isInjecting ? <RefreshCw className="w-3 h-3 animate-spin text-white" /> : <Play className="w-3 h-3 text-white" />}
                    {isInjecting ? 'PROBING...' : 'INJECT BUS PROBE'}
                  </button>
                </div>
                <div className="p-4 bg-slate-950 font-mono text-xs text-slate-300 space-y-1.5 max-h-72 overflow-y-auto">
                  {probeLog.map((log, index) => (
                    <div key={index} className="flex gap-2.5 items-start leading-relaxed border-b border-white/[0.02] pb-1">
                      <span className="text-slate-500 select-none">[{index}]</span>
                      <span className="text-cyan-400">⚡</span>
                      <span className="text-[11px] select-all">{log}</span>
                    </div>
                  ))}
                  {isInjecting && <div className="text-cyan-400 animate-pulse">⚡ TRANSMITTING BUS PING PATTERNS...</div>}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Built in test manager */}
          {activeTab === 'built_in_test_manager' && (
            <div className="space-y-6">
              <div className="bg-slate-900 border border-white/10 p-5 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="space-y-1">
                  <span className="text-xs text-cyan-400 font-bold uppercase font-mono tracking-wider">Initiated Built-In Tests Dashboard</span>
                  <h3 className="text-base font-bold text-white uppercase tracking-tight">IBIT Sequence Control Suite</h3>
                  <p className="text-xs text-slate-400 font-mono">Dispatches active testing potentials across isolated distributed actuators and NPUs.</p>
                </div>
                <button
                  onClick={handleRunBuiltInTests}
                  disabled={bitPhase === 'IBIT'}
                  className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 disabled:text-slate-600 text-white font-mono font-black text-xs rounded shadow-lg flex items-center gap-2 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-white ${bitPhase === 'IBIT' ? 'animate-spin' : ''}`} />
                  {bitPhase === 'IBIT' ? 'SEQUENCING TESTS...' : 'RUN INITIATED BIT SEQUENCE'}
                </button>
              </div>

              {/* Progress and indicators */}
              {bitPhase !== 'STANDBY' && (
                <div className="bg-slate-900 border border-white/5 p-4 rounded-xl space-y-2.5">
                  <div className="flex justify-between items-center font-mono text-[10px]">
                    <span className="text-slate-400 uppercase">IBIT COMPLETION</span>
                    <span className="text-cyan-400 font-bold">{bitProgress}%</span>
                  </div>
                  <div className="w-full bg-slate-950 h-2 rounded overflow-hidden">
                    <div className="bg-cyan-500 h-full transition-all duration-300" style={{ width: `${bitProgress}%` }}></div>
                  </div>
                </div>
              )}

              {/* Results Matrix */}
              <div className="bg-slate-900 border border-white/5 rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-white/5 bg-slate-950/40 text-[10px] font-mono font-black uppercase text-slate-400 tracking-wider">
                  Test Module Matrix Execution List
                </div>
                <div className="divide-y divide-white/5">
                  {bitResults.map((t, idx) => (
                    <div key={idx} className="p-3 px-4 flex justify-between items-center hover:bg-slate-800/10 transition-all font-mono">
                      <div className="flex items-center gap-2">
                        <span className="text-slate-500 text-xs">#{idx + 1}</span>
                        <div className="text-xs font-bold text-slate-200">{t.name}</div>
                      </div>
                      <div className="flex items-center gap-4 text-xs font-semibold">
                        <span className="text-slate-500">{t.val}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          t.status === 'PASS' ? 'bg-emerald-950 text-emerald-400' :
                          t.status === 'FAIL' ? 'bg-rose-950 text-rose-400' :
                          'bg-slate-800 text-slate-400 animate-pulse'
                        }`}>
                          {t.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Preflight Stress Test Manager */}
          {activeTab === 'preflight_stress_test_manager' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-4 bg-slate-900 border border-white/5 p-4 rounded-xl space-y-4">
                  <span className="text-[10px] font-mono font-black uppercase text-cyan-400 tracking-wider block">Stress Factor Modulator</span>
                  <div className="space-y-3.5">
                    <div>
                      <div className="flex justify-between text-xs font-mono mb-1.5">
                        <span className="text-slate-400">Aileron Deflection Multiplier</span>
                        <span className="text-white font-bold">{stressFactor}x</span>
                      </div>
                      <input 
                        type="range"
                        min="0.5"
                        max="2.5"
                        step="0.1"
                        value={stressFactor}
                        onChange={(e) => handleModulateStress(parseFloat(e.target.value))}
                        className="w-full accent-cyan-500"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-mono mb-1.5">
                        <span className="text-slate-400">MEMS Core Vibration Target</span>
                        <span className="text-white font-bold">{vibrationHz} Hz</span>
                      </div>
                      <div className="h-2 w-full bg-slate-950 rounded overflow-hidden">
                        <div className="h-full bg-indigo-500" style={{ width: `${(vibrationHz / 30) * 100}%` }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-mono mb-1.5">
                        <span className="text-slate-400">Wingbox Elastic Flutter Offset</span>
                        <span className="text-white font-bold">{surfaceFlutter} mm</span>
                      </div>
                      <div className="h-2 w-full bg-slate-950 rounded overflow-hidden">
                        <div className="h-full bg-pink-500" style={{ width: `${(surfaceFlutter / 0.1) * 100}%` }}></div>
                      </div>
                    </div>

                    <div className="pt-2">
                      <button 
                        onClick={() => handleModulateStress(1.0)}
                        className="w-full py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono text-[10px] font-bold rounded flex items-center justify-center gap-1.5 border border-white/5 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Reset Load Envelope Limits
                      </button>
                    </div>
                  </div>
                </div>

                {/* Plot */}
                <div className="lg:col-span-8 bg-slate-900 border border-white/5 p-4 rounded-xl flex flex-col justify-between">
                  <div className="flex justify-between items-center mb-3 text-xs font-mono">
                    <span className="text-slate-400 uppercase tracking-wider font-semibold">Preflight Envelope Stress Amplitude Curve</span>
                    <span className="text-[10px] text-cyan-400 bg-cyan-950/30 px-2.5 py-0.5 rounded border border-cyan-500/20">MAX LIMIT: 85.0</span>
                  </div>
                  <div className="h-[200px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={stressData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" />
                        <XAxis dataKey="time" stroke="#ffffff20" fontSize={9} />
                        <YAxis stroke="#ffffff20" fontSize={9} />
                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#ffffff10' }} />
                        <Area type="monotone" dataKey="actual" stroke="#06b6d4" fillOpacity={0.15} fill="url(#colorStress)" />
                        <Line type="monotone" dataKey="limit" stroke="#ef4444" strokeDasharray="5 5" strokeWidth={1} />
                        <defs>
                          <linearGradient id="colorStress" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Postflight maintenance download */}
          {activeTab === 'postflight_maintenance_download' && (
            <div className="space-y-5">
              <div className="bg-slate-900 border border-white/5 p-5 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="space-y-1">
                  <span className="text-xs text-cyan-400 font-bold uppercase font-mono tracking-wider">BlackBox SBB-1 Memory Extractor</span>
                  <h3 className="text-base font-bold text-white uppercase tracking-tight">Postflight Telematic Download Port</h3>
                  <p className="text-xs text-slate-400 font-mono">Unloads deep flight-law execution histories and high-frequency transducer vectors.</p>
                </div>
                <button
                  onClick={handlePostflightDownload}
                  disabled={downloadProgress >= 0 && downloadProgress < 100}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-600 text-white font-mono font-black text-xs rounded shadow-lg flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  {downloadProgress >= 0 && downloadProgress < 100 ? 'DOWNLOAD_ACQUIRING...' : 'DOWNLOAD FLIGHT TELEMETRY ENVELOPE'}
                </button>
              </div>

              {downloadProgress >= 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  {/* Progress Logs */}
                  <div className="lg:col-span-5 bg-slate-900 border border-white/5 rounded-xl p-4 space-y-4">
                    <span className="text-[10px] font-mono font-black uppercase text-slate-400 block tracking-wider">Transfer Sync Logs</span>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-[10px] font-mono">
                        <span className="text-slate-500">TRANSFER AT 10GBPS</span>
                        <span className="text-violet-400 font-bold">{downloadProgress}%</span>
                      </div>
                      <div className="w-full bg-slate-950 h-1.5 rounded overflow-hidden">
                        <div className="bg-violet-500 h-full transition-all duration-300" style={{ width: `${downloadProgress}%` }}></div>
                      </div>
                    </div>
                    <div className="space-y-1.5 font-mono text-[9.5px] max-h-48 overflow-y-auto bg-slate-950 p-2.5 rounded border border-white/5">
                      {downloadLog.map((l, i) => (
                        <div key={i} className="text-violet-300 leading-normal">
                          &gt; {l}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Decrypted Payload */}
                  <div className="lg:col-span-7 bg-slate-900 border border-white/5 rounded-xl p-4 flex flex-col justify-between">
                    <span className="text-[10px] font-mono font-black uppercase text-slate-400 block tracking-wider mb-2">Decrypted JSON Output Summary</span>
                    {exportedData ? (
                      <pre className="p-3 bg-slate-950 rounded border border-white/10 text-[10.5px] font-mono text-cyan-400 overflow-x-auto min-h-48 leading-relaxed select-all">
                        {exportedData}
                      </pre>
                    ) : (
                      <div className="flex-1 flex flex-col items-center justify-center text-slate-600 border border-dashed border-white/5 rounded-lg bg-slate-950/25 p-8 min-h-48 select-none">
                        <Download className="w-6 h-6 animate-bounce opacity-30 mb-2" />
                        <span className="text-xs">Awaiting transfer completion...</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: Fault history manager */}
          {activeTab === 'fault_history_manager' && (
            <div className="space-y-5">
              <div className="flex justify-between items-center select-none">
                <div className="flex bg-slate-900 border border-white/5 rounded p-0.5">
                  {(['ALL', 'CRITICAL', 'ACTIVE'] as const).map(f => (
                    <button
                      key={f}
                      onClick={() => setFaultFilter(f)}
                      className={`px-3 py-1 text-[10px] font-bold font-mono uppercase rounded ${
                        faultFilter === f ? 'bg-cyan-950 text-cyan-400' : 'text-slate-500'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => {
                    setFaultLogs([]);
                  }}
                  className="font-mono text-[10px] text-slate-500 hover:text-slate-300 uppercase shrink-0"
                >
                  Clear Volatile Logs
                </button>
              </div>

              {filteredFaults.length > 0 ? (
                <div className="bg-slate-900 border border-white/5 rounded-xl overflow-hidden divide-y divide-white/5">
                  {filteredFaults.map(log => (
                    <div key={log.id} className="p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-3.5 hover:bg-slate-800/10 transition-colors">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-black text-white">{log.id}</span>
                          <span className={`text-[8.5px] px-1.5 py-0.2 rounded font-black border font-mono ${
                            log.severity === 'CRITICAL' ? 'bg-rose-950 border-rose-500/20 text-rose-400' :
                            log.severity === 'HIGH' ? 'bg-amber-950 border-amber-500/20 text-amber-300' :
                            log.severity === 'MEDIUM' ? 'bg-indigo-950 border-indigo-500/20 text-indigo-400' :
                            'bg-slate-900 border-white/5 text-slate-400'
                          }`}>
                            {log.severity}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">{log.timestamp}</span>
                        </div>
                        <div className="text-xs font-bold text-slate-200">{log.component}</div>
                        <p className="text-xs text-slate-400 font-mono leading-normal max-w-2xl">{log.description}</p>
                      </div>

                      <button
                        onClick={() => toggleFaultStatus(log.id)}
                        className={`px-3 py-1 font-mono text-[10px] rounded border transition-colors cursor-pointer ${
                          log.status === 'ACTIVE' ? 'bg-rose-950/20 border-rose-500/30 text-rose-400' :
                          log.status === 'RESOLVED' ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-400' :
                          'bg-slate-800 border-white/5 text-slate-400'
                        }`}
                      >
                        STATUS: {log.status}
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center p-12 text-slate-600 bg-slate-900/60 border border-white/5 rounded-xl border-dashed select-none">
                  <CheckCircle className="w-8 h-8 text-emerald-500 mb-2" />
                  <span className="text-xs font-bold text-white">Full Fault Matrix Quieced</span>
                  <span className="text-[9.5px] text-slate-500 uppercase tracking-widest mt-1">Ready for next flight checkouts</span>
                </div>
              )}
            </div>
          )}

          {/* TAB 6: Trend Analysis Module */}
          {activeTab === 'trend_analysis_module' && (
            <div className="space-y-5">
              <div className="bg-slate-900 border border-white/5 p-4 rounded-xl">
                <span className="text-[10px] font-mono font-black uppercase text-cyan-400 block tracking-wider mb-4">
                  Multi-Mission Airframe fatigue wear charts
                </span>
                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={fatigueTrend} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" />
                      <XAxis dataKey="flight" stroke="#ffffff20" fontSize={9} />
                      <YAxis stroke="#ffffff20" fontSize={9} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#ffffff10' }} />
                      <Line type="monotone" dataKey="wingFatigue" name="Wing Spar Fatigue Load" stroke="#10b981" strokeWidth={2} activeDot={{ r: 8 }} />
                      <Line type="monotone" dataKey="tailFatigue" name="Tail Assembly Load" stroke="#f59e0b" strokeWidth={1.5} />
                      <Line type="monotone" dataKey="avgG" name="Peak flight G scalar" stroke="#06b6d4" strokeWidth={1} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: Predictive Maintenance Module */}
          {activeTab === 'predictive_maintenance_module' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Corrosion tuners */}
                <div className="lg:col-span-5 bg-slate-900 border border-white/5 p-5 rounded-xl space-y-4">
                  <span className="text-[10px] font-mono font-black uppercase text-cyan-400 block tracking-wider">Estimated wear Coefficient variables</span>
                  
                  <div className="space-y-3.5">
                    <div>
                      <div className="flex justify-between text-xs font-mono mb-1.5">
                        <span className="text-slate-400">Ambient Sector Humidity</span>
                        <span className="text-white font-bold">{humidity}%</span>
                      </div>
                      <input 
                        type="range"
                        min="20"
                        max="90"
                        value={humidity}
                        onChange={(e) => setHumidity(parseInt(e.target.value))}
                        className="w-full accent-cyan-500"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-mono mb-1.5">
                        <span className="text-slate-400">Salt-Spray Exposure Index</span>
                        <span className="text-white font-bold">{saltExposure} mg/m²</span>
                      </div>
                      <input 
                        type="range"
                        min="0"
                        max="50"
                        value={saltExposure}
                        onChange={(e) => setSaltExposure(parseInt(e.target.value))}
                        className="w-full accent-cyan-500"
                      />
                    </div>

                    <p className="text-[10.5px] font-mono text-slate-500 leading-normal">
                      Adjust parameters to simulate flights across wet tropical air bases or low coastal routes, altering components wear rates.
                    </p>
                  </div>
                </div>

                {/* Remaining useful life forecast */}
                <div className="lg:col-span-7 bg-slate-900 border border-white/5 p-5 rounded-xl flex flex-col justify-between items-center text-center">
                  <span className="text-[10px] font-mono font-black uppercase text-slate-400 block tracking-wider">Remaining Useful Life (RUL) Prediction</span>
                  
                  <div className="py-5 space-y-1">
                    <div className="text-4xl lg:text-5xl font-black font-mono tracking-tight text-white animate-pulse">
                      {predictedRulHours} <span className="text-sm font-bold text-slate-500">HRS</span>
                    </div>
                    <span className="text-[10.5px] text-green-400 font-mono font-semibold uppercase tracking-wider block">PREDICTIVE STAGE ACCURACY: 98.42%</span>
                  </div>

                  <div className="w-full bg-slate-950/60 p-3 rounded-lg border border-white/5 text-left font-mono text-xs text-slate-400 max-w-md">
                    Estimated service intervals: turbine rotors (1420 hrs), optical pitch assemblies (2800 hrs), and stabilizer trim (4820 hrs). 
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: Edge Controller Health Registry */}
          {activeTab === 'edge_controller_health_registry' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {edgeReg.map(c => (
                  <div key={c.id} className="bg-slate-900 border border-white/5 rounded-xl p-4.5 space-y-3">
                    <div className="flex justify-between items-center">
                      <div className="font-mono text-xs font-black text-white">{c.name}</div>
                      <span className={`px-2 py-0.5 rounded text-[9.5px] font-black border font-mono ${
                        c.warning ? 'bg-rose-950 border-rose-500/20 text-rose-400 animate-pulse' : 'bg-emerald-950 border-emerald-500/30 text-emerald-400'
                      }`}>
                        {c.warning ? 'THERMAL_WARN' : 'NOMINAL'}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 text-xs font-mono">
                      <div>
                        <span className="text-[9px] text-slate-500 block uppercase">Voltage</span>
                        <span className="text-slate-300 font-bold">{c.voltage} V</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-500 block uppercase">TempCore</span>
                        <span className={`font-bold ${c.tempC > 42 ? 'text-rose-400' : 'text-slate-300'}`}>{c.tempC}°C</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-500 block uppercase">NPU Load</span>
                        <span className="text-slate-300 font-bold">{Math.round(c.workload * 100)}%</span>
                      </div>
                    </div>

                    <div className="w-full bg-slate-950 h-1.5 rounded overflow-hidden">
                      <div className={`h-full ${c.warning ? 'bg-rose-500' : 'bg-cyan-500'}`} style={{ width: `${c.workload * 100}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 9: Digital Twin Mismatch Registry */}
          {activeTab === 'digital_twin_mismatch_registry' && (
            <div className="space-y-5">
              <div className="bg-slate-900 border border-white/5 rounded-xl overflow-hidden">
                <div className="grid grid-cols-12 bg-slate-950/40 text-[9.5px] font-mono font-black text-slate-400 uppercase p-3 px-4 border-b border-white/5 tracking-wider">
                  <div className="col-span-1 pl-1">ID</div>
                  <div className="col-span-4">SENSOR PATHNAME</div>
                  <div className="col-span-2 text-right">PHYSICAL REALITY</div>
                  <div className="col-span-2 text-right">SIMULATE TWIN</div>
                  <div className="col-span-2 text-right">ABS ERROR</div>
                  <div className="col-span-1 text-right pr-1">VERDICT</div>
                </div>
                <div className="divide-y divide-white/5 font-mono text-xs">
                  {twinMismatches.map((m, idx) => (
                    <div key={m.id} className="grid grid-cols-12 p-3.5 px-4 items-center hover:bg-slate-800/10 transition-colors">
                      <div className="col-span-1 text-slate-500 font-semibold">{m.id}</div>
                      <div className="col-span-4 text-slate-200 font-bold tracking-tight">{m.sensor}</div>
                      <div className="col-span-2 text-right text-cyan-400 font-bold">{m.realValue.toFixed(2)}</div>
                      <div className="col-span-2 text-right text-slate-400">{m.twinValue.toFixed(2)}</div>
                      <div className="col-span-2 text-right text-rose-300 font-bold">{m.delta.toFixed(2)}</div>
                      <div className="col-span-1 text-right pr-1">
                        <span className={`text-[9px] px-1.5 py-0.2 rounded font-black ${
                          m.status === 'NOMINAL' ? 'bg-emerald-950 text-emerald-400' :
                          m.status === 'MISMATCH' ? 'bg-amber-950 text-amber-300' :
                          'bg-rose-950 text-rose-400'
                        }`}>
                          {m.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 10: Maintenance Work Order Generator */}
          {activeTab === 'maintenance_work_order_generator' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-5 bg-slate-900 border border-white/5 p-5 rounded-xl">
                  <span className="text-[10px] font-mono font-black uppercase text-cyan-400 block tracking-wider mb-4">
                    Generate Signed Maintenance Order
                  </span>
                  
                  <form onSubmit={handleGenerateWorkOrder} className="space-y-4">
                    <div>
                      <label className="block text-[9.5px] uppercase font-bold text-slate-400 mb-1">Technician Credential ID</label>
                      <input 
                        type="text"
                        value={maintTechId}
                        onChange={(e) => setMaintTechId(e.target.value)}
                        className="w-full bg-slate-950 text-xs text-white p-2.5 rounded border border-white/10 focus:outline-none focus:border-cyan-500 font-mono"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[9.5px] uppercase font-bold text-slate-400 mb-1">Task Scope Summary</label>
                      <input 
                        type="text"
                        value={maintScope}
                        onChange={(e) => setMaintScope(e.target.value)}
                        className="w-full bg-slate-950 text-xs text-white p-2.5 rounded border border-white/10 focus:outline-none focus:border-cyan-500 font-mono"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[9.5px] uppercase font-bold text-slate-400 mb-1">Severity Assignment Rank</label>
                      <div className="flex gap-2 text-xs font-mono">
                        {(['LOW', 'MEDIUM', 'HIGH'] as const).map(lev => (
                          <button
                            key={lev}
                            type="button"
                            onClick={() => setMaintSeverity(lev)}
                            className={`flex-1 py-2 rounded text-xs border transition-all ${
                              maintSeverity === lev 
                                ? 'bg-cyan-600 border-cyan-500 text-white' 
                                : 'bg-slate-950 border-white/5 text-slate-500'
                            }`}
                          >
                            {lev}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-mono font-black text-xs rounded transition-all cursor-pointer"
                    >
                      COMMIT SIGNED WORK ORDER
                    </button>
                  </form>
                </div>

                {/* Ledger output */}
                <div className="lg:col-span-7 bg-slate-900 border border-white/5 p-5 rounded-xl flex flex-col justify-between">
                  <span className="text-[10px] font-mono font-black uppercase text-slate-400 block tracking-wider">Secure Ledger cryptographic Token</span>
                  
                  {orderHash ? (
                    <div className="space-y-4 pt-4">
                      <div className="bg-emerald-950/20 border border-emerald-500/20 rounded-xl p-4 space-y-2 select-text font-mono text-xs text-emerald-400">
                        <div className="flex items-center gap-1.5">
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span className="font-extrabold uppercase">LEDGER WRITTEN SUCCESSFUL</span>
                        </div>
                        <p className="text-[10.5px] leading-relaxed text-slate-300">
                          Work record committed, validating operator identity <span className="text-cyan-400 font-bold">{maintTechId}</span>. Action items catalogued for dispatching ground support systems.
                        </p>
                      </div>

                      <pre className="p-3 bg-slate-950 rounded border border-white/10 text-[10.5px] font-mono text-cyan-400 break-all select-all">
                        {orderHash}
                      </pre>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-600 border border-dashed border-white/5 rounded-lg bg-slate-950/25 p-8 select-none">
                      <FileText className="w-8 h-8 opacity-30 mb-2" />
                      <span className="text-xs">Awaiting signature generation...</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default EngineeringDiagnosticsConsole;
