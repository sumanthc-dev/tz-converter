/**
 * Time Zone Utilities - Pure functions with no DOM access
 * All exported functions are pure and can be unit tested
 */

/**
 * Get the system's local time zone
 * @returns {string} IANA time zone ID
 */
export function getLocalZone() {
  try {
    const options = Intl.DateTimeFormat().resolvedOptions();
    return options.timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

/**
 * Get all supported time zones
 * @returns {string[]} Array of IANA time zone IDs
 */
export function getAllZones() {
  try {
    const zones = Intl.supportedValuesOf('timeZone');
    if (Array.isArray(zones)) {
      return zones;
    }
  } catch {
    // Fallback if Intl.supportedValuesOf is not available
  }
  return [];
}

/**
 * Get the UTC offset in minutes for a given time zone at a specific date/time
 * Handles DST and half-hour/45-minute offsets correctly
 * @param {string} timeZone - IANA time zone ID
 * @param {Date} date - Date instance to check offset at
 * @returns {number} Offset from UTC in minutes
 */
export function getOffsetMinutes(timeZone, date) {
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      timeZoneName: 'longOffset',
      hour12: false
    });

    const parts = formatter.formatToParts(date);
    const offsetPart = parts.find(p => p.type === 'timeZoneName');
    
    if (!offsetPart) return 0;

    const match = offsetPart.value.match(/GMT([+-]\d+(?::\d+)?)/);
    if (!match) return 0;

    const sign = match[1].startsWith('-') ? -1 : 1;
    const hours = parseInt(match[1].replace(/[+-]/g, ''), 10);
    const minutes = parseInt(match[1].split(':')[1] || '0', 10);

    return sign * (hours * 60 + minutes);
  } catch {
    return 0;
  }
}

/**
 * Format a date as a time string
 * @param {Date} date - Date to format
 * @param {string} timeZone - Time zone to format in
 * @param {boolean} hour12 - Use 12-hour format
 * @returns {string} Formatted time string
 */
export function formatTime(date, timeZone, hour12, includeSeconds = true) {
  try {
    const options = {
      timeZone,
      hour: 'numeric',
      minute: '2-digit',
      hourCycle: hour12 ? 'h12' : 'h23'
    };
    if (includeSeconds) {
      options.second = '2-digit';
    }
    return new Intl.DateTimeFormat('en-US', options).format(date);
  } catch {
    return 'Invalid';
  }
}

/**
 * Format a date as separated time text and optional AM/PM period
 * @param {Date} date - Date to format
 * @param {string} timeZone - Time zone to format in
 * @param {boolean} hour12 - Use 12-hour format
 * @param {boolean} [includeSeconds=true] - Include live seconds
 * @returns {{ main: string, period: string }} Formatted time parts
 */
export function formatTimeParts(date, timeZone, hour12, includeSeconds = true) {
  try {
    const options = {
      timeZone,
      hour: 'numeric',
      minute: '2-digit',
      hourCycle: hour12 ? 'h12' : 'h23'
    };
    if (includeSeconds) {
      options.second = '2-digit';
    }
    const parts = new Intl.DateTimeFormat('en-US', options).formatToParts(date);

    let main = '';
    let period = '';
    for (const part of parts) {
      if (part.type === 'dayPeriod') {
        period = part.value;
      } else if (part.type !== 'literal' || part.value !== ' ') {
        main += part.value;
      }
    }
    return { main: main.trim(), period };
  } catch {
    return { main: 'Invalid', period: '' };
  }
}

/**
 * Get YYYY-MM-DD and HH:MM wall-clock values in a specific time zone
 * @param {Date} date - Date to format
 * @param {string} timeZone - IANA time zone ID
 * @returns {{ dateStr: string, timeStr: string }} Wall-clock date and time strings
 */
