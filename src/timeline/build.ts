import { isEndBeforeStart, parseDate, TimelineDate } from './dates';

export type Direction = 'ASC' | 'DESC';

export type Warning = 'bad-date' | 'bad-end';

export interface EntryInput<T> {
	source: T;
	/** Raw property text, or null when the note has no value. */
	start: string | null;
	end: string | null;
}

export interface Entry<T> {
	source: T;
	start: TimelineDate | null;
	end: TimelineDate | null;
	warning: Warning | null;
}

export interface DatedEntry<T> extends Entry<T> {
	start: TimelineDate;
}

export interface DateGroup<T> {
	/** The shared date, without a time. */
	date: TimelineDate;
	entries: DatedEntry<T>[];
}

export interface Timeline<T> {
	groups: DateGroup<T>[];
	undated: Entry<T>[];
}

function readEntry<T>({ source, start, end }: EntryInput<T>): Entry<T> {
	const startText = start?.trim();
	if (!startText) return { source, start: null, end: null, warning: null };

	const from = parseDate(startText);
	if (!from) return { source, start: null, end: null, warning: 'bad-date' };

	const endText = end?.trim();
	if (!endText) return { source, start: from, end: null, warning: null };

	const to = parseDate(endText);
	if (!to || isEndBeforeStart(from, to)) {
		return { source, start: from, end: null, warning: 'bad-end' };
	}
	return { source, start: from, end: to, warning: null };
}

/** A missing part sorts first in both directions; present parts follow `sign`. */
function comparePart(
	a: number | undefined,
	b: number | undefined,
	sign: number,
): number {
	if (a === b) return 0;
	if (a === undefined) return -1;
	if (b === undefined) return 1;
	return (a - b) * sign;
}

/**
 * Groups entries by calendar day. Input order is the Base's sort order, and is
 * kept wherever dates and times do not decide.
 */
export function buildTimeline<T>(
	inputs: EntryInput<T>[],
	direction: Direction,
): Timeline<T> {
	const sign = direction === 'ASC' ? 1 : -1;
	const dated: DatedEntry<T>[] = [];
	const undated: Entry<T>[] = [];

	for (const input of inputs) {
		const entry = readEntry(input);
		if (entry.start) dated.push({ ...entry, start: entry.start });
		else undated.push(entry);
	}

	dated.sort(
		({ start: a }, { start: b }) =>
			comparePart(a.year, b.year, sign) ||
			comparePart(a.month, b.month, sign) ||
			comparePart(a.day, b.day, sign) ||
			comparePart(a.time, b.time, sign),
	);

	const groups: DateGroup<T>[] = [];
	for (const entry of dated) {
		const { year, month, day } = entry.start;
		const last = groups[groups.length - 1];
		if (
			last &&
			last.date.year === year &&
			last.date.month === month &&
			last.date.day === day
		) {
			last.entries.push(entry);
		} else {
			groups.push({ date: { year, month, day }, entries: [entry] });
		}
	}

	return { groups, undated };
}
