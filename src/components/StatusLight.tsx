import React from 'react';
import './StatusLight.css';

interface StatusLightProps {
    isRunning: boolean;
}

const StatusLight: React.FC<StatusLightProps> = ({ isRunning }) => {
    return (
        <div className={`status-light ${isRunning ? 'running' : 'stopped'}`} title={isRunning ? "Timer Running" : "Timer Stopped"}></div>
    );
};

export default StatusLight;
