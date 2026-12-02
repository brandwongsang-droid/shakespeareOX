import React, { useState } from 'react';

type CertType = 'PERSONNEL' | 'OPERATIONAL';

const FA_CERTS = [
    {
        id: 'C-ATP-9921',
        title: 'Airline Transport Pilot',
        issuer: 'FAA',
        issueDate: '12 MAY 2023',
        expiry: 'PERMANENT',
        ratings: ['AMEL', 'ASEL', 'INSTRUMENT'],
        status: 'ACTIVE',
        icon: 'bi-person-badge-fill'
    },
    {
        id: 'MED-CL1-001',
        title: 'First Class Medical',
        issuer: 'FAA AME',
        issueDate: '01 JAN 2025',
        expiry: '01 JAN 2026',
        ratings: ['NO LIMITATIONS'],
        status: 'ACTIVE',
        icon: 'bi-heart-pulse-fill'
    },
    {
        id: 'FCC-RR-X99',
        title: 'Restricted Radiotelephone',
        issuer: 'FCC',
        issueDate: '15 JUN 2020',
        expiry: 'LIFETIME',
        ratings: ['ENGLISH PROFICIENT'],
        status: 'ACTIVE',
        icon: 'bi-broadcast'
    }
];

const NAS_LOAS = [
    {
        id: 'B046-RVSM',
        title: 'RVSM Authorization',
        code: 'LOA B046',
        scope: 'FL290 - FL410',
        aircraft: 'N-SHAKE1',
        status: 'AUTHORIZED',
        icon: 'bi-arrow-down-up'
    },
    {
        id: 'A056-CPDLC',
        title: 'Data Link (CPDLC/ADS-C)',
        code: 'LOA A056',
        scope: 'US DOM / NAT HLA',
        aircraft: 'N-SHAKE1',
        status: 'AUTHORIZED',
        icon: 'bi-chat-dots-fill'
    },
    {
        id: 'C084-RNP',
        title: 'RNP AR APCH',
        code: 'LOA C084',
        scope: 'RNP 0.3 / RF LEGS',
        aircraft: 'N-SHAKE1',
        status: 'PROVISIONAL',
        icon: 'bi-geo-alt-fill'
    },
    {
        id: 'A061-EFB',
        title: 'Electronic Flight Bag',
        code: 'LOA A061',
        scope: 'CLASS 1 / TYPE B',
        aircraft: 'FLEET',
        status: 'AUTHORIZED',
        icon: 'bi-tablet-fill'
    }
];

