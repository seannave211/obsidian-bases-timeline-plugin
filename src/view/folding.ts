import type { BasesViewConfig } from 'obsidian';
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
 * brings its label up to date.
 */
export function addFoldAllButton(
	parentEl: HTMLElement,
	keys: string[],
	view: TimelineView,
): () => void {
	const allFolded = () => {
		const folds = readSaved(view.config);
		return keys.every((key) => folds.has(key));
	};
	const buttonEl = parentEl.createEl('button', {
		cls: 'bases-timeline-fold-all',
		attr: { type: 'button' },
	});
	const update = () =>
		buttonEl.setText(allFolded() ? 'Unfold all' : 'Fold all');

	buttonEl.addEventListener('click', () => {
		const folds = setFolds(readSaved(view.config), keys, !allFolded());
		save(view.config, folds);
		view.onDataUpdated();
	});
	update();
	return update;
}
