import React from 'react';
import { useSessions } from '../../hooks/useSessions';
import { useSettings } from '../../context/SettingsContext';
import { getStudyDayStart, formatDuration } from '../../utils/timeUtils';
import { format } from 'date-fns';
import { format as formatTz } from 'date-fns-tz';

const SessionList: React.FC = () => {
    const { getGroupedSessions } = useSessions();
    const { dayStart, timeZone } = useSettings();

    const groups = getGroupedSessions();

    // Get current study day key
    const now = new Date();
    const currentStudyDayStart = getStudyDayStart(now, { dayStart, timeZone });
    const currentKey = format(currentStudyDayStart, 'yyyy-MM-dd');

    const sessions = groups[currentKey]?.sessions || [];

    // Sort logic? They are pushed in order usually.

    return (
        <div className="session-list">
            <h3>Sessions</h3>
            {sessions.length === 0 ? (
                <p className="no-sessions">No sessions yet today.</p>
            ) : (
                <ul>
                    {sessions.map(session => {
                        const start = new Date(session.startMs);
                        const end = new Date(session.endMs);

                        // Format times in the user's selected timezone
                        const startStr = formatTz(start, 'HH:mm', { timeZone });
                        const endStr = formatTz(end, 'HH:mm', { timeZone });

                        return (
                            <li key={session.id} className="session-item">
                                <span className="time-range">{startStr} - {endStr}</span>
                                <span className="duration">{formatDuration(session.durationMs)}</span>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
};

export default SessionList;
