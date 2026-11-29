/** A date as written. Missing `month` or `day` marks a partial date. */
export interface TimelineDate {
	year: number;
	month?: number;
	day?: number;
	/** Seconds since midnight. */
	time?: number;
}

// Any time zone suffix is matched and discarded: dates are shown as written.
const DATE_PATTERN =
	/^(\d{4})(?:-(\d{2})(?:-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(?:Z|[+-]\d{2}(?::?\d{2})?)?)?)?)?$/;

function daysInMonth(year: number, month: number): number {
	if (month === 2) {
		const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
		return leap ? 29 : 28;
	}
	return [4, 6, 9, 11].includes(month) ? 30 : 31;
}

export function parseDate(text: string): TimelineDate | null {
	const match = DATE_PATTERN.exec(text.trim());
	if (!match) return null;
	const [, yearText, monthText, dayText, hourText, minuteText, secondText] =
		match;

	const date: TimelineDate = { year: Number(yearText) };
	if (monthText === undefined) return date;

	date.month = Number(monthText);
	if (date.month < 1 || date.month > 12) return null;
	if (dayText === undefined) return date;

	date.day = Number(dayText);
	if (date.day < 1 || date.day > daysInMonth(date.year, date.month)) {
		return null;
	}
	if (hourText === undefined) return date;

	const hour = Number(hourText);
	const minute = Number(minuteText);
	const second = Number(secondText ?? 0);
	if (hour > 23 || minute > 59 || second > 59) return null;
	date.time = hour * 3600 + minute * 60 + second;
	return date;
}

/** Compares only the parts both dates have. */
export function isEndBeforeStart(
	start: TimelineDate,
	end: TimelineDate,
): boolean {
	for (const part of ['year', 'month', 'day', 'time'] as const) {
		const from = start[part];
		const to = end[part];
		if (from === undefined || to === undefined) return false;
		if (from !== to) return to < from;
	}
	return false;
}
