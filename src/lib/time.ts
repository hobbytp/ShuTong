import i18n from 'i18next';

/**
 * Format a duration between two Unix timestamps into a human-readable string.
 * 
 * @param startTs - Start Unix timestamp in seconds
 * @param endTs - End Unix timestamp in seconds
 * @returns Localized duration string (e.g., "<1m", "5m", "1h 30m", "--" for invalid)
 */
export function formatDuration(startTs: number, endTs: number): string {
    // Guard against invalid inputs
    if (!startTs || !endTs || endTs < startTs || !Number.isFinite(startTs) || !Number.isFinite(endTs)) {
        return i18n.t('common.duration.unknown', '--');
    }

    const diff = endTs - startTs;

    if (diff < 60) {
        return i18n.t('common.duration.less_than_minute', '<1m');
    }

    const totalMinutes = Math.floor(diff / 60);

    if (totalMinutes < 60) {
        return i18n.t('common.duration.minutes', '{{count}}m', { count: totalMinutes });
    }

    const hours = Math.floor(totalMinutes / 60);
    const remainingMinutes = totalMinutes % 60;

    if (remainingMinutes === 0) {
        return i18n.t('common.duration.hours', '{{count}}h', { count: hours });
    }

    return i18n.t('common.duration.hours_minutes', '{{hours}}h {{minutes}}m', {
        hours,
        minutes: remainingMinutes
    });
}

/**
 * Format a Unix timestamp into a localized time string (HH:MM format).
 * 
 * @param ts - Unix timestamp in seconds
 * @returns Localized time string (e.g., "09:30", "14:15")
 */
export function formatTime(ts: number): string {
    if (!ts || !Number.isFinite(ts)) {
        return '--:--';
    }
    return new Date(ts * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

/**
 * Format a time range with duration.
 * 
 * @param startTs - Start Unix timestamp in seconds  
 * @param endTs - End Unix timestamp in seconds
 * @returns Object with formatted start, end, and duration strings
 */
export function formatTimeRange(startTs: number, endTs: number): {
    start: string;
    end: string;
    duration: string;
    rangeText: string;
} {
    const start = formatTime(startTs);
    const end = formatTime(endTs);
    const duration = formatDuration(startTs, endTs);

    return {
        start,
        end,
        duration,
        rangeText: `${start} - ${end}`
    };
}