const CredentialHub: React.FC = () => {
    const [activeTab, setActiveTab] = useState<CertType>('PERSONNEL');
    const [selectedCert, setSelectedCert] = useState<string | null>(null);

    return (
        <div className="h-full w-full bg-[#141414] text-slate-200 font-sans flex flex-col relative overflow-hidden border-2 border-orange-900/30 rounded-lg">
            {/* Header */}
            <div className="h-16 bg-[#1a1a1a] border-b border-white/10 flex items-center justify-between px-6 shrink-0">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded bg-orange-600/20 flex items-center justify-center border border-orange-600/50 shadow-[0_0_15px_rgba(234,88,12,0.2)]">
                        <i className="bi bi-wallet2 text-orange-500 text-xl"></i>
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-white tracking-widest uppercase">Hughes</h1>
                        <div className="text-[9px] text-orange-500/80 font-mono tracking-wider">CERTIFICATION & IDENTITY LEDGER</div>
                    </div>
                </div>
                
                {/* Tab Switcher */}
                <div className="flex p-1 bg-black/40 rounded border border-white/10">
                    <button 
                        onClick={() => setActiveTab('PERSONNEL')}
                        className={`px-4 py-1.5 rounded text-[10px] font-bold uppercase transition-all flex items-center gap-2 ${activeTab === 'PERSONNEL' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                        <i className="bi bi-person-fill"></i> FAA Personnel
                    </button>
                    <button 
                        onClick={() => setActiveTab('OPERATIONAL')}
                        className={`px-4 py-1.5 rounded text-[10px] font-bold uppercase transition-all flex items-center gap-2 ${activeTab === 'OPERATIONAL' ? 'bg-orange-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                        <i className="bi bi-airplane-engines-fill"></i> NAS Operational
                    </button>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden">
                
                {/* Cert List */}
                <div className="w-1/3 bg-[#111] border-r border-white/10 flex flex-col">
                    <div className="p-4 border-b border-white/10 bg-[#161616]">
                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                            {activeTab === 'PERSONNEL' ? 'Active Licenses' : 'Letters of Authorization'}
                        </h3>
                    </div>
                    <div className="flex-1 overflow-y-auto p-2 space-y-2">
                        {activeTab === 'PERSONNEL' ? (
                            FA_CERTS.map(cert => (
                                <div 
                                    key={cert.id}
                                    onClick={() => setSelectedCert(cert.id)}
                                    className={`p-3 rounded border cursor-pointer transition-all ${selectedCert === cert.id ? 'bg-blue-900/20 border-blue-500' : 'bg-[#1a1a1a] border-white/5 hover:border-white/20'}`}
                                >
                                    <div className="flex justify-between items-start mb-1">
                                        <div className="flex items-center gap-2">
                                            <i className={`bi ${cert.icon} ${selectedCert === cert.id ? 'text-blue-400' : 'text-slate-500'}`}></i>
                                            <span className="text-xs font-bold text-slate-200">{cert.title}</span>
                                        </div>
                                        <i className="bi bi-check-circle-fill text-green-500 text-xs"></i>
                                    </div>
                                    <div className="text-[10px] text-slate-500 font-mono ml-6">{cert.id}</div>
                                </div>
                            ))
                        ) : (
                            NAS_LOAS.map(loa => (
                                <div 
                                    key={loa.id}
                                    onClick={() => setSelectedCert(loa.id)}
                                    className={`p-3 rounded border cursor-pointer transition-all ${selectedCert === loa.id ? 'bg-orange-900/20 border-orange-500' : 'bg-[#1a1a1a] border-white/5 hover:border-white/20'}`}
                                >
                                    <div className="flex justify-between items-start mb-1">
                                        <div className="flex items-center gap-2">
                                            <i className={`bi ${loa.icon} ${selectedCert === loa.id ? 'text-orange-400' : 'text-slate-500'}`}></i>
                                            <span className="text-xs font-bold text-slate-200">{loa.code}</span>
                                        </div>
                                        <span className={`text-[9px] px-1.5 rounded font-bold ${loa.status === 'AUTHORIZED' ? 'bg-green-900/30 text-green-400' : 'bg-yellow-900/30 text-yellow-400'}`}>
                                            {loa.status === 'AUTHORIZED' ? 'AUTH' : 'PROV'}
                                        </span>
                                    </div>
                                    <div className="text-[10px] text-slate-500 font-mono ml-6">{loa.title}</div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Detail View (Digital Certificate) */}
                <div className="flex-1 bg-[#0a0a0a] relative p-8 flex flex-col items-center justify-center">
                    <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#fff_1px,transparent_1px)] bg-[size:20px_20px]"></div>
                    
                    {selectedCert ? (
                        activeTab === 'PERSONNEL' ? (
                            // FAA Personnel Card
                            <div className="w-full max-w-md bg-[#e2e8f0] text-slate-900 rounded-xl overflow-hidden shadow-2xl relative transform transition-all duration-500 rotate-0 hover:rotate-1">
                                {/* Header */}
                                <div className="bg-gradient-to-r from-blue-900 to-blue-800 p-4 text-white flex justify-between items-start">
                                    <div className="flex items-center gap-3">
                                        <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/Seal_of_the_United_States_Department_of_Transportation.svg/1200px-Seal_of_the_United_States_Department_of_Transportation.svg.png" className="w-10 h-10 opacity-90" alt="DOT" />
                                        <div>
                                            <div className="text-[10px] uppercase font-bold tracking-widest opacity-80">United States of America</div>
                                            <div className="text-sm font-serif font-bold">DEPARTMENT OF TRANSPORTATION</div>
                                            <div className="text-[10px] uppercase tracking-wider">Federal Aviation Administration</div>
                                        </div>
                                    </div>
                                </div>
                                
                                {/* Content */}
                                <div className="p-6 relative">
                                    <div className="absolute top-4 right-6 w-24 h-32 border border-slate-300 bg-slate-100 flex items-center justify-center">
                                        <i className="bi bi-person-fill text-6xl text-slate-300"></i>
                                    </div>
                                    
                                    <div className="space-y-4 max-w-[65%]">
                                        <div>
                                            <div className="text-[9px] text-slate-500 uppercase font-bold">Name</div>
                                            <div className="text-lg font-serif font-bold uppercase">SHAKESPEARE, WILLIAM</div>
                                        </div>
                                        <div>
                                            <div className="text-[9px] text-slate-500 uppercase font-bold">Address</div>
                                            <div className="text-xs font-serif uppercase">1599 GLOBE THEATRE WAY<br/>LONDON, UK</div>
                                        </div>
                                        <div className="flex gap-4">
                                            <div>
                                                <div className="text-[9px] text-slate-500 uppercase font-bold">Sex</div>
                                                <div className="text-xs font-serif font-bold">M</div>
                                            </div>
                                            <div>
                                                <div className="text-[9px] text-slate-500 uppercase font-bold">Height</div>
                                                <div className="text-xs font-serif font-bold">70 IN</div>
                                            </div>
                                            <div>
                                                <div className="text-[9px] text-slate-500 uppercase font-bold">Weight</div>
                                                <div className="text-xs font-serif font-bold">175</div>
                                            </div>
                                        </div>
                                        <div className="pt-2 border-t border-slate-300">
                                            <div className="text-[9px] text-blue-900 uppercase font-bold mb-1">
                                                {FA_CERTS.find(c => c.id === selectedCert)?.title}
                                            </div>
                                            <div className="text-[10px] font-mono text-slate-600">
                                                {FA_CERTS.find(c => c.id === selectedCert)?.ratings.join(' • ')}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-6 flex justify-between items-end">
                                        <div>
                                            <div className="text-[9px] text-slate-500 uppercase font-bold">Date of Issue</div>
                                            <div className="text-xs font-serif font-bold">{FA_CERTS.find(c => c.id === selectedCert)?.issueDate}</div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-[9px] text-slate-500 uppercase font-bold">Certificate Number</div>
                                            <div className="text-sm font-mono font-bold text-red-900">{selectedCert}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            // NAS Operational LOA
                            <div className="w-full max-w-lg bg-[#18181b] border border-orange-500/30 rounded-lg p-1 shadow-2xl relative">
                                <div className="border border-white/5 bg-[#0e0e10] p-6 rounded relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-4 opacity-10">
                                        <i className="bi bi-airplane-engines text-9xl"></i>
                                    </div>

                                    <div className="flex justify-between items-start mb-8 relative z-10">
                                        <div>
                                            <div className="text-[10px] text-orange-500 font-bold uppercase tracking-[0.2em] mb-1">National Airspace System</div>
                                            <h2 className="text-2xl font-bold text-white font-serif">LETTER OF AUTHORIZATION</h2>
                                            <div className="text-xs text-slate-400 font-mono mt-1">Flight Standards District Office (FSDO-17)</div>
                                        </div>
                                        <div className="w-16 h-16 border-2 border-orange-500/50 rounded-full flex items-center justify-center">
                                            <i className="bi bi-patch-check-fill text-3xl text-orange-500"></i>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-8 relative z-10 mb-8">
                                        <div>
                                            <div className="text-[9px] text-slate-500 uppercase font-bold mb-1">Authorization Code</div>
                                            <div className="text-xl font-mono text-orange-400 font-bold">{NAS_LOAS.find(c => c.id === selectedCert)?.code}</div>
                                        </div>
                                        <div>
                                            <div className="text-[9px] text-slate-500 uppercase font-bold mb-1">Effective Date</div>
                                            <div className="text-sm font-mono text-white">12 MAR 2024</div>
                                        </div>
                                        <div>
                                            <div className="text-[9px] text-slate-500 uppercase font-bold mb-1">Operator / Aircraft</div>
                                            <div className="text-sm font-mono text-white">SHAKESPEARE AIR / {NAS_LOAS.find(c => c.id === selectedCert)?.aircraft}</div>
                                        </div>
                                        <div>
                                            <div className="text-[9px] text-slate-500 uppercase font-bold mb-1">Scope of Operations</div>
                                            <div className="text-sm font-mono text-white">{NAS_LOAS.find(c => c.id === selectedCert)?.scope}</div>
                                        </div>
                                    </div>

                                    <div className="border-t border-white/10 pt-4 flex justify-between items-center relative z-10">
                                        <div className="flex flex-col">
                                            <span className="text-[9px] text-slate-600 uppercase font-bold">Digital Signature</span>
                                            <span className="font-mono text-[10px] text-orange-900/80 bg-orange-500/20 px-2 py-1 rounded">
                                                0x7F99...A2B1 verified
                                            </span>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-[9px] text-slate-500 uppercase font-bold">Principal Inspector</div>
                                            <div className="text-sm font-serif italic text-slate-300">J. Doolittle</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )
                    ) : (
                        <div className="text-center opacity-30">
                            <i className="bi bi-shield-lock text-6xl text-slate-500 mb-4 block"></i>
                            <span className="text-sm font-mono tracking-wider">SELECT CREDENTIAL TO VERIFY</span>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default CredentialHub;