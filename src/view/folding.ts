import { BasesViewConfig, setIcon } from 'obsidian';
import { readFolds, setFolds, toggleFold } from '../timeline/folds';
import type { Fold } from './render-group';
import type { TimelineView } from './timeline-view';

const FOLDED_DATES_KEY = 'foldedDates';

// Folds are saved with the view in the .base file.
function readSaved(config: BasesViewConfig): Set<string> {
	return readFolds(config.get(FOLDED_DATES_KEY));
}

function save(config: BasesViewConfig, folds: Set<string>): void {
	// Null removes the setting once nothing is folded.
	config.set(FOLDED_DATES_KEY, folds.size > 0 ? [...folds] : null);
}

export function getFold(
	view: TimelineView,
	key: string,
	onToggle: () => void,
): Fold {
	return {
		folded: readSaved(view.config).has(key),
		toggle: () => {
			const folds = toggleFold(readSaved(view.config), key);
			save(view.config, folds);
			onToggle();
			return folds.has(key);
		},
	};
}

/**
 * Adds a button that folds or unfolds all of `keys`. Returns a function that
 * brings its icon and label up to date.
 */
export function addFoldAllButton(
	parentEl: HTMLElement,
	keys: string[],
	period: string,
	view: TimelineView,
): () => void {
	const allFolded = () => {
		const folds = readSaved(view.config);
		return keys.every((key) => folds.has(key));
	};
	const buttonEl = parentEl.createEl('button', {
		cls: 'clickable-icon',
		attr: { type: 'button' },
	});
	// The icon shows what selecting the button will do.
	const update = () => {
		const folded = allFolded();
		setIcon(buttonEl, folded ? 'lucide-maximize' : 'lucide-minimize');
		// The button has no text, so name it for tooltips and screen readers.
		const action = folded ? 'Unfold' : 'Fold';
		buttonEl.setAttribute('aria-label', `${action} all ${period} notes`);
	};

	buttonEl.addEventListener('click', () => {
		const folds = setFolds(readSaved(view.config), keys, !allFolded());
		save(view.config, folds);
		view.onDataUpdated();
	});
	update();
	return update;
}
