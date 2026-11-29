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
	Direction,
	Entry,
	Timeline,
} from '../timeline/build';
import { formatGroupHeading, formatYear } from '../timeline/format';
import { readDateText } from './read-value';
import { renderCard } from './render-card';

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
			this.renderTimeline(sectionEl, timeline);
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
			this.renderGroup(
				axisEl,
				formatGroupHeading(group.date),
				group.entries,
			);
		}

		if (undated.length > 0) {
			const undatedEl = parentEl.createDiv({
				cls: 'bases-timeline-undated',
			});
			this.renderGroup(undatedEl, 'Undated', undated);
		}
	}

	private renderGroup(
		parentEl: HTMLElement,
		heading: string | null,
		entries: Entry<BasesEntry>[],
	): void {
		const groupEl = parentEl.createDiv({ cls: 'bases-timeline-group' });
		if (heading) {
			groupEl.createEl('h4', {
				cls: 'bases-timeline-date',
				text: heading,
			});
		}
		for (const entry of entries) {
			renderCard(groupEl, entry, this);
		}
	}
}
