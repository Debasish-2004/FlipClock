import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { DEFAULT_DAY_START, DEFAULT_TIMEZONE, type TimeSettings } from '../utils/timeUtils';

interface SettingsContextType extends TimeSettings {
    updateSettings: (newSettings: Partial<TimeSettings>) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const useSettings = () => {
    const context = useContext(SettingsContext);
    if (!context) {
        throw new Error('useSettings must be used within a SettingsProvider');
    }
    return context;
};

interface SettingsProviderProps {
    children: ReactNode;
}

export const SettingsProvider: React.FC<SettingsProviderProps> = ({ children }) => {
    const [settings, setSettings] = useState<TimeSettings>(() => {
        const saved = localStorage.getItem('flip-clock-settings');
        return saved ? JSON.parse(saved) : { dayStart: DEFAULT_DAY_START, timeZone: DEFAULT_TIMEZONE };
    });

    useEffect(() => {
        localStorage.setItem('flip-clock-settings', JSON.stringify(settings));
    }, [settings]);

    const updateSettings = (newSettings: Partial<TimeSettings>) => {
        setSettings(prev => ({ ...prev, ...newSettings }));
    };

    return (
        <SettingsContext.Provider value={{ ...settings, updateSettings }}>
            {children}
        </SettingsContext.Provider>
    );
};
