import React, { useState } from 'react';
import { useOS } from '../contexts/OSContext';
import { getAppById } from '../config/apps';

type LicenseType = 'NAS' | 'FAA' | 'MILITARY' | 'COMMERCIAL';

const AESPortal: React.FC = () => {
  const { launchApp } = useOS();
  const [authStep, setAuthStep] = useState<'LOGIN' | 'DASHBOARD'>('LOGIN');
  const [license, setLicense] = useState<LicenseType | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = (selectedLicense: LicenseType) => {
    setLoading(true);
    setTimeout(() => {
        setLicense(selectedLicense);
        setAuthStep('DASHBOARD');
        setLoading(false);
    }, 1500);
  };

  const handleLaunch = (id: string) => {
      const app = getAppById(id);
      if (app) launchApp(app);
  };

  // --- Licensing Guardrails ---

  // 1. NAS (Public/Standard)
  const NAS_APPS = [
      { id: 'aes', name: 'AES Surveillance', icon: 'bi-radar', desc: 'Advanced Airspace System' },
      { id: 'ats', name: 'ATS Module', icon: 'bi-broadcast', desc: 'Air Traffic Services' },
      { id: 'atm', name: 'ATM Module', icon: 'bi-diagram-3', desc: 'Surface & Gate Ops' },
      { id: 'tunner', name: 'Tunner WX', icon: 'bi-cloud-lightning-rain-fill', desc: 'Meteorological Intel' },
      { id: 'earhart', name: 'Earhart AIM', icon: 'bi-database-fill-check', desc: 'Aeronautical Oracle' },
      { id: 'tsa', name: 'TSA Overwatch', icon: 'bi-person-badge-fill', desc: 'Screening & Identity' },
  ];

  // 2. FAA (Regulator)
  const FAA_APPS = [
      ...NAS_APPS,
      { id: 'compliance', name: 'FAA Compliance', icon: 'bi-file-earmark-check-fill', desc: 'DO-178C / Ground Ops' },
      { id: 'yeager', name: 'Yeager UTM', icon: 'bi-airplane-engines', desc: 'UAS Traffic Mgmt' },
      { id: 'logs', name: 'Compliance Logs', icon: 'bi-file-earmark-lock', desc: 'Immutable Ledger' },
  ];

  // 3. Military / Defense Contractor
  const MILITARY_APPS = [
      { id: 'f14', name: 'F-14 Tomcat', icon: 'bi-airplane-engines', desc: 'Air Superiority' },
      { id: 'f16', name: 'F-16 Falcon', icon: 'bi-send-fill', desc: 'Multirole Fighter' },
      { id: 'ch47', name: 'CH-47 Chinook', icon: 'bi-fan', desc: 'Heavy Lift' },
      { id: 'patton', name: 'Patton Cmd', icon: 'bi-crosshair', desc: 'Surveillance' },
      { id: 'doolittle', name: 'Doolittle IFF', icon: 'bi-shield-lock-fill', desc: 'Auth Suite' },
      { id: 'aes', name: 'AES Tactical', icon: 'bi-radar', desc: 'Airspace' },
  ];

  // 4. Commercial (Black Oak / Private Jet)
  const COMMERCIAL_APPS = [
      { id: 'blackoak', name: 'Black Oak', icon: 'bi-tree-fill', desc: 'Private Aviation & Asset Tokenization' },
      { id: 'tunner', name: 'Tunner WX', icon: 'bi-cloud-lightning-rain-fill', desc: 'Weather Planning' },
      { id: 'aes', name: 'AES View', icon: 'bi-radar', desc: 'Traffic Monitor' },
      { id: 'hughes', name: 'Credential Hub', icon: 'bi-person-vcard-fill', desc: 'Pilot Licensing' },
  ];

  const getAppsForLicense = () => {
      switch (license) {
          case 'FAA': return FAA_APPS;
          case 'MILITARY': return MILITARY_APPS;
          case 'COMMERCIAL': return COMMERCIAL_APPS;
          default: return NAS_APPS;
      }
  };

  const activeApps = getAppsForLicense();

  if (authStep === 'LOGIN') {
      return (
          <div className="h-full w-full bg-[#0a0a0a] flex items-center justify-center relative overflow-hidden font-sans">
              {/* Background Elements */}
              <div className="absolute inset-0 opacity-20" style={{ 
                  backgroundImage: 'radial-gradient(circle at 50% 50%, #1e3a8a 0%, transparent 60%)',
              }}></div>
              <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:20px_20px]"></div>

              <div className="w-[600px] bg-[#111] border border-slate-700 rounded-xl p-8 shadow-2xl relative z-10 flex flex-col">
                  <div className="text-center mb-8">
                      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-800 border border-slate-600 mb-4 shadow-[0_0_20px_rgba(59,130,246,0.3)]">
                          <i className="bi bi-shield-lock-fill text-3xl text-blue-500"></i>
                      </div>
                      <h1 className="text-xl font-bold text-white tracking-widest uppercase">Shakespeare Licensing Portal</h1>
                      <p className="text-xs text-slate-500 mt-2">Select Operating Environment</p>
                  </div>

                  {loading ? (
                      <div className="flex flex-col items-center py-12">
                          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                          <div className="text-xs text-blue-400 font-mono animate-pulse">PROVISIONING ENVIRONMENT GUARDRAILS...</div>
                      </div>
                  ) : (
                      <div className="grid grid-cols-2 gap-4">
                          <button 
                              onClick={() => handleLogin('NAS')}
                              className="group relative overflow-hidden rounded-lg bg-slate-800 border border-slate-700 hover:border-blue-500 p-4 transition-all duration-300 text-left"
                          >
                              <div className="flex items-center gap-3 mb-2">
                                  <i className="bi bi-clouds-fill text-blue-400 text-xl"></i>
                                  <span className="font-bold text-slate-200">NAS Standard</span>
                              </div>
                              <p className="text-[10px] text-slate-500">Public Airspace, Weather, & Flight Data.</p>
                          </button>

                          <button 
                              onClick={() => handleLogin('FAA')}
                              className="group relative overflow-hidden rounded-lg bg-slate-800 border border-slate-700 hover:border-green-500 p-4 transition-all duration-300 text-left"
                          >
                              <div className="flex items-center gap-3 mb-2">
                                  <i className="bi bi-building text-green-400 text-xl"></i>
                                  <span className="font-bold text-slate-200">FAA Regulator</span>
                              </div>
                              <p className="text-[10px] text-slate-500">Compliance, ATS Control, & UTM Oversight.</p>
                          </button>

                          <button 
                              onClick={() => handleLogin('MILITARY')}
                              className="group relative overflow-hidden rounded-lg bg-slate-800 border border-slate-700 hover:border-orange-500 p-4 transition-all duration-300 text-left"
                          >
                              <div className="flex items-center gap-3 mb-2">
                                  <i className="bi bi-jet-fighter-fill text-orange-400 text-xl"></i>
                                  <span className="font-bold text-slate-200">Defense</span>
                              </div>
                              <p className="text-[10px] text-slate-500">Tactical Platforms, Surveillance, & EW Suites.</p>
                          </button>

                          <button 
                              onClick={() => handleLogin('COMMERCIAL')}
                              className="group relative overflow-hidden rounded-lg bg-slate-800 border border-slate-700 hover:border-[#d4af37] p-4 transition-all duration-300 text-left"
                          >
                              <div className="flex items-center gap-3 mb-2">
                                  <i className="bi bi-briefcase-fill text-[#d4af37] text-xl"></i>
                                  <span className="font-bold text-slate-200">Commercial</span>
                              </div>
                              <p className="text-[10px] text-slate-500">Black Oak, Asset Tokenization, & Fleet Management.</p>
                          </button>
                      </div>
                  )}
                  
                  <div className="mt-8 pt-4 border-t border-slate-800 flex justify-between text-[10px] text-slate-600 font-mono">
                      <span>SECURE CONNECTION</span>
                      <span>TLS 1.3 // AES-256</span>
                  </div>
              </div>
          </div>
      );
  }

  return (
      <div className="h-full w-full bg-[#0d0d12] flex flex-col font-sans">
          {/* Header */}
          <div className="h-16 bg-[#111] border-b border-slate-800 flex items-center justify-between px-6">
              <div className="flex items-center gap-3">
                  <i className="bi bi-grid-3x3-gap-fill text-slate-400"></i>
                  <div>
                      <h2 className="text-sm font-bold text-white tracking-wider">APP PORTAL</h2>
                      <div className="text-[10px] text-slate-500 uppercase">License: {license}</div>
                  </div>
              </div>
              <div className="flex items-center gap-4">
                  <div className="text-right hidden sm:block">
                      <div className="text-xs text-slate-300 font-bold">Cpt. Shakespeare</div>
                      <div className="text-[10px] text-green-500">Auth Verified</div>
                  </div>
                  <button onClick={() => setAuthStep('LOGIN')} className="p-2 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-colors" title="Switch License">
                      <i className="bi bi-box-arrow-right"></i>
                  </button>
              </div>
          </div>

          {/* App Grid */}
          <div className="flex-1 p-8 overflow-y-auto">
              <div className="max-w-5xl mx-auto">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-6 border-b border-slate-800 pb-2">
                      Authorized Modules
                  </h3>
                  
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                      {activeApps.map(app => (
                          <button 
                              key={app.id}
                              onClick={() => handleLaunch(app.id)}
                              className="group bg-[#15151a] hover:bg-[#1a1a20] border border-slate-800 hover:border-blue-500/50 rounded-xl p-6 flex flex-col items-center text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                          >
                              <div className="w-16 h-16 rounded-2xl bg-[#0a0a0a] border border-slate-700 group-hover:border-blue-500 flex items-center justify-center mb-4 transition-colors">
                                  <i className={`bi ${app.icon} text-3xl text-slate-400 group-hover:text-blue-400 transition-colors`}></i>
                              </div>
                              <h4 className="text-sm font-bold text-slate-200 group-hover:text-white mb-1">{app.name}</h4>
                              <p className="text-[10px] text-slate-500 group-hover:text-slate-400">{app.desc}</p>
                          </button>
                      ))}
                  </div>
              </div>
          </div>
      </div>
  );
};

export default AESPortal;