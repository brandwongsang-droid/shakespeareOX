
import React from 'react';
import { useOS } from '../contexts/OSContext';
import { getAppById } from '../config/apps';

interface ArchNodeProps {
    id: string;
    icon: string;
    label: string;
    sublabel: string;
    color: string;
    onLaunch: (id: string) => void;
    status?: 'NOMINAL' | 'BUSY' | 'OFFLINE' | 'WARN';
}

const ArchNode: React.FC<ArchNodeProps> = ({ id, icon, label, sublabel, color, onLaunch, status = 'NOMINAL' }) => (
    <button 
        onClick={() => onLaunch(id)}
        className={`relative flex flex-col items-center justify-center p-3 rounded-xl border border-white/10 bg-[#15151a] hover:bg-[#202028] hover:scale-105 transition-all duration-200 group w-32 h-32 shadow-lg`}
        style={{ borderColor: status === 'NOMINAL' ? '' : status === 'WARN' ? '#eab308' : '#334155' }}
    >
        <div className={`absolute top-2 right-2 w-2 h-2 rounded-full ${status === 'NOMINAL' ? 'bg-green-500' : status === 'WARN' ? 'bg-yellow-500' : 'bg-slate-700'}`}></div>
        <i className={`bi ${icon} text-3xl mb-2 transition-colors`} style={{ color: `var(--tw-color-${color}-400)` }}></i>
        <div className="text-xs font-bold text-slate-200 text-center leading-tight">{label}</div>
        <div className="text-[9px] text-slate-500 mt-1 uppercase tracking-wider">{sublabel}</div>
    </button>
);

