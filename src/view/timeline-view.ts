import {
	BasesEntry,
	BasesEntryGroup,
	BasesPropertyId,
	BasesView,
	HoverParent,
	HoverPopover,
	QueryController,
} from 'obsidian';
import { buildTimeline, Direction, Timeline } from '../timeline/build';
import type { TimelineDate } from '../timeline/dates';
import {
	foldKey,
	readFolds,
	setFolds,
	toggleFold,
} from '../timeline/folds';
import {
	dailyNoteName,
	formatGroupHeading,
	formatYear,
} from '../timeline/format';
import { readDateText } from './read-value';
import { Fold, renderGroup } from './render-group';

export const TIMELINE_VIEW_TYPE = 'bases-timeline';
export const DATE_PROPERTY_KEY = 'dateProperty';
export const END_DATE_PROPERTY_KEY = 'endDateProperty';
export const ALIGNMENT_KEY = 'alignment';
const FOLDED_DATES_KEY = 'foldedDates';

export class TimelineView extends BasesView implements HoverParent {
	readonly type = TIMELINE_VIEW_TYPE;
	hoverPopover: HoverPopover | null = null;
	private readonly rootEl: HTMLElement;
	/** The fold keys of the date groups on screen. */
	private shownKeys: string[] = [];
	private foldAllEl: HTMLButtonElement | null = null;

	constructor(controller: QueryController, containerEl: HTMLElement) {
		super(controller);
		this.rootEl = containerEl.createDiv({ cls: 'bases-timeline' });
	}

	onDataUpdated(): void {
		const scrollTop = this.rootEl.scrollTop;
		this.rootEl.empty();
		// Centred unless the view option says otherwise; see styles.css.
		const alignment = this.config.get(ALIGNMENT_KEY);
		this.rootEl.toggleClass('is-aligned-left', alignment === 'left');
		this.rootEl.toggleClass('is-aligned-right', alignment === 'right');
		this.render();
		this.rootEl.scrollTop = scrollTop;
	}

	onunload(): void {
		this.rootEl.remove();
	}

	private render(): void {
		const dateProperty = this.config.getAsPropertyId(DATE_PROPERTY_KEY);
		if (!dateProperty) {
			this.rootEl.createDiv({
				cls: 'bases-timeline-prompt',
				text: 'Select a date property in the view options to build the timeline.',
			});
			return;
		}

		const endProperty = this.config.getAsPropertyId(END_DATE_PROPERTY_KEY);
		const direction = this.getDirection(dateProperty);
		const sections = this.data.groupedData;
		const grouped =
			sections.length > 1 || sections.some((s) => s.hasKey());
		const toolbarEl = this.rootEl.createDiv({
			cls: 'bases-timeline-toolbar',
		});
		this.shownKeys = [];

		for (const section of sections) {
			const sectionEl = this.rootEl.createDiv({
				cls: 'bases-timeline-section',
			});
			if (grouped) this.renderSectionHeading(sectionEl, section);

			const timeline = buildTimeline(
				section.entries.map((entry) => ({
					source: entry,
					start: readDateText(this.app, entry, dateProperty),
					end: endProperty
						? readDateText(this.app, entry, endProperty)
						: null,
				})),
				direction,
			);
			const sectionKey = section.hasKey() ? String(section.key) : '';
			this.renderTimeline(sectionEl, sectionKey, timeline);
		}
		this.renderFoldAll(toolbarEl);
	}

	/** Follows the date property in the Sort menu; newest first otherwise. */
	private getDirection(dateProperty: BasesPropertyId): Direction {
		const sort = this.config
			.getSort()
			.find((item) => item.property === dateProperty);
		return sort?.direction ?? 'DESC';
	}

	private renderSectionHeading(
		parentEl: HTMLElement,
		section: BasesEntryGroup,
	): void {
		parentEl.createEl('h2', {
			cls: 'bases-timeline-section-heading',
			text: section.hasKey() ? String(section.key) : 'No value',
		});
	}

	private renderTimeline(
		parentEl: HTMLElement,
		sectionKey: string,
		{ groups, undated }: Timeline<BasesEntry>,
	): void {
		let year: number | null = null;
		let axisEl: HTMLElement | null = null;

		for (const group of groups) {
			if (!axisEl || group.date.year !== year) {
				year = group.date.year;
				parentEl.createEl('h3', {
					cls: 'bases-timeline-year',
					text: formatYear(year),
				});
				axisEl = parentEl.createDiv({ cls: 'bases-timeline-axis' });
			}
			const text = formatGroupHeading(group.date);
			renderGroup(
				axisEl,
				text ? { text, link: dailyNoteName(group.date) } : null,
				group.entries,
				this,
				this.getFold(sectionKey, group.date),
			);
		}

		if (undated.length > 0) {
			const undatedEl = parentEl.createDiv({
				cls: 'bases-timeline-undated',
			});
			renderGroup(undatedEl, { text: 'Undated' }, undated, this);
		}
	}

	private renderFoldAll(toolbarEl: HTMLElement): void {
		// With no date groups there is nothing to fold.
		if (this.shownKeys.length === 0) {
			toolbarEl.remove();
			return;
		}
		this.foldAllEl = toolbarEl.createEl('button', {
			attr: { type: 'button' },
		});
		this.foldAllEl.addEventListener('click', () => {
			const folds = this.readSavedFolds();
			const fold = !this.shownKeys.every((key) => folds.has(key));
			this.saveFolds(setFolds(folds, this.shownKeys, fold));
			this.onDataUpdated();
		});
		this.updateFoldAll();
	}

	private updateFoldAll(): void {
		const folds = this.readSavedFolds();
		const allFolded = this.shownKeys.every((key) => folds.has(key));
		this.foldAllEl?.setText(allFolded ? 'Unfold all' : 'Fold all');
	}

	private readSavedFolds(): Set<string> {
		return readFolds(this.config.get(FOLDED_DATES_KEY));
	}

	private saveFolds(folds: Set<string>): void {
		// Null removes the setting once nothing is folded.
		this.config.set(FOLDED_DATES_KEY, folds.size > 0 ? [...folds] : null);
	}

	/** Folds are saved with this view in the .base file. */
	private getFold(sectionKey: string, date: TimelineDate): Fold {
		const key = foldKey(sectionKey, date);
		this.shownKeys.push(key);
		return {
			folded: this.readSavedFolds().has(key),
			toggle: () => {
				const folds = toggleFold(this.readSavedFolds(), key);
				this.saveFolds(folds);
				this.updateFoldAll();
				return folds.has(key);
			},
		};
	}
}
