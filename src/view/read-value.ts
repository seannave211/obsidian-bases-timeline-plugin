import {
	App,
	BasesEntry,
	BasesPropertyId,
	NullValue,
	parsePropertyId,
	RelativeDateValue,
	Value,
} from 'obsidian';

/** The text of a date property, or null when the note has none. */
export function readDateText(
	app: App,
	entry: BasesEntry,
	property: BasesPropertyId,
): string | null {
	// Obsidian's date values shift time zone offsets to local time and roll
	// impossible dates over, so note properties are read as written.
	const { type, name } = parsePropertyId(property);
	if (type === 'note') {
		const frontmatter = app.metadataCache.getFileCache(
			entry.file,
		)?.frontmatter;
		const raw: unknown = frontmatter?.[name];
		if (typeof raw === 'string' || typeof raw === 'number') {
			return String(raw);
		}
	}
	return valueText(entry.getValue(property));
}

function valueText(value: Value | null): string | null {
	if (value === null || value instanceof NullValue) return null;
	// A relative date prints as "3 days ago", so take its absolute day instead.
	if (value instanceof RelativeDateValue) return value.dateOnly().toString();
	return value.toString();
}