const SystemArchitecture: React.FC = () => {
    const { launchApp } = useOS();
    
    const handleLaunch = (id: string) => {
        const app = getAppById(id);
        if (app) launchApp(app);
    };

    return (
        <div className="h-full w-full bg-[#0b0c10] text-slate-200 font-sans flex flex-col overflow-hidden relative">
            {/* Background Circuitry */}
            <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ 
                backgroundImage: 'linear-gradient(rgba(59,130,246,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.5) 1px, transparent 1px)', 
                backgroundSize: '40px 40px' 
            }}></div>

            <div className="h-16 border-b border-slate-800 bg-[#0f1014] flex items-center justify-between px-6 z-10">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded bg-blue-600/20 border border-blue-500/30 flex items-center justify-center">
                        <i className="bi bi-diagram-3-fill text-blue-400 text-xl"></i>
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-white tracking-widest uppercase">System Architecture</h1>
                        <div className="text-[10px] text-slate-500 font-mono tracking-wider">SHAKESPEARE_OS // FAA-CERTIFIED STACK</div>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-8 relative z-10">
                <div className="max-w-6xl mx-auto flex flex-col gap-12">
                    
                    {/* Layer 1: Operational Tiers */}
                    <div className="grid grid-cols-2 gap-12 relative">
                        <div className="flex flex-col gap-4 relative">
                            <div className="absolute -left-6 top-0 bottom-0 w-1 bg-emerald-500 opacity-50 rounded-full"></div>
                            <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-widest pl-4">Civilian NAS Operational</h3>
                            <div className="flex flex-wrap gap-4 pl-4">
                                <ArchNode id="aes" icon="bi-radar" label="AAS Command" sublabel="Airspace" color="emerald" onLaunch={handleLaunch} />
                                <ArchNode id="aes-portal" icon="bi-grid-3x3-gap-fill" label="NAS Portal" sublabel="Auth Gateway" color="slate" onLaunch={handleLaunch} />
                                <ArchNode id="yeager" icon="bi-airplane-engines" label="Yeager UTM" sublabel="UAS Traffic" color="orange" onLaunch={handleLaunch} />
                            </div>
                        </div>

                        <div className="flex flex-col gap-4 relative">
                            <div className="absolute -left-6 top-0 bottom-0 w-1 bg-blue-500 opacity-50 rounded-full"></div>
                            <h3 className="text-sm font-bold text-blue-400 uppercase tracking-widest pl-4">Tactical Operational</h3>
                            <div className="flex flex-wrap gap-4 pl-4">
                                <ArchNode id="f14" icon="bi-airplane-engines" label="F-14 Tomcat" sublabel="Air Superiority" color="blue" onLaunch={handleLaunch} />
                                <ArchNode id="f15" icon="bi-airplane-fill" label="F-15C Eagle" sublabel="Air Dominance" color="blue" onLaunch={handleLaunch} />
                                <ArchNode id="f16" icon="bi-send-fill" label="F-16 Falcon" sublabel="Multirole" color="blue" onLaunch={handleLaunch} />
                                <ArchNode id="t7a" icon="bi-airplane-fill" label="T-7A Red Hawk" sublabel="SageSphere" color="red" onLaunch={handleLaunch} />
                            </div>
                        </div>
                    </div>

                    <div className="h-px w-full bg-gradient-to-r from-transparent via-slate-700 to-transparent"></div>

                    {/* Layer 2: FAA/NAS Compliance & AIM Hub */}
                    <div className="flex flex-col gap-4 relative">
                        <div className="absolute -left-6 top-0 bottom-0 w-1 bg-emerald-600 opacity-50 rounded-full"></div>
                        <h3 className="text-sm font-bold text-emerald-500 uppercase tracking-widest pl-4">FAA Compliance & Information (AIM)</h3>
                        <div className="flex flex-wrap gap-6 pl-4">
                            <ArchNode id="compliance" icon="bi-file-earmark-check-fill" label="Compliance" sublabel="DO-178C Hub" color="emerald" onLaunch={handleLaunch} />
                            <ArchNode id="goddard" icon="bi-shield-shaded" label="Goddard" sublabel="Regulation Engine" color="emerald" onLaunch={handleLaunch} />
                            <ArchNode id="earhart" icon="bi-database-fill-check" label="Earhart" sublabel="AIM/NOTAM" color="indigo" onLaunch={handleLaunch} />
                            <ArchNode id="swim" icon="bi-clouds-fill" label="SWIM Gateway" sublabel="FAA Data Link" color="blue" onLaunch={handleLaunch} />
                            <ArchNode id="ats" icon="bi-broadcast" label="ATS Control" sublabel="Traffic Mgmt" color="cyan" onLaunch={handleLaunch} />
                        </div>
                    </div>

                    <div className="h-px w-full bg-gradient-to-r from-transparent via-slate-700 to-transparent"></div>

                    {/* Layer 3: Mission Capability Suites (Generals) */}
                    <div className="flex flex-col gap-4 relative">
                        <div className="absolute -left-6 top-0 bottom-0 w-1 bg-orange-500 opacity-50 rounded-full"></div>
                        <h3 className="text-sm font-bold text-orange-400 uppercase tracking-widest pl-4">System Capability Suites</h3>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pl-4">
                            <div className="p-4 rounded-xl border border-white/5 bg-white/5">
                                <h4 className="text-[10px] text-slate-400 uppercase mb-3 font-bold">Intel & Vision</h4>
                                <div className="flex wrap gap-3">
                                    <ArchNode id="patton" icon="bi-crosshair" label="Patton" sublabel="Surveillance" color="orange" onLaunch={handleLaunch} />
                                    <ArchNode id="macarthur" icon="bi-eye-fill" label="MacArthur" sublabel="Vision Fusion" color="purple" onLaunch={handleLaunch} />
                                    <ArchNode id="doolittle" icon="bi-shield-lock-fill" label="Doolittle" sublabel="Identity IFF" color="cyan" onLaunch={handleLaunch} />
                                </div>
                            </div>

                            <div className="p-4 rounded-xl border border-white/5 bg-white/5">
                                <h4 className="text-[10px] text-slate-400 uppercase mb-3 font-bold">Avionics & Control</h4>
                                <div className="flex wrap gap-3">
                                    <ArchNode id="eisenhower" icon="bi-sliders" label="Eisenhower" sublabel="Actuators" color="green" onLaunch={handleLaunch} />
                                    <ArchNode id="bradley" icon="bi-arrows-move" label="Bradley" sublabel="Surfaces" color="green" onLaunch={handleLaunch} />
                                    <ArchNode id="armstrong" icon="bi-clipboard-check-fill" label="Armstrong" sublabel="Mission Engine" color="blue" onLaunch={handleLaunch} />
                                </div>
                            </div>

                            <div className="p-4 rounded-xl border border-white/5 bg-white/5">
                                <h4 className="text-[10px] text-slate-400 uppercase mb-3 font-bold">Environment & Comms</h4>
                                <div className="flex wrap gap-3">
                                    <ArchNode id="stilwell" icon="bi-mic-fill" label="Stilwell" sublabel="Secure Comms" color="emerald" onLaunch={handleLaunch} />
                                    <ArchNode id="tunner" icon="bi-cloud-lightning-rain-fill" label="Tunner" sublabel="Weather" color="blue" onLaunch={handleLaunch} />
                                    <ArchNode id="arnold" icon="bi-map-fill" label="Arnold" sublabel="Navigation" color="indigo" onLaunch={handleLaunch} />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="h-px w-full bg-gradient-to-r from-transparent via-slate-700 to-transparent"></div>

                    {/* Layer 4: Infrastructure & Compute Core */}
                    <div className="flex flex-col gap-4 relative">
                        <div className="absolute -left-6 top-0 bottom-0 w-1 bg-purple-500 opacity-50 rounded-full"></div>
                        <h3 className="text-sm font-bold text-purple-400 uppercase tracking-widest pl-4">Core Safety & Trust Layer</h3>
                        <div className="flex flex-wrap gap-6 pl-4">
                            <ArchNode id="blackbox" icon="bi-box-seam-fill" label="BlackBox" sublabel="Immutable Logs" color="orange" onLaunch={handleLaunch} />
                            <ArchNode id="mercutio" icon="bi-key-fill" label="Mercutio" sublabel="Identity Vault" color="yellow" onLaunch={handleLaunch} />
                            <ArchNode id="sentinel" icon="bi-shield-check" label="Sentinel" sublabel="Guardrails" color="red" onLaunch={handleLaunch} />
                            <ArchNode id="vance" icon="bi-lock-fill" label="Vance ITAR" sublabel="Export Control" color="red" onLaunch={handleLaunch} />
                            <ArchNode id="hil" icon="bi-motherboard-fill" label="LeMay HIL" sublabel="HW Simulation" color="amber" onLaunch={handleLaunch} />
                            <ArchNode id="grok" icon="bi-cpu-fill" label="Grok Brain" sublabel="AI Reasoning" color="purple" onLaunch={handleLaunch} />
                            <ArchNode id="npu_a" icon="bi-layers-fill" label="Edge NPU" sublabel="Tensor Core" color="blue" onLaunch={handleLaunch} />
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default SystemArchitecture;