import {
	BasesEntry,
	BasesEntryGroup,
	BasesPropertyId,
	BasesView,
	HoverParent,
	HoverPopover,
	QueryController,
} from 'obsidian';
import {
	buildTimeline,
	DateGroup,
	Direction,
	Timeline,
} from '../timeline/build';
import { foldKey } from '../timeline/folds';
import {
	dailyNoteName,
	formatGroupHeading,
	formatYear,
} from '../timeline/format';
import { readDateText } from './read-value';
import { addFoldAllButton, getFold } from './folding';
import { renderGroup } from './render-group';

export const TIMELINE_VIEW_TYPE = 'bases-timeline';
export const DATE_PROPERTY_KEY = 'dateProperty';
export const END_DATE_PROPERTY_KEY = 'endDateProperty';
export const ALIGNMENT_KEY = 'alignment';

export class TimelineView extends BasesView implements HoverParent {
	readonly type = TIMELINE_VIEW_TYPE;
	hoverPopover: HoverPopover | null = null;
	private readonly rootEl: HTMLElement;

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
		// Groups arrive in order, so each year's groups are adjacent.
		const years = new Map<number, DateGroup<BasesEntry>[]>();
		for (const group of groups) {
			const yearGroups = years.get(group.date.year);
			if (yearGroups) yearGroups.push(group);
			else years.set(group.date.year, [group]);
		}
		for (const [year, yearGroups] of years) {
			this.renderYear(parentEl, sectionKey, year, yearGroups);
		}

		if (undated.length > 0) {
			const undatedEl = parentEl.createDiv({
				cls: 'bases-timeline-undated',
			});
			renderGroup(undatedEl, { text: 'Undated' }, undated, this);
		}
	}

	private renderYear(
		parentEl: HTMLElement,
		sectionKey: string,
		year: number,
		groups: DateGroup<BasesEntry>[],
	): void {
		const headerEl = parentEl.createDiv({ cls: 'bases-timeline-year' });
		headerEl.createEl('h3', { text: formatYear(year) });
		const updateFoldAll = addFoldAllButton(
			headerEl,
			groups.map((group) => foldKey(sectionKey, group.date)),
			formatYear(year),
			this,
		);

		const axisEl = parentEl.createDiv({ cls: 'bases-timeline-axis' });
		for (const group of groups) {
			const text = formatGroupHeading(group.date);
			renderGroup(
				axisEl,
				text ? { text, link: dailyNoteName(group.date) } : null,
				group.entries,
				this,
				getFold(
					this,
					foldKey(sectionKey, group.date),
					updateFoldAll,
				),
			);
		}
	}
}
