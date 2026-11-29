import { BasesEntry, setIcon } from 'obsidian';
import type { DateGroup } from '../timeline/build';
import { foldKey, yearFoldKey } from '../timeline/folds';
import {
	dailyNoteName,
	formatGroupHeading,
	formatYear,
} from '../timeline/format';
import { addFoldAllButton, getFold } from './folding';
import { Fold, renderGroup } from './render-group';
import type { TimelineView } from './timeline-view';

export function renderYear(
	parentEl: HTMLElement,
	sectionKey: string,
	year: number,
	groups: DateGroup<BasesEntry>[],
	view: TimelineView,
): void {
	const yearEl = parentEl.createDiv({ cls: 'bases-timeline-year-block' });
	const headerEl = yearEl.createDiv({ cls: 'bases-timeline-year' });
	const label = formatYear(year);
	// The chevron hides everything under the year, like folding a list item.
	addChevron(
		yearEl,
		headerEl,
		label,
		getFold(view, yearFoldKey(sectionKey, year), () => {}),
	);
	headerEl.createEl('h3', { text: label });

	const count = groups.reduce((sum, group) => sum + group.entries.length, 0);
	headerEl.createSpan({
		cls: 'bases-timeline-count',
		text: count === 1 ? '1 note' : `${count} notes`,
	});

	// The button on the right folds each date group, keeping its heading.
	const updateFoldAll = addFoldAllButton(
		headerEl,
		groups.map((group) => foldKey(sectionKey, group.date)),
		label,
		view,
	);

	const axisEl = yearEl.createDiv({ cls: 'bases-timeline-axis' });
	for (const group of groups) {
		const text = formatGroupHeading(group.date);
		renderGroup(
			axisEl,
			text ? { text, link: dailyNoteName(group.date) } : null,
			group.entries,
			view,
			getFold(view, foldKey(sectionKey, group.date), updateFoldAll),
		);
	}
}

function addChevron(
	yearEl: HTMLElement,
	headerEl: HTMLElement,
	label: string,
	fold: Fold,
): void {
	const chevronEl = headerEl.createEl('button', {
		cls: ['clickable-icon', 'bases-timeline-chevron'],
		attr: { type: 'button' },
	});
	const show = (folded: boolean) => {
		yearEl.toggleClass('is-year-folded', folded);
		setIcon(
			chevronEl,
			folded ? 'lucide-chevron-right' : 'lucide-chevron-down',
		);
		chevronEl.setAttribute('aria-expanded', String(!folded));
		const action = folded ? 'Unfold' : 'Fold';
		chevronEl.setAttribute('aria-label', `${action} year ${label}`);
	};
	show(fold.folded);
	chevronEl.addEventListener('click', () => show(fold.toggle()));
}
