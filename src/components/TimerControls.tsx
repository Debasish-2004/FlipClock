import React from 'react';
import { Play, Pause, Square } from 'lucide-react';
import './TimerControls.css';

interface TimerControlsProps {
    isRunning: boolean;
    onStart: () => void;
    onPause: () => void;
    onStop: () => void;
    isPaused?: boolean; // To differentiate between "Not Started" and "Paused" if needed, but "isRunning" covers active state.
    // Actually if isRunning is false, it could be "Not Started" or "Paused". 
    // We need to know if there is an active session suspended?
    // `useTimer` has `startTime` which is null if stopped.
    // But if paused, `startTime` is null, but `elapsedMs` > 0.
    hasElapsed: boolean;
}

const TimerControls: React.FC<TimerControlsProps> = ({ isRunning, onStart, onPause, onStop, hasElapsed }) => {
    return (
        <div className="timer-controls">
            {!isRunning && !hasElapsed && (
                <button className="control-btn start-btn" onClick={onStart}>
                    <Play size={24} /> Start
                </button>
            )}

            {isRunning && (
                <button className="control-btn pause-btn" onClick={onPause}>
                    <Pause size={24} /> Pause
                </button>
            )}

            {!isRunning && hasElapsed && (
                <button className="control-btn resume-btn" onClick={onStart}>
                    <Play size={24} /> Resume
                </button>
            )}

            {(isRunning || hasElapsed) && (
                <button className="control-btn stop-btn" onClick={onStop}>
                    <Square size={24} /> Stop
                </button>
            )}
        </div>
    );
};

export default TimerControls;
