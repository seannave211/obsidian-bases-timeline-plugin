import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
	dailyNoteName,
	formatGroupHeading,
	formatRange,
	formatYear,
} from '../src/timeline/format';

test('headings leave the year to the year heading', () => {
	assert.equal(formatYear(850), '850');
	assert.equal(formatGroupHeading({ year: 1850 }, 'en-GB'), null);
	assert.equal(formatGroupHeading({ year: 1850, month: 6 }, 'en-GB'), 'June 1850');
	assert.equal(
		formatGroupHeading({ year: 2026, month: 3, day: 5 }, 'en-GB'),
		'5 March',
	);
});

test('ranges show each end at its own precision', () => {
	assert.equal(
		formatRange({ year: 1850, month: 6, day: 1 }, { year: 1852 }, 'en-GB'),
		'1 Jun 1850 – 1852',
	);
	assert.equal(
		formatRange(
			{ year: 50, month: 3 },
			{ year: 2026, month: 3, day: 5, time: 9 * 3600 },
			'en-GB',
		),
		'Mar 50 – 5 Mar 2026, 09:00',
	);
});

test('only a full date names a daily note', () => {
	assert.equal(dailyNoteName({ year: 850, month: 3, day: 5 }), '0850-03-05');
	assert.equal(dailyNoteName({ year: 1850, month: 6 }), null);
	assert.equal(dailyNoteName({ year: 1850 }), null);
});
