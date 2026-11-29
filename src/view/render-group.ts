import { BasesEntry, setIcon } from 'obsidian';
import type { Entry } from '../timeline/build';
import { registerNavigation } from './navigation';
import { renderCard } from './render-card';
import type { TimelineView } from './timeline-view';

export interface Heading {
	text: string;
	/** The note the heading links to, as in `[[link]]`. */
	link?: string | null;
}

export interface Fold {
	folded: boolean;
	/** Saves the change and returns whether the group is now folded. */
	toggle: () => boolean;
}

export function renderGroup(
	parentEl: HTMLElement,
	heading: Heading | null,
	entries: Entry<BasesEntry>[],
	view: TimelineView,
	fold?: Fold,
): void {
	const groupEl = parentEl.createDiv({ cls: 'bases-timeline-group' });
	const dotEl = fold ? createDot(groupEl) : null;

	if (heading) renderHeading(groupEl, heading, view);
	if (fold) {
		groupEl.createDiv({
			cls: 'bases-timeline-count',
			text: entries.length === 1 ? '1 note' : `${entries.length} notes`,
		});
	}

	const entriesEl = groupEl.createDiv({ cls: 'bases-timeline-entries' });
	for (const entry of entries) {
		renderCard(entriesEl, entry, view);
	}

	if (!fold || !dotEl) return;

	const show = (folded: boolean) => {
		groupEl.toggleClass('is-folded', folded);
		dotEl.setAttribute('aria-expanded', String(!folded));
		dotEl.setAttribute('aria-label', folded ? 'Unfold notes' : 'Fold notes');
	};
	show(fold.folded);
	dotEl.addEventListener('click', () => show(fold.toggle()));
}

function renderHeading(
	groupEl: HTMLElement,
	{ text, link }: Heading,
	view: TimelineView,
): void {
	const headingEl = groupEl.createEl('h4', { cls: 'bases-timeline-date' });
	if (!link) {
		headingEl.setText(text);
		return;
	}
	const linkEl = headingEl.createEl('a', {
		cls: 'internal-link',
		text,
		href: link,
	});
	if (!view.app.metadataCache.getFirstLinkpathDest(link, '')) {
		linkEl.addClass('is-unresolved');
	}
	registerNavigation(linkEl, linkEl, link, view);
}

function createDot(groupEl: HTMLElement): HTMLButtonElement {
	const dotEl = groupEl.createEl('button', {
		cls: 'bases-timeline-dot',
		attr: { type: 'button' },
	});
	setIcon(dotEl, 'lucide-chevron-down');
	return dotEl;
}
