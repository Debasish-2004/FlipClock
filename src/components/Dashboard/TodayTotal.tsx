import React from 'react';
import { useSessions } from '../../hooks/useSessions';
import { useSettings } from '../../context/SettingsContext';
import { getStudyDayStart, formatDuration } from '../../utils/timeUtils';
import { format } from 'date-fns';

const TodayTotal: React.FC = () => {
    const { getGroupedSessions } = useSessions();
    const { dayStart, timeZone } = useSettings();

    const groups = getGroupedSessions();

    // Get current study day key
    const now = new Date();
    const currentStudyDayStart = getStudyDayStart(now, { dayStart, timeZone });
    const currentKey = format(currentStudyDayStart, 'yyyy-MM-dd');

    // Get total
    const todayData = groups[currentKey];
    const totalMs = todayData ? todayData.total : 0;

    return (
        <div className="daily-total">
            <h3>Today's Total</h3>
            <div className="total-time">{formatDuration(totalMs)}</div>
            <div className="date-label">
                {format(currentStudyDayStart, 'EEEE, MMM d')}
            </div>
        </div>
    );
};

export default TodayTotal;
