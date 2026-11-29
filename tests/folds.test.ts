import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
	foldKey,
	readFolds,
	setFolds,
	toggleFold,
	yearFoldKey,
} from '../src/timeline/folds';

test('fold keys differ by section and by date precision', () => {
	const keys = [
		foldKey('', { year: 1850 }),
		foldKey('', { year: 1850, month: 6 }),
		foldKey('', { year: 1850, month: 6, day: 1 }),
		foldKey('travel', { year: 1850 }),
	];
	assert.equal(new Set(keys).size, keys.length);
	assert.equal(foldKey('', { year: 1850 }), keys[0]);
});

test('a malformed saved value is ignored', () => {
	for (const value of [undefined, null, 'x', 3, {}]) {
		assert.deepEqual([...readFolds(value)], []);
	}
	assert.deepEqual([...readFolds(['a', 1, null, 'b'])], ['a', 'b']);
});

test('toggling folds and then unfolds without changing the original', () => {
	const none = new Set<string>();
	const folded = toggleFold(none, 'a');
	assert.deepEqual([...folded], ['a']);
	assert.deepEqual([...toggleFold(folded, 'a')], []);
	assert.equal(none.size, 0);
});

test('folding or unfolding many keys leaves other saved folds alone', () => {
	const saved = new Set(['hidden', 'a']);
	assert.deepEqual([...setFolds(saved, ['a', 'b'], true)], ['hidden', 'a', 'b']);
	assert.deepEqual([...setFolds(saved, ['a', 'b'], false)], ['hidden']);
	assert.equal(saved.size, 2);
});

test('folding a year is separate from folding a year-only date group', () => {
	assert.notEqual(yearFoldKey('', 1850), foldKey('', { year: 1850 }));
	assert.notEqual(yearFoldKey('', 1850), yearFoldKey('travel', 1850));
});
