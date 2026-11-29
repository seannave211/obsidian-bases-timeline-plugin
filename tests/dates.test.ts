import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isEndBeforeStart, parseDate } from '../src/timeline/dates';

const date = (text: string) => {
	const parsed = parseDate(text);
	assert.ok(parsed, `expected ${text} to parse`);
	return parsed;
};

test('reads a year, a year-month and a full date', () => {
	assert.deepEqual(parseDate('1850'), { year: 1850 });
	assert.deepEqual(parseDate('1850-06'), { year: 1850, month: 6 });
	assert.deepEqual(parseDate('0850-03-01'), { year: 850, month: 3, day: 1 });
});

test('reads a datetime as written, ignoring any time zone', () => {
	const expected = { year: 2026, month: 3, day: 5, time: 17 * 3600 + 30 * 60 };
	for (const text of [
		'2026-03-05T17:30',
		'2026-03-05 17:30:00',
		'2026-03-05T17:30:00.000Z',
		'2026-03-05T17:30:00-07:00',
	]) {
		assert.deepEqual(parseDate(text), expected, text);
	}
});

test('rejects anything that is not a real calendar date', () => {
	for (const text of [
		'',
		'next spring',
		'850',
		'-0044',
		'2026-13',
		'2026-02-29',
		'2026-04-31',
		'2026-03-05T24:00',
		'2026-03T10:00',
		'05/03/2026',
	]) {
		assert.equal(parseDate(text), null, text);
	}
	assert.ok(parseDate('2024-02-29'));
});

test('compares an end date only as precisely as both values allow', () => {
	const before = (start: string, end: string) =>
		isEndBeforeStart(date(start), date(end));
	assert.equal(before('1850-06-01', '1850'), false);
	assert.equal(before('1850-06-01', '1850-05'), true);
	assert.equal(before('1850', '1849-12-31'), true);
	assert.equal(before('2026-03-05T17:00', '2026-03-05'), false);
	assert.equal(before('2026-03-05T17:00', '2026-03-05T09:00'), true);
});
