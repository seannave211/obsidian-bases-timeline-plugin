import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildTimeline, Direction } from '../src/timeline/build';

const entry = (name: string, start: string | null, end: string | null = null) => ({
	source: name,
	start,
	end,
});

const layout = (direction: Direction, ...inputs: ReturnType<typeof entry>[]) =>
	buildTimeline(inputs, direction).groups.map((group) =>
		group.entries.map((e) => e.source),
	);

test('notes on the same day share a group, whatever their times', () => {
	assert.deepEqual(
		layout(
			'ASC',
			entry('late', '2026-03-05T17:30'),
			entry('next', '2026-03-06'),
			entry('early', '2026-03-05T09:00'),
		),
		[['early', 'late'], ['next']],
	);
});

test('untimed notes come first, then times follow the direction', () => {
	const inputs = [
		entry('09', '2026-03-05T09:00'),
		entry('untimed', '2026-03-05'),
		entry('17', '2026-03-05T17:30'),
	];
	assert.deepEqual(layout('DESC', ...inputs), [['untimed', '17', '09']]);
	assert.deepEqual(layout('ASC', ...inputs), [['untimed', '09', '17']]);
});

test('ties and partial-date groups keep the Base sort order', () => {
	assert.deepEqual(
		layout('DESC', entry('b', '1850'), entry('a', '1850')),
		[['b', 'a']],
	);
	assert.deepEqual(
		layout(
			'ASC',
			entry('z', '2026-03-05T09:00'),
			entry('y', '2026-03-05T09:00'),
		),
		[['z', 'y']],
	);
});

test('partial dates sit at the top of their period in either direction', () => {
	const inputs = [
		entry('jan-2', '1850-01-02'),
		entry('june-day', '1850-06-15'),
		entry('june', '1850-06'),
		entry('year', '1850'),
		entry('older', '1849-12-31'),
	];
	assert.deepEqual(layout('ASC', ...inputs), [
		['older'],
		['year'],
		['jan-2'],
		['june'],
		['june-day'],
	]);
	assert.deepEqual(layout('DESC', ...inputs), [
		['year'],
		['june'],
		['june-day'],
		['jan-2'],
		['older'],
	]);
});

test('missing and unreadable dates go to the undated group in input order', () => {
	const { groups, undated } = buildTimeline(
		[entry('bad', 'next spring'), entry('none', null), entry('blank', '  ')],
		'DESC',
	);
	assert.equal(groups.length, 0);
	assert.deepEqual(
		undated.map((e) => [e.source, e.warning]),
		[
			['bad', 'bad-date'],
			['none', null],
			['blank', null],
		],
	);
});

test('an invalid end date is dropped and flagged', () => {
	const { groups } = buildTimeline(
		[
			entry('ok', '2026-03-05', '2026-03-09'),
			entry('backwards', '2026-03-05', '2026-03-01'),
			entry('garbled', '2026-03-05', 'later'),
		],
		'ASC',
	);
	assert.deepEqual(
		groups[0]?.entries.map((e) => [e.source, e.end?.day ?? null, e.warning]),
		[
			['ok', 9, null],
			['backwards', null, 'bad-end'],
			['garbled', null, 'bad-end'],
		],
	);
});
