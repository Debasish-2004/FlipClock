import { addMinutes, subMinutes, parse, isValid, format } from 'date-fns';
import { toZonedTime, format as formatTz } from 'date-fns-tz';

export const DEFAULT_DAY_START = "06:00";
export const DEFAULT_TIMEZONE = "Asia/Kolkata";

export interface TimeSettings {
  dayStart: string; // "HH:MM"
  timeZone: string;
}

/**
 * Parses "HH:MM" string into hours and minutes
 */
export const parseDayStart = (dayStart: string) => {
  const [hours, minutes] = dayStart.split(':').map(Number);
  return { hours, minutes };
};

/**
 * implementation of getting the start of the custom day for a given date and settings
 * 
 * If dayStart is 06:00, and current time is 05:00 on 2024-01-02, the study day started on 2024-01-01 06:00.
 * If current time is 07:00 on 2024-01-02, the study day started on 2024-01-02 06:00.
 */
export const getStudyDayStart = (date: Date, settings: TimeSettings): Date => {
  const { dayStart, timeZone } = settings;
  const { hours, minutes } = parseDayStart(dayStart);

  // Get time in target timezone
  const zonedDate = toZonedTime(date, timeZone);

  // Create a candidate start date for today in the target timezone
  // We need to construct the date string and parse back to maintain timezone context correctly or manipulate zoned objects
  // Easier approach with date-fns-tz:
  // 1. Get components of zonedDate
  // 2. Compare with dayStart
  // 3. Adjust day if needed

  const currentHours = zonedDate.getHours();
  const currentMinutes = zonedDate.getMinutes();

  let studyDayStartDate = new Date(zonedDate);
  studyDayStartDate.setHours(hours, minutes, 0, 0);

  // If current time is before the day start, then we are in the previous study day
  if (currentHours < hours || (currentHours === hours && currentMinutes < minutes)) {
    studyDayStartDate = subMinutes(studyDayStartDate, 24 * 60);
  }

  return studyDayStartDate;
};

/**
 * Returns the end of the study day (1 minute before the next day start)
 */
export const getStudyDayEnd = (studyDayStart: Date): Date => {
  return addMinutes(studyDayStart, 24 * 60 - 1);
};


/**
 * Formats a duration in ms to HH:MM (no seconds)
 * Rounds DOWN to nearest minute usually, but for flip clock we want elapsed minutes.
 */
export const formatDuration = (ms: number): string => {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);

  const h = hours.toString().padStart(2, '0');
  const m = minutes.toString().padStart(2, '0');
  return `${h}:${m}`;
};

/**
 * Generates a unique key for grouping sessions by study day
 * Format: YYYY-MM-DD (in target timezone, representing the day start)
 */
export const getDayKey = (studyDayStart: Date, timeZone: string): string => {
  return formatTz(studyDayStart, 'yyyy-MM-dd', { timeZone });
};

/**
 * Get display date for history (e.g., "Mon, Jan 1")
 */
export const formatDayKeyDisplay = (dayKey: string): string => {
  // dayKey is yyyy-MM-dd
  const date = parse(dayKey, 'yyyy-MM-dd', new Date());
  if (!isValid(date)) return dayKey;
  return format(date, 'EEE, MMM d');
}
