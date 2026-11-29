import type { TimelineDate } from './dates';

// Dates are built and formatted in UTC so that nothing shifts by time zone.
function toUtcDate({ year, month = 1, day = 1, time = 0 }: TimelineDate): Date {
	const date = new Date(0);
	// Unlike Date.UTC, this does not read years 0-99 as 1900-1999.
	date.setUTCFullYear(year, month - 1, day);
	date.setUTCHours(0, 0, time, 0);
	return date;
}

function format(
	date: TimelineDate,
	options: Intl.DateTimeFormatOptions,
	locale?: string,
): string {
	return new Intl.DateTimeFormat(locale, {
		...options,
		timeZone: 'UTC',
	}).format(toUtcDate(date));
}

export function formatYear(year: number): string {
	return String(year);
}

export function formatTime(date: TimelineDate, locale?: string): string {
	return format(date, { hour: '2-digit', minute: '2-digit' }, locale);
}

/** The `YYYY-MM-DD` name of the day's daily note; null for a partial date. */
export function dailyNoteName({ year, month, day }: TimelineDate): string | null {
	if (month === undefined || day === undefined) return null;
	const pad = (part: number, length: number) =>
		String(part).padStart(length, '0');
	return `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`;
}

/** Null for a year-only group, which sits directly under its year heading. */
export function formatGroupHeading(
	date: TimelineDate,
	locale?: string,
): string | null {
	if (date.month === undefined) return null;
	if (date.day === undefined) {
		const month = format(date, { month: 'long' }, locale);
		return `${month} ${formatYear(date.year)}`;
	}
	return format(date, { day: 'numeric', month: 'long' }, locale);
}

// Assembled by hand because Intl pads or adds eras to early years.
function formatFull(date: TimelineDate, locale?: string): string {
	const year = formatYear(date.year);
	if (date.month === undefined) return year;
	if (date.day === undefined) {
		return `${format(date, { month: 'short' }, locale)} ${year}`;
	}
	const day = format(date, { day: 'numeric', month: 'short' }, locale);
	const full = `${day} ${year}`;
	if (date.time === undefined) return full;
	return `${full}, ${formatTime(date, locale)}`;
}

export function formatRange(
	start: TimelineDate,
	end: TimelineDate,
	locale?: string,
): string {
	return `${formatFull(start, locale)} – ${formatFull(end, locale)}`;
}
