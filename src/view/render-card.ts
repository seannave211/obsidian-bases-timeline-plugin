import { BasesEntry, NullValue, setIcon } from 'obsidian';
import type { Entry, Warning } from '../timeline/build';
import { formatRange, formatTime } from '../timeline/format';
import { registerNavigation } from './navigation';
import type { TimelineView } from './timeline-view';

const WARNINGS: Record<Warning, string> = {
	'bad-date': 'Unreadable date',
	'bad-end': 'End date ignored: unreadable or before the start date',
};

export function renderCard(
	parentEl: HTMLElement,
	{ source, start, end, warning }: Entry<BasesEntry>,
	view: TimelineView,
): void {
	const cardEl = parentEl.createDiv({ cls: 'bases-timeline-card' });
	const headerEl = cardEl.createDiv({ cls: 'bases-timeline-card-header' });
	const titleEl = headerEl.createEl('a', {
		cls: 'internal-link bases-timeline-title',
		text: source.file.basename,
		href: source.file.path,
	});

	if (warning) {
		const warningEl = headerEl.createSpan({
			cls: 'bases-timeline-warning',
			attr: { 'aria-label': WARNINGS[warning] },
		});
		setIcon(warningEl, 'lucide-triangle-alert');
	}

	const when =
		start && end
			? formatRange(start, end)
			: start?.time !== undefined
				? formatTime(start)
				: null;
	if (when) cardEl.createDiv({ cls: 'bases-timeline-when', text: when });

	renderProperties(cardEl, source, view);
	registerNavigation(cardEl, titleEl, source.file.path, view);
}

function renderProperties(
	cardEl: HTMLElement,
	entry: BasesEntry,
	view: TimelineView,
): void {
	for (const property of view.config.getOrder()) {
		// The title already shows the file name.
		if (property === 'file.name' || property === 'file.basename') continue;

		const value = entry.getValue(property);
		if (value === null || value instanceof NullValue) continue;

		const rowEl = cardEl.createDiv({ cls: 'bases-timeline-property' });
		rowEl.createSpan({
			cls: 'bases-timeline-property-name',
			text: view.config.getDisplayName(property),
		});
		const valueEl = rowEl.createSpan({
			cls: 'bases-timeline-property-value',
		});
		value.renderTo(valueEl, view.app.renderContext);
	}
}
