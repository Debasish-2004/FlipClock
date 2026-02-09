import React, { useMemo } from 'react';
import FlipCard from './FlipCard';
import { formatDuration } from '../../utils/timeUtils';
import './FlipClock.css';

interface FlipClockProps {
    elapsedMs: number;
}

const FlipClock: React.FC<FlipClockProps> = ({ elapsedMs }) => {
    const timeString = useMemo(() => formatDuration(elapsedMs), [elapsedMs]);
    const [hours, minutes] = timeString.split(':');

    return (
        <div className="flip-clock">
            <div className="flip-group">
                <FlipCard digit={hours[0]} />
                <FlipCard digit={hours[1]} />
            </div>
            <div className="flip-separator">:</div>
            <div className="flip-group">
                <FlipCard digit={minutes[0]} />
                <FlipCard digit={minutes[1]} />
            </div>
        </div>
    );
};

export default FlipClock;
