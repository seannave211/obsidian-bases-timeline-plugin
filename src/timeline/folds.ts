import type { TimelineDate } from './dates';

/** Identifies one date group within one section. */
export function foldKey(
	section: string,
	{ year, month, day }: TimelineDate,
): string {
	return JSON.stringify([section, year, month ?? null, day ?? null]);
}

/** The saved value comes from a file the user can edit, so check it. */
export function readFolds(value: unknown): Set<string> {
	if (!Array.isArray(value)) return new Set();
	return new Set(value.filter((key): key is string => typeof key === 'string'));
}

export function toggleFold(folds: Set<string>, key: string): Set<string> {
	const next = new Set(folds);
	if (!next.delete(key)) next.add(key);
	return next;
}
