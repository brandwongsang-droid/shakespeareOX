import React from 'react';
import { useBlackBox } from '../contexts/BlackBoxContext';

const BlackBoxBadge: React.FC<{ appId: string }> = ({ appId }) => {
    const { chain, lastBlock } = useBlackBox();
    const isActive = lastBlock?.appId === appId && lastBlock?.status === 'VALIDATING';

    return (
        <div className="flex items-center gap-3 px-3 py-1.5 bg-black/60 border border-[#FF6B00]/30 rounded-md backdrop-blur-md shadow-lg group">
            <div className="relative">
                <div className={`w-2.5 h-2.5 rounded-sm ${isActive ? 'bg-[#FF6B00] animate-ping' : 'bg-[#FF6B00]/40'}`}></div>
                <div className="absolute inset-0 w-2.5 h-2.5 bg-[#FF6B00] rounded-sm opacity-20"></div>
            </div>
            <div className="flex flex-col">
                <span className="text-[8px] font-black text-[#FF6B00] tracking-[0.2em] uppercase leading-none">BlackBox SBB-1</span>
                <span className="text-[7px] text-slate-500 font-mono mt-0.5">CHAIN_HEIGHT: #{chain.length - 1}</span>
            </div>
            {isActive && (
                <div className="ml-2 px-1 bg-[#FF6B00]/10 border border-[#FF6B00]/20 rounded">
                    <span className="text-[6px] font-bold text-[#FF6B00] animate-pulse">SEALING...</span>
                </div>
            )}
        </div>
    );
};

export default BlackBoxBadge;
