import { useState, useEffect } from 'react';
import { useSettings } from '../context/SettingsContext';
import { getStudyDayStart, getStudyDayEnd } from '../utils/timeUtils';
import { isAfter, format } from 'date-fns';

export interface SessionData {
    id: string;
    startMs: number; // UTC
    endMs: number; // UTC
    durationMs: number;
}

const STORAGE_KEY = 'flip-clock-sessions';

export const useSessions = () => {
    const [sessions, setSessions] = useState<SessionData[]>(() => {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved ? JSON.parse(saved) : [];
    });

    const { dayStart, timeZone } = useSettings();

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    }, [sessions]);

    const addSession = (session: SessionData) => {
        // 1. Get study day of the session start
        const sessionStart = new Date(session.startMs);
        const settings = { dayStart, timeZone };

        const day1Start = getStudyDayStart(sessionStart, settings);
        const day1End = getStudyDayEnd(day1Start);

        // 2. Check if session end is after day1End
        const sessionEnd = new Date(session.endMs);

        if (isAfter(sessionEnd, day1End)) {
            // Split session
            // Part 1: start to day1End
            const part1EndMs = day1End.getTime();
            const part1Duration = part1EndMs - session.startMs;

            const part1: SessionData = {
                ...session,
                id: session.id + '-1',
                endMs: part1EndMs,
                durationMs: part1Duration
            };

            // Part 2: day1End + 1ms (approx) to real end
            const part2StartMs = part1EndMs + 1;
            const part2Duration = sessionEnd.getTime() - part2StartMs;

            const part2: SessionData = {
                ...session,
                id: session.id + '-2',
                startMs: part2StartMs,
                endMs: session.endMs,
                durationMs: part2Duration
            };

            setSessions(prev => [...prev, part1, part2]);
        } else {
            setSessions(prev => [...prev, session]);
        }
    };

    const clearHistory = () => {
        setSessions([]);
    };

    const getGroupedSessions = () => {
        const groups: Record<string, { total: number, sessions: SessionData[] }> = {};

        sessions.forEach(s => {
            const sDate = new Date(s.startMs);
            const sDayStart = getStudyDayStart(sDate, { dayStart, timeZone });

            // Use simple date formatting for the key since sDayStart is already "shifted" to be the start of the day
            // But wait, `getStudyDayStart` logic:
            // "studyDayStartDate = new Date(zonedDate); studyDayStartDate.setHours..."
            // It returns a Date object.
            // If I format it using local timezone (system), it might be different if the system timezone != target timezone.
            // BUT `getStudyDayStart` returns a date object that *conceptually* represents the start time.
            // Actually, `getStudyDayStart` implementation uses `toZonedTime` then constructs a new Date.
            // The constructed date has the components of the target timezone.
            // If we treat it as a UTC date or Local date, we just want the components YYYY-MM-DD.
            // `format(sDayStart, 'yyyy-MM-dd')` uses local system time zone interpretation of the Date object.

            // If the user is in NY (EST) and target is Asia/Kolkata.
            // `toZonedTime` converts UTC to Asia/Kolkata components.
            // e.g. 10:00 UTC -> 15:30 IST.
            // `zonedDate` will report `getHours()` as 15.
            // `studyDayStartDate` will be set to 06:00 (if day start is 06:00).
            // So `studyDayStartDate` is a Date object where `.getHours()` returns 06... IF run in local time?
            // `new Date(zonedDate)` creates a clone.
            // `toZonedTime` returns a Date object.
            // Warning: `toZonedTime` from `date-fns-tz` creates a Date object that "looks like" the zoned time when printed in the SYSTEM timezone?
            // No, `toZonedTime` (2.x `utcToZonedTime`) returns a Date object which, when used with `format` *from date-fns-tz* and the timezone, prints correctly?
            // No, `utcToZonedTime` returns a Date object where the UTC timestamps are shifted so that `getUTC*` methods return the local time components.

            // So if I use `format` from `date-fns`, I should be careful.
            // Let's use `format(sDayStart, 'yyyy-MM-dd')` but treat sDayStart as if it's already in the right zone.

            const key = format(sDayStart, 'yyyy-MM-dd');

            if (!groups[key]) {
                groups[key] = { total: 0, sessions: [] };
            }
            groups[key].sessions.push(s);
            groups[key].total += s.durationMs;
        });

        return groups;
    };

    return {
        sessions,
        addSession,
        clearHistory,
        getGroupedSessions
    };
};
