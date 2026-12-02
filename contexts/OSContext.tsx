import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { WindowState, AppConfig, FlightTelemetry, ChatMessage } from '../types';
import { getAppById } from '../config/apps';

interface OSContextType {
    // System State
    booted: boolean;
    setBooted: (val: boolean) => void;
    
    // Window Management
    windows: WindowState[];
    activeWindowId: string | null;
    launchApp: (app: AppConfig) => void;
    closeWindow: (id: string) => void;
    focusWindow: (id: string) => void;
    toggleMinimize: (id: string) => void;
    toggleMaximize: (id: string) => void;
    moveWindowToDesktop: (id: string, desktopIndex: number) => void;
    
    // Multiple Desktop Management
    activeDesktop: number;
    setActiveDesktop: (idx: number) => void;
    
    // Telemetry & Data Bus
    telemetry: FlightTelemetry;
    healthData: {time: string, engineOutput: number, shieldIntegrity: number}[];
    messages: ChatMessage[];
    addMessage: (msg: ChatMessage) => void;
}

const OSContext = createContext<OSContextType | undefined>(undefined);

export const OSProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    // --- State ---
    const [booted, setBooted] = useState(false);
    const [windows, setWindows] = useState<WindowState[]>([]);
    const [activeWindowId, setActiveWindowId] = useState<string | null>(null);
    const [activeDesktop, setActiveDesktop] = useState(0);
    
    // Telemetry
    const [telemetry, setTelemetry] = useState<FlightTelemetry>({
        altitude: 12450,
        velocity: 2800,
        fuel: 85,
        engineTemp: 650
    });

    const [healthData, setHealthData] = useState<{time: string, engineOutput: number, shieldIntegrity: number}[]>([
        { time: '00:00', engineOutput: 85, shieldIntegrity: 100 },
        { time: '00:01', engineOutput: 88, shieldIntegrity: 100 },
        { time: '00:02', engineOutput: 82, shieldIntegrity: 98 },
        { time: '00:03', engineOutput: 90, shieldIntegrity: 99 },
        { time: '00:04', engineOutput: 87, shieldIntegrity: 100 },
    ]);

    const [messages, setMessages] = useState<ChatMessage[]>([
        { id: '1', role: 'model', text: 'Systems nominal. Awaiting command, Captain.', timestamp: new Date() }
    ]);

    // --- Simulation Loop (The "Heartbeat") ---
    useEffect(() => {
        if (!booted) return;
        const interval = setInterval(() => {
            setTelemetry(prev => ({
                altitude: prev.altitude + (Math.random() - 0.5) * 50,
                velocity: prev.velocity + (Math.random() - 0.5) * 20,
                fuel: Math.max(0, prev.fuel - 0.005),
                engineTemp: Math.min(1200, Math.max(200, prev.engineTemp + (Math.random() - 0.5) * 15))
            }));

            setHealthData(prev => {
                const newData = [...prev.slice(1), {
                    time: new Date().toLocaleTimeString([], {minute: '2-digit', second:'2-digit'}),
                    engineOutput: Math.min(100, Math.max(50, 85 + (Math.random() - 0.5) * 20)),
                    shieldIntegrity: Math.min(100, Math.max(0, 98 + (Math.random() - 0.5) * 5))
                }];
                return newData;
            });
        }, 1000);
        return () => clearInterval(interval);
    }, [booted]);

    // --- Actions ---

    const focusWindow = (id: string) => {
        setActiveWindowId(id);
        setWindows(prev => prev.map(w => ({
            ...w,
            zIndex: w.id === id ? 100 : (w.zIndex < 100 ? w.zIndex : 10)
        })).sort((a, b) => a.zIndex - b.zIndex));
    };

    const launchApp = (appConfig: AppConfig) => {
        const existing = windows.find(w => w.appId === appConfig.id);
        if (existing) {
            if (existing.isMinimized) toggleMinimize(existing.id);
            if (existing.desktopIndex !== undefined && existing.desktopIndex !== activeDesktop) {
                setActiveDesktop(existing.desktopIndex);
            }
            focusWindow(existing.id);
            return;
        }

        const startX = 100 + (windows.length * 40);
        const startY = 100 + (windows.length * 40);

        const isBigApp = ['f14', 'f15', 'f16', 'ch47', 't7a', 'v22', 'aes', 'aes-portal', 'tsa', 'ats', 'atm', 'macarthur', 'doolittle', 'eisenhower', 'grok', 'npu_a', 'patton', 'bradley', 'tunner', 'wainwright', 'earhart', 'yeager', 'compliance', 'stilwell', 'arnold', 'swim', 'hughes', 'sentinel', 'sys_arch', 'blackoak', 'ai_diag', 'q117', 'health'].includes(appConfig.id);
        const width = isBigApp ? 1000 : 600;
        const height = isBigApp ? 700 : 450;
        const autoMaximize = ['f14', 'f15', 'f16', 'ch47', 't7a', 'v22', 'q117'].includes(appConfig.id);

        const newWin: WindowState = {
            id: `win-${Date.now()}`,
            appId: appConfig.id,
            title: appConfig.name,
            isOpen: true,
            isMinimized: false,
            isMaximized: autoMaximize,
            zIndex: 100,
            position: { x: startX, y: startY },
            size: { width, height },
            desktopIndex: activeDesktop
        };
        setWindows(prev => [...prev, newWin]);
        setActiveWindowId(newWin.id);
    };

    const closeWindow = (id: string) => {
        setWindows(prev => prev.filter(w => w.id !== id));
    };

    const toggleMinimize = (id: string) => {
        setWindows(prev => prev.map(w => w.id === id ? { ...w, isMinimized: !w.isMinimized } : w));
    };

    const toggleMaximize = (id: string) => {
        setWindows(prev => prev.map(w => w.id === id ? { ...w, isMaximized: !w.isMaximized } : w));
    };

    const moveWindowToDesktop = (id: string, desktopIndex: number) => {
        setWindows(prev => prev.map(w => w.id === id ? { ...w, desktopIndex } : w));
    };

    const addMessage = (msg: ChatMessage) => {
        setMessages(prev => [...prev, msg]);
    };

    return (
        <OSContext.Provider value={{
            booted, setBooted,
            windows, activeWindowId,
            launchApp, closeWindow, focusWindow, toggleMinimize, toggleMaximize,
            moveWindowToDesktop,
            activeDesktop, setActiveDesktop,
            telemetry, healthData, messages, addMessage
        }}>
            {children}
        </OSContext.Provider>
    );
};

export const useOS = () => {
    const context = useContext(OSContext);
    if (!context) throw new Error("useOS must be used within an OSProvider");
    return context;
};