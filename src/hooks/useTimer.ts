import { useState, useEffect, useRef, useCallback } from 'react';

export interface TimerState {
    isRunning: boolean;
    startTime: number | null; // Start of the current running segment
    elapsedMs: number; // Total accumulated time before the current segment
    lastTick: number | null;
    originalStartTime: number | null; // The very first start time of the session
}

const STORAGE_KEY = 'flip-clock-timer-state';

export const useTimer = () => {
    const [state, setState] = useState<TimerState>(() => {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved ? JSON.parse(saved) : { isRunning: false, startTime: null, elapsedMs: 0, lastTick: null, originalStartTime: null };
    });

    const intervalRef = useRef<number | null>(null);

    // Persist state
    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }, [state]);

    // Timer tick logic
    useEffect(() => {
        if (state.isRunning) {
            intervalRef.current = window.setInterval(() => {
                setState(prev => {
                    return { ...prev, lastTick: Date.now() };
                });
            }, 1000);
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [state.isRunning]);

    const start = useCallback(() => {
        if (!state.isRunning) {
            setState(prev => ({
                ...prev,
                isRunning: true,
                startTime: Date.now(),
                lastTick: Date.now(),
                // If we are starting from 0 elapsed, this is a new session.
                // If we are resuming (elapsed > 0), keep the original start time.
                // If originalStartTime is null, it's a new session or a legacy state, so set it.
                originalStartTime: prev.originalStartTime || Date.now()
            }));
        }
    }, [state.isRunning]);

    const pause = useCallback(() => {
        if (state.isRunning) {
            const now = Date.now();
            setState(prev => {
                const additionalElapsed = prev.startTime ? now - prev.startTime : 0;
                return {
                    ...prev,
                    isRunning: false,
                    elapsedMs: prev.elapsedMs + additionalElapsed,
                    startTime: null,
                    lastTick: null,
                    // originalStartTime persists
                };
            });
        }
    }, [state.isRunning]);

    const stop = useCallback(() => {
        const now = Date.now();
        let finalElapsed = state.elapsedMs;
        // If running, we need to add the current segment
        if (state.isRunning && state.startTime) {
            finalElapsed += (now - state.startTime);
        }

        // Capture session data
        // Use originalStartTime if available, otherwise fallback to "now - duration"
        const startMs = state.originalStartTime || (now - finalElapsed);

        const sessionData = {
            startMs: startMs,
            endMs: now,
            durationMs: finalElapsed
        };

        // Reset everything
        setState({ isRunning: false, startTime: null, elapsedMs: 0, lastTick: null, originalStartTime: null });

        return sessionData;

    }, [state]);

    // Derived current total duration
    const currentDurationJs = state.isRunning && state.startTime
        ? state.elapsedMs + (Date.now() - state.startTime)
        : state.elapsedMs;

    return {
        isRunning: state.isRunning,
        start,
        pause,
        stop,
        elapsedMs: currentDurationJs
    };
};
