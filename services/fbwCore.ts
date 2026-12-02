
export interface FlightData {
    pitch_stick: number;          // -1.0 to +1.0
    roll_stick: number;           // -1.0 to +1.0
    yaw_stick: number;            // -1.0 to +1.0
    ias_kt: number;               // Indicated Airspeed
    pitch_rate_dps: number;       // q, deg/s
    roll_rate_dps: number;        // p, deg/s
    yaw_rate_dps: number;         // r, deg/s
    nz_g: number;                 // Normal acceleration, g
    alpha_deg: number;            // Angle of attack, deg
    beta_deg: number;             // Sideslip angle, deg
    pitch_att_deg: number;        // Pitch attitude, deg
    roll_att_deg: number;         // Bank angle, deg
    gear_down: boolean;
}

export interface ControlOutputs {
    elevator_cmd: number;         // -1.0 to +1.0
    aileron_cmd: number;          // -1.0 to +1.0
    rudder_cmd: number;           // -1.0 to +1.0
}

export class FlyByWireCore {
    private static V_CSTAR_LOW_KT = 150.0;
    private static V_CSTAR_HIGH_KT = 250.0;
    private static CAREFREE_G_POS = 7.5;
    private static CAREFREE_G_NEG = -1.0;
    private static MAX_ALPHA_DEG = 18.0;
    private static MAX_BANK_DEG = 70.0;
    private static MAX_PITCH_UP_DEG = 60.0;
    private static MAX_PITCH_DN_DEG = -20.0;
    private static KP_Q = 0.15;
    private static KP_NZ = 1.2;
    private static KI_NZ_TRIM = 0.02;
    private static KP_P = 0.18;
    private static KP_R = 0.08;

    private nz_integrator = 0.0;

    reset() {
        this.nz_integrator = 0.0;
    }

    compute(inData: FlightData): ControlOutputs {
        const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));
        
        // 1. Speed Regime Determination (C* Blending)
        let blend = clamp((inData.ias_kt - FlyByWireCore.V_CSTAR_LOW_KT) / 
                          (FlyByWireCore.V_CSTAR_HIGH_KT - FlyByWireCore.V_CSTAR_LOW_KT), 0, 1);
        
        // 2. Pitch Axis - C* Law
        let pitch_cmd_raw = inData.pitch_stick;
        let q_cmd_dps = pitch_cmd_raw * 25.0;
        let nz_cmd_g = 1.0 + pitch_cmd_raw * (FlyByWireCore.CAREFREE_G_POS - 1.0);
        
        let q_cmd_final = (1.0 - blend) * q_cmd_dps + blend * (FlyByWireCore.KP_NZ * (nz_cmd_g - inData.nz_g));
        
        // Integral trim (high speed only)
        if (blend > 0.5) {
            this.nz_integrator += FlyByWireCore.KI_NZ_TRIM * (nz_cmd_g - inData.nz_g) * 0.02;
            this.nz_integrator = clamp(this.nz_integrator, -0.5, 0.5);
        }
        
        let elevator_base = FlyByWireCore.KP_Q * (q_cmd_final - inData.pitch_rate_dps) + this.nz_integrator;
        let elevator_prot = elevator_base;
        
        // 3. Envelope Protection
        if (inData.nz_g > FlyByWireCore.CAREFREE_G_POS && inData.pitch_stick > 0) elevator_prot = Math.min(elevator_prot, -0.2);
        if (inData.nz_g < FlyByWireCore.CAREFREE_G_NEG && inData.pitch_stick < 0) elevator_prot = Math.max(elevator_prot, 0.2);
        if (inData.alpha_deg > FlyByWireCore.MAX_ALPHA_DEG - 2.0) elevator_prot = Math.min(elevator_prot, -0.3);
        if (inData.pitch_att_deg > FlyByWireCore.MAX_PITCH_UP_DEG) elevator_prot = Math.min(elevator_prot, -0.1);
        
        // 4. Roll Axis
        let p_cmd_dps = inData.roll_stick * 80.0;
        let roll_error = p_cmd_dps - inData.roll_rate_dps;
        
        if (Math.abs(inData.roll_att_deg) > FlyByWireCore.MAX_BANK_DEG) {
            let bank_correction = -0.3 * (inData.roll_att_deg > 0 ? 1 : -1);
            roll_error += bank_correction * 40.0;
        }
        
        // 5. Yaw Axis
        let rudder_cmd = FlyByWireCore.KP_R * (-inData.yaw_rate_dps);
        if (Math.abs(inData.roll_rate_dps) > 5.0) rudder_cmd += 0.15 * inData.beta_deg;

        return {
            elevator_cmd: clamp(elevator_prot, -1, 1),
            aileron_cmd: clamp(FlyByWireCore.KP_P * roll_error, -1, 1),
            rudder_cmd: clamp(rudder_cmd, -1, 1)
        };
    }
}
