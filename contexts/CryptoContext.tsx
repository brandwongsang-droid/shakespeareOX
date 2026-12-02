import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface CryptoState {
    pufEntropy: number[];
    fingerprint: string;
    vaultState: 'HARDWARE_LOCKED' | 'ATTESTING' | 'DECRYPTED' | 'ENTROPY_COLLAPSE';
    attestationStatus: 'SECURE' | 'PENDING' | 'TAMPER_DETECTED';
    lastRotation: string;
    mode: string;
    integrityScore: number;
}

interface CryptoContextType {
    crypto: CryptoState;
    triggerSelfDestruct: () => void;
    performAttestation: () => void;
}

const CryptoContext = createContext<CryptoContextType | undefined>(undefined);

export const CryptoProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [crypto, setCrypto] = useState<CryptoState>({
        pufEntropy: new Array(12).fill(0),
        fingerprint: "HBZK-" + "0".repeat(24),
        vaultState: 'DECRYPTED',
        attestationStatus: 'SECURE',
        lastRotation: 'STABLE',
        mode: 'AES-XTS-512-PQ (Quantum Resistant)',
        integrityScore: 100
    });

    useEffect(() => {
        const interval = setInterval(() => {
            setCrypto(prev => {
                if (prev.vaultState === 'ENTROPY_COLLAPSE') return prev;
                
                return {
                    ...prev,
                    pufEntropy: prev.pufEntropy.map(() => Math.random() * 100),
                    // Silicon jitter simulation - key stays bound to physical variance
                    fingerprint: "HBZK-" + Array.from({length: 24}, () => Math.floor(Math.random()*16).toString(16)).join('').toUpperCase(),
                    integrityScore: Math.max(95, Math.min(100, prev.integrityScore + (Math.random() - 0.5)))
                };
            });
        }, 150);
        return () => clearInterval(interval);
    }, []);

    const triggerSelfDestruct = () => {
        setCrypto(prev => ({ 
            ...prev, 
            vaultState: 'ENTROPY_COLLAPSE', 
            attestationStatus: 'TAMPER_DETECTED',
            integrityScore: 0,
            pufEntropy: prev.pufEntropy.map(() => 0),
            fingerprint: "NULL_REDACTED"
        }));
        console.error("CRITICAL: ENTROPY COLLAPSE INITIATED. ENCRYPTION KEYS WIPED FROM SILICON.");
    };

    const performAttestation = () => {
        setCrypto(prev => ({ ...prev, vaultState: 'ATTESTING' }));
        setTimeout(() => {
            setCrypto(prev => ({ ...prev, vaultState: 'DECRYPTED', lastRotation: new Date().toLocaleTimeString() }));
        }, 1500);
    };

    return (
        <CryptoContext.Provider value={{ crypto, triggerSelfDestruct, performAttestation }}>
            {children}
        </CryptoContext.Provider>
    );
};

export const useCrypto = () => {
    const context = useContext(CryptoContext);
    if (!context) throw new Error("useCrypto must be used within a CryptoProvider");
    return context;
};