export function formatWallClockInputs(date, timeZone) {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23'
    }).formatToParts(date);
    const map = Object.fromEntries(parts.map(p => [p.type, p.value]));
    return {
      dateStr: `${map.year}-${map.month}-${map.day}`,
      timeStr: `${map.hour}:${map.minute}`
    };
  } catch {
    return { dateStr: '', timeStr: '' };
  }
}

/**
 * Format a date as a date string
 * @param {Date} date - Date to format
 * @param {string} timeZone - Time zone to format in
 * @returns {string} Formatted date string like "Thu, 17 Dec 2026"
 */
export function formatDate(date, timeZone) {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone,
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(date);
  } catch {
    return 'Invalid';
  }
}

/**
 * Get the day relation between two dates in different time zones
 * Returns -1 if zoneB is yesterday relative to zoneA
 * Returns 0 if both are the same day
 * Returns 1 if zoneB is tomorrow relative to zoneA
 * @param {Date} dateA - Date in zoneA
 * @param {string} zoneA - Time zone of dateA
 * @param {Date} dateB - Date in zoneB
 * @param {string} zoneB - Time zone of dateB
 * @returns {-1|0|1} Day relation (-1, 0, or 1)
 */
function getZoneCalendarDayUTC(date, timeZone) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(date);
  const map = Object.fromEntries(parts.map(p => [p.type, p.value]));
  return Date.UTC(Number(map.year), Number(map.month) - 1, Number(map.day));
}

export function getDayRelation(dateA, zoneA, dateB, zoneB) {
  return getDayRelationSimplified(dateB, zoneB, dateA, zoneA);
}

/**
 * Get the day relation between a target date and home date
 * @param {Date} targetDate - The date to compare
 * @param {string} targetZone - Target's time zone
 * @param {Date} homeDate - The home date (usually now)
 * @param {string} homeZone - Home's time zone
 * @returns {-1|0|1} -1 (yesterday), 0 (today), 1 (tomorrow)
 */
export function getDayRelationSimplified(targetDate, targetZone, homeDate, homeZone) {
  try {
    const targetDay = getZoneCalendarDayUTC(targetDate, targetZone);
    const homeDay = getZoneCalendarDayUTC(homeDate, homeZone);
    const diffDays = Math.round((targetDay - homeDay) / (1000 * 60 * 60 * 24));

    if (diffDays >= 1) return 1;
    if (diffDays <= -1) return -1;
    return 0;
  } catch {
    return 0;
  }
}

/**
 * Describe the offset from the home zone perspective
 * @param {number} minutesDiff - Difference in minutes (target - home)
 * @returns {string} Human-readable offset description
 */
export function describeOffset(minutesDiff) {
  if (minutesDiff === 0) {
    return 'Same time as you';
  }

  const hours = Math.floor(Math.abs(minutesDiff) / 60);
  const minutes = Math.abs(minutesDiff) % 60;

  if (hours > 0 && minutes > 0) {
    return `${hours}h ${minutes}m ${minutesDiff > 0 ? 'ahead of you' : 'behind you'}`;
  }
  if (hours > 0) {
    return `${hours}h ${minutesDiff > 0 ? 'ahead of you' : 'behind you'}`;
  }
  if (minutes > 0) {
    return `${minutes}m ${minutesDiff > 0 ? 'ahead of you' : 'behind you'}`;
  }
  return 'Same time as you';
}

/**
 * Format a UTC offset as a string
 * @param {number} minutes - Offset in minutes from UTC
 * @returns {string} Formatted like "UTC+05:30" or "UTC-05:00"
 */
