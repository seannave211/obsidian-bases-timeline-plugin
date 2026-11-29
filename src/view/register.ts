import { Plugin } from 'obsidian';
import {
	ALIGNMENT_KEY,
	DATE_PROPERTY_KEY,
	END_DATE_PROPERTY_KEY,
	TIMELINE_VIEW_TYPE,
	TimelineView,
} from './timeline-view';

export function registerTimelineView(plugin: Plugin): void {
	plugin.registerHoverLinkSource(TIMELINE_VIEW_TYPE, {
		display: 'Bases Timeline',
		defaultMod: true,
	});

	plugin.registerBasesView(TIMELINE_VIEW_TYPE, {
		name: 'Timeline',
		icon: 'lucide-git-commit-vertical',
		factory: (controller, containerEl) =>
			new TimelineView(controller, containerEl),
		options: () => [
			{
				type: 'property',
				key: DATE_PROPERTY_KEY,
				displayName: 'Date property',
				placeholder: 'Select property',
			},
			{
				type: 'property',
				key: END_DATE_PROPERTY_KEY,
				displayName: 'End date property',
				placeholder: 'Optional',
			},
			{
				type: 'dropdown',
				key: ALIGNMENT_KEY,
				displayName: 'Alignment',
				default: 'center',
				options: { left: 'Left', center: 'Center', right: 'Right' },
			},
		],
	});
}
