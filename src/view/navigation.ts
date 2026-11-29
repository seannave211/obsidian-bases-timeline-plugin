import { Keymap } from 'obsidian';
import { TIMELINE_VIEW_TYPE, TimelineView } from './timeline-view';

/** Makes `areaEl` open and preview a link, as `linkEl` inside it would. */
export function registerNavigation(
	areaEl: HTMLElement,
	linkEl: HTMLElement,
	linktext: string,
	view: TimelineView,
): void {
	const open = (event: MouseEvent) => {
		const target = event.target as HTMLElement;
		// Links and controls inside property values keep their own behaviour.
		const control = target.closest('a, button, input');
		if (control && control !== linkEl) return;

		event.preventDefault();
		void view.app.workspace.openLinkText(
			linktext,
			'',
			Keymap.isModEvent(event),
		);
	};

	areaEl.addEventListener('click', open);
	areaEl.addEventListener('auxclick', (event) => {
		if (event.button === 1) open(event);
	});
	areaEl.addEventListener('mouseover', (event) => {
		// Fire once on entering the area, not on every child element.
		if (areaEl.contains(event.relatedTarget as Node | null)) return;
		view.app.workspace.trigger('hover-link', {
			event,
			source: TIMELINE_VIEW_TYPE,
			hoverParent: view,
			targetEl: areaEl,
			linktext,
		});
	});
}