export function formatUtcOffset(minutes) {
  const sign = minutes >= 0 ? '+' : '-';
  const absMinutes = Math.abs(minutes);
  const hours = Math.floor(absMinutes / 60);
  const mins = absMinutes % 60;
  return `UTC${sign}${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}

/**
 * Check if a time zone is in DST at a given date
 * @param {string} timeZone - IANA time zone ID
 * @param {Date} date - Date to check
 * @returns {boolean} True if in DST
 */
export function isDST(timeZone, date) {
  try {
    const year = date.getUTCFullYear();
    const jan1 = new Date(Date.UTC(year, 0, 1));
    const jul1 = new Date(Date.UTC(year, 6, 1));
    
    const janOffset = getOffsetMinutes(timeZone, jan1);
    const julOffset = getOffsetMinutes(timeZone, jul1);
    const currentOffset = getOffsetMinutes(timeZone, date);

    // If Jan and Jul offsets are the same, the zone never has DST
    if (janOffset === julOffset) {
      return false;
    }

    // DST is the offset that gives more daylight (larger value for positive offsets)
    const minOffset = Math.min(janOffset, julOffset);
    return currentOffset !== minOffset;
  } catch {
    return false;
  }
}

/**
 * Convert a wall-clock time in a zone to a real instant
 * Handles DST transitions correctly
 * @param {number} year - Year
 * @param {number} month - Month (0-11)
 * @param {number} day - Day of month
 * @param {number} hour - Hour (0-23)
 * @param {number} minute - Minute (0-59)
 * @param {string} timeZone - IANA time zone
 * @returns {Date} Date instance representing that wall-clock time
 */
export function zonedTimeToDate(year, month, day, hour, minute, timeZone) {
  // Create a UTC guess
  let guess = new Date(Date.UTC(year, month, day, hour, minute));

  // Get offset at the guess
  let offset1 = getOffsetMinutes(timeZone, guess);
  
  // Adjust to get the real instant
  let instant = new Date(guess.getTime() - offset1 * 60000);

  // Check if offset changed after adjustment (DST boundary)
  let offset2 = getOffsetMinutes(timeZone, instant);

  if (offset2 !== offset1) {
    instant = new Date(guess.getTime() - offset2 * 60000);
  }

  // For non-existent times (spring-forward gap), shift forward
  const offset3 = getOffsetMinutes(timeZone, instant);
  if (offset3 !== offset2) {
    instant = new Date(guess.getTime() - offset3 * 60000);
  }

  return instant;
}

/**
 * Create a date from a Date-like object, ensuring it's in the local time zone
 * @param {Date|string|number} dateInput - Date input
 * @returns {Date} Normalized Date instance
 */
export function normalizeDate(dateInput) {
  if (dateInput instanceof Date) {
    return dateInput;
  }
  if (typeof dateInput === 'string') {
    return new Date(dateInput);
  }
  if (typeof dateInput === 'number') {
    return new Date(dateInput);
  }
  return new Date();
}

/**
 * Get current home date/time for live mode
 * @returns {Date} Current date/time in home zone
 */
export function getCurrentHomeDate() {
  return new Date();
}

/**
 * Format a date difference as a human-readable string
 * @param {number} minutesDiff - Difference in minutes
 * @returns {string} Like "2 days ago" or "in 3 days"
 */
export function formatTimeAgo(minutesDiff) {
  const hours = Math.floor(Math.abs(minutesDiff) / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) {
    return `${days} day${days > 1 ? 's' : ''} ago`;
  }
  if (hours > 0) {
    return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  }
  if (Math.abs(minutesDiff) > 0) {
    return `${minutesDiff > 0 ? 'in ' : ''}${minutesDiff} minute${Math.abs(minutesDiff) > 1 ? 's' : ''} ago`;
  }
  return 'now';
}

/**
 * Get timezone abbreviation
 * @param {string} timeZone - IANA time zone ID
 * @param {Date} date - Date to check
 * @returns {string} Timezone abbreviation like EST, PST, etc.
 */
export function getTimezoneAbbreviation(timeZone, date) {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone,
      timeZoneName: 'short'
    }).formatToParts(date)
      .find(p => p.type === 'timeZoneName')
      ?.value || timeZone;
  } catch {
    return timeZone;
  }
}
