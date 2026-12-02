import React, { useState, useEffect } from 'react';
import { processSageIntent } from '../services/geminiService';
import MercutioBadge from './MercutioBadge';
import BlackBoxBadge from './BlackBoxBadge';
import AIReasoningBus from './AIReasoningBus';
import { useBlackBox } from '../contexts/BlackBoxContext';

enum SageState { IDLE, LISTENING, REASONING, PROPOSED, COMMITTED, ERROR }

const T7ADisplay: React.FC = () => {
    const { addBlock } = useBlackBox();
    const [state, setState] = useState<SageState>(SageState.IDLE);
    const [transcript, setTranscript] = useState("");
    const [reasoning, setReasoning] = useState("Sage Sphere standby. Monitoring cockpit acoustic signatures.");
    const [waveform, setWaveform] = useState<number[]>(new Array(24).fill(10));

    useEffect(() => {
        if (state === SageState.LISTENING) {
            const interval = setInterval(() => {
                setWaveform(prev => prev.map(() => 5 + Math.random() * 60));
            }, 80);
            return () => clearInterval(interval);
        } else {
            setWaveform(new Array(24).fill(4));
        }
    }, [state]);

    const handleIntent = async (text: string) => {
        setState(SageState.LISTENING);
        setTranscript(text);
        
        setTimeout(async () => {
            setState(SageState.REASONING);
            setReasoning("Analyzing intent vectors. Comparing request against 14 CFR Part 91 operational margins...");
            const result = await processSageIntent(text);
            if (result) {
                setReasoning(`Proposed Contract Built: ${result.rationale}`);
                setState(SageState.PROPOSED);
            }
        }, 1500);
    };

    return (
        <div className="h-full w-full bg-[#050000] text-red-500 font-warfighter flex flex-col relative overflow-hidden select-none">
            {/* Header */}
            <div className="h-20 bg-black border-b border-red-900/40 flex items-center justify-between px-8 z-50 shrink-0">
                <div className="flex items-center gap-6">
                    <div className="w-10 h-10 rounded border-2 border-red-600 flex items-center justify-center bg-red-950/20 shadow-[0_0_15px_red]">
                        <i className="bi bi-robot text-xl"></i>
                    </div>
                    <div>
                        <h1 className="text-2xl font-black tracking-[0.4em] text-white uppercase italic leading-none">SageSphere <span className="text-red-600">T-7A</span></h1>
                        <div className="text-[8px] text-red-900 font-mono tracking-[0.5em] mt-2 uppercase opacity-50 italic">Intent Engine: {SageState[state]}</div>
                    </div>
                </div>
                <div className="flex items-center gap-8">
                    <BlackBoxBadge appId="T7A" />
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden p-6 gap-6 relative z-10">
                {/* Pipeline Stats */}
                <div className="w-80 flex flex-col gap-6 shrink-0">
                    <div className="flex-1 bg-black/60 backdrop-blur-xl border border-red-900/20 rounded-[2.5rem] p-8 flex flex-col shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-red-500/40 to-transparent"></div>
                        <h3 className="text-[10px] font-black text-red-900 uppercase mb-8 tracking-[0.4em]">Inference_Chain</h3>
                        
                        <div className="space-y-8 flex-1">
                            {['Voice_Ingest', 'Neural_Parse', 'Safety_Gate', 'Law_Commit'].map((label, idx) => (
                                <div key={label} className={`flex items-center gap-5 transition-all duration-500 ${state >= idx + 1 ? 'opacity-100 scale-105' : 'opacity-20'}`}>
                                    <div className={`w-10 h-10 rounded-xl border-2 flex items-center justify-center transition-all ${state === idx + 1 ? 'border-red-500 shadow-[0_0_15px_red] animate-pulse' : 'border-red-900/20'}`}>
                                        <i className={`bi bi-${['mic', 'cpu', 'shield-check', 'airplane'][idx]} text-lg`}></i>
                                    </div>
                                    <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
                                </div>
                            ))}
                        </div>

                        <div className="mt-6">
                            <MercutioBadge compact />
                        </div>
                    </div>
                </div>

                {/* Main Engine State */}
                <div className="flex-1 flex flex-col gap-6">
                    <div className="flex-1 bg-black/40 border border-red-900/10 rounded-[4rem] shadow-[inset_0_0_150px_rgba(0,0,0,1)] relative overflow-hidden flex flex-col items-center justify-center">
                        
                        {/* Audio Waveform Viz */}
                        <div className="flex items-center gap-1 h-32 mb-12">
                            {waveform.map((h, i) => (
                                <div key={i} className={`w-1.5 bg-red-600 rounded-full transition-all duration-100 shadow-[0_0_10px_red]`} style={{ height: `${h}%` }}></div>
                            ))}
                        </div>

                        <div className="flex gap-4">
                            <button onClick={() => handleIntent("Takeoff and climb to FL200")} className="px-6 py-2 bg-red-900/20 border border-red-600/40 text-red-100 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-red-600 transition-all">Preset: Takeoff</button>
                            <button onClick={() => handleIntent("Emergency break left")} className="px-6 py-2 bg-red-900/20 border border-red-600/40 text-red-100 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-red-600 transition-all">Preset: Defensive</button>
                        </div>

                        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 w-[600px]">
                            <AIReasoningBus reasoning={reasoning} source="T7A_SAGE_CORE" color="red" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default T7ADisplay;