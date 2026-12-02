import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Block } from '../types';

interface BlackBoxContextType {
    chain: Block[];
    addBlock: (appId: string, data: string) => void;
    isChainValid: boolean;
    lastBlock: Block | null;
}

const BlackBoxContext = createContext<BlackBoxContextType | undefined>(undefined);

const mockHash = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return Math.abs(hash).toString(16).toUpperCase().padStart(8, '0');
};

export const BlackBoxProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [chain, setChain] = useState<Block[]>([]);
    const [isChainValid, setIsChainValid] = useState(true);

    // Genesis Block
    useEffect(() => {
        const genesisData = "SYSTEM_INITIALIZED_SEPA_PROTOCOL_v1.0";
        const genesisHash = mockHash("0" + genesisData);
        setChain([{
            index: 0,
            timestamp: new Date().toISOString(),
            data: genesisData,
            prevHash: "00000000",
            hash: genesisHash,
            appId: "KERNEL",
            status: 'SEALED'
        }]);
    }, []);

    const addBlock = (appId: string, data: string) => {
        setChain(prev => {
            const lastBlock = prev[prev.length - 1];
            if (!lastBlock) return prev;

            const newIndex = lastBlock.index + 1;
            const timestamp = new Date().toISOString();
            const hash = mockHash(lastBlock.hash + timestamp + data);

            const newBlock: Block = {
                index: newIndex,
                timestamp,
                data,
                prevHash: lastBlock.hash,
                hash,
                appId,
                status: 'VALIDATING'
            };

            const updated = [...prev, newBlock];
            
            // Simulate cryptographic sealing delay
            setTimeout(() => {
                setChain(current => current.map(b => b.index === newIndex ? { ...b, status: 'SEALED' } : b));
            }, 1200);

            return updated;
        });
    };

    const lastBlock = chain.length > 0 ? chain[chain.length - 1] : null;

    return (
        <BlackBoxContext.Provider value={{ chain, addBlock, isChainValid, lastBlock }}>
            {children}
        </BlackBoxContext.Provider>
    );
};

export const useBlackBox = () => {
    const context = useContext(BlackBoxContext);
    if (!context) throw new Error("useBlackBox must be used within a BlackBoxProvider");
    return context;
};
