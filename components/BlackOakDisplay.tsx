import React, { useState } from 'react';

interface Asset {
    id: string;
    tail: string;
    model: string;
    price: number; // Total Valuation
    tokens: number; // Total Supply
    available: number;
    tokenPrice: number;
    yield: number; // APY
    image: string;
}

const ASSETS: Asset[] = [
    { id: 'BLK-01', tail: 'N-700BO', model: 'Gulfstream G700', price: 75000000, tokens: 1000000, available: 45000, tokenPrice: 75.00, yield: 4.2, image: 'bi-airplane-fill' },
    { id: 'BLK-02', tail: 'N-650ER', model: 'Gulfstream G650ER', price: 62000000, tokens: 1000000, available: 120000, tokenPrice: 62.00, yield: 3.8, image: 'bi-jet-fighter' }, // Using jet icon as proxy
    { id: 'BLK-03', tail: 'N-350CL', model: 'Challenger 350', price: 28000000, tokens: 500000, available: 0, tokenPrice: 56.00, yield: 5.1, image: 'bi-send-fill' },
];

const BlackOakDisplay: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'FLEET' | 'TOKENIZE' | 'CONCIERGE'>('TOKENIZE');
    const [selectedAsset, setSelectedAsset] = useState<Asset>(ASSETS[0]);

    return (
        <div className="h-full w-full bg-[#050505] text-[#d4af37] font-sans flex flex-col relative overflow-hidden">
            {/* Luxury Texture Background */}
            <div className="absolute inset-0 opacity-20" style={{ 
                backgroundImage: 'repeating-linear-gradient(45deg, #111 25%, transparent 25%, transparent 75%, #111 75%, #111), repeating-linear-gradient(45deg, #111 25%, #000 25%, #000 75%, #111 75%, #111)',
                backgroundPosition: '0 0, 10px 10px',
                backgroundSize: '20px 20px'
            }}></div>

            {/* Header */}
            <div className="h-20 border-b border-[#d4af37]/30 bg-[#0a0a0a] flex items-center justify-between px-8 z-10">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 border border-[#d4af37] flex items-center justify-center rotate-45 bg-[#d4af37]/10">
                        <i className="bi bi-tree-fill text-2xl -rotate-45 text-[#d4af37]"></i>
                    </div>
                    <div>
                        <h1 className="text-2xl font-serif tracking-widest text-[#fcfcfc] uppercase">Black Oak</h1>
                        <div className="text-[10px] text-[#d4af37] uppercase tracking-[0.3em]">Private Aviation Ledger</div>
                    </div>
                </div>
                <div className="flex gap-6">
                    {['FLEET', 'TOKENIZE', 'CONCIERGE'].map(tab => (
                        <button 
                            key={tab}
                            onClick={() => setActiveTab(tab as any)}
                            className={`text-xs font-bold tracking-widest uppercase py-2 px-4 border-b-2 transition-all ${activeTab === tab ? 'border-[#d4af37] text-white' : 'border-transparent text-gray-600 hover:text-[#d4af37]'}`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden z-10 p-8 gap-8">
                
                {/* Left: Asset Selector */}
                <div className="w-80 flex flex-col gap-4">
                    {ASSETS.map(asset => (
                        <div 
                            key={asset.id}
                            onClick={() => setSelectedAsset(asset)}
                            className={`p-6 border cursor-pointer transition-all duration-300 relative group overflow-hidden ${selectedAsset.id === asset.id ? 'bg-[#111] border-[#d4af37]' : 'bg-[#0a0a0a] border-gray-800 hover:border-[#d4af37]/50'}`}
                        >
                            <div className="flex justify-between items-start mb-2">
                                <span className="text-xl text-white font-serif">{asset.tail}</span>
                                {asset.available === 0 && <span className="text-[9px] bg-red-900/30 text-red-400 border border-red-900 px-2 py-1">SOLD OUT</span>}
                            </div>
                            <div className="text-xs text-gray-500 uppercase tracking-wider mb-4">{asset.model}</div>
                            
                            <div className="flex justify-between items-end">
                                <div>
                                    <div className="text-[9px] text-[#d4af37]/70 uppercase">Token Price</div>
                                    <div className="text-lg font-mono text-white">${asset.tokenPrice.toFixed(2)}</div>
                                </div>
                                <div className="text-right">
                                    <div className="text-[9px] text-[#d4af37]/70 uppercase">Yield</div>
                                    <div className="text-lg font-mono text-green-400">{asset.yield}%</div>
                                </div>
                            </div>
                            
                            {selectedAsset.id === asset.id && <div className="absolute right-0 top-0 w-2 h-2 bg-[#d4af37]"></div>}
                        </div>
                    ))}
                </div>

                {/* Center: Tokenization Interface */}
                <div className="flex-1 bg-[#0a0a0a] border border-[#d4af37]/20 p-8 flex flex-col relative">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <i className="bi bi-qr-code-scan text-9xl text-[#d4af37]"></i>
                    </div>

                    <h2 className="text-3xl font-serif text-white mb-2">{selectedAsset.model}</h2>
                    <div className="text-sm text-[#d4af37] font-mono mb-8 uppercase tracking-widest">Asset ID: {selectedAsset.id} // Hash: 88A...F12</div>

                    {activeTab === 'TOKENIZE' && (
                        <div className="grid grid-cols-2 gap-12">
                            <div>
                                <div className="mb-6">
                                    <h3 className="text-xs text-gray-500 uppercase border-b border-gray-800 pb-2 mb-4">Ownership Distribution</h3>
                                    <div className="h-4 w-full bg-gray-900 rounded-full overflow-hidden flex">
                                        <div className="h-full bg-[#d4af37]" style={{ width: `${((selectedAsset.tokens - selectedAsset.available) / selectedAsset.tokens) * 100}%` }}></div>
                                    </div>
                                    <div className="flex justify-between mt-2 text-[10px] text-gray-400 font-mono">
                                        <span>DISTRIBUTED: {(selectedAsset.tokens - selectedAsset.available).toLocaleString()}</span>
                                        <span>AVAILABLE: {selectedAsset.available.toLocaleString()}</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 bg-[#111] border border-gray-800">
                                        <div className="text-[10px] text-gray-500 uppercase">Valuation</div>
                                        <div className="text-xl text-white font-serif">${(selectedAsset.price / 1000000).toFixed(1)}M</div>
                                    </div>
                                    <div className="p-4 bg-[#111] border border-gray-800">
                                        <div className="text-[10px] text-gray-500 uppercase">Block Height</div>
                                        <div className="text-xl text-white font-serif">#19,204</div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col justify-end">
                                <div className="bg-[#111] border border-[#d4af37]/30 p-6">
                                    <div className="flex justify-between items-center mb-6">
                                        <span className="text-sm text-white uppercase tracking-widest">Purchase Tokens</span>
                                        <span className="text-xs text-[#d4af37] font-mono">1 TKN = ${selectedAsset.tokenPrice}</span>
                                    </div>
                                    
                                    <div className="flex gap-4 mb-6">
                                        <input type="number" placeholder="AMOUNT" className="bg-black border border-gray-700 text-white p-3 flex-1 font-mono focus:border-[#d4af37] outline-none" />
                                        <div className="p-3 bg-gray-900 border border-gray-800 text-gray-400 font-mono">USDC</div>
                                    </div>

                                    <button className="w-full py-4 bg-[#d4af37] text-black font-bold uppercase tracking-[0.2em] hover:bg-[#fceda8] transition-colors">
                                        Execute Smart Contract
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'FLEET' && (
                        <div className="h-full flex items-center justify-center text-center">
                            <div>
                                <i className="bi bi-geo-alt text-[#d4af37] text-4xl mb-4 block"></i>
                                <h3 className="text-xl text-white font-serif">Currently in Flight</h3>
                                <p className="text-sm text-gray-500 mt-2 font-mono">VHHH (Hong Kong) &rarr; EGLL (London)</p>
                                <div className="mt-8 text-[#d4af37] border border-[#d4af37] px-6 py-2 uppercase text-xs tracking-widest hover:bg-[#d4af37] hover:text-black cursor-pointer transition-colors">
                                    Track on Map
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'CONCIERGE' && (
                        <div className="h-full flex flex-col justify-center max-w-md mx-auto w-full gap-4">
                            <input type="text" placeholder="PICKUP LOCATION" className="bg-transparent border-b border-gray-700 text-white p-3 font-serif placeholder:text-gray-600 focus:border-[#d4af37] outline-none" />
                            <input type="text" placeholder="DESTINATION" className="bg-transparent border-b border-gray-700 text-white p-3 font-serif placeholder:text-gray-600 focus:border-[#d4af37] outline-none" />
                            <input type="date" className="bg-transparent border-b border-gray-700 text-white p-3 font-serif placeholder:text-gray-600 focus:border-[#d4af37] outline-none" />
                            <button className="mt-8 py-4 border border-[#d4af37] text-[#d4af37] font-bold uppercase tracking-[0.2em] hover:bg-[#d4af37] hover:text-black transition-colors">
                                Request Aircraft
                            </button>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default BlackOakDisplay;