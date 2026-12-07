import { describe, expect, it } from 'vitest';
import { isFlagged, nsToUs } from './benchmarks-lib.mjs';

describe('nsToUs', () => {
	it('divides ns by 1000 and rounds to 2 places', () => {
		expect(nsToUs(1500)).toBe(1.5);
		expect(nsToUs(208343)).toBe(208.34);
	});
});

describe('isFlagged', () => {
	it('reads the flag of one metric', () => {
		expect(isFlagged({ median: 1, flagged: true })).toBe(true);
		expect(isFlagged({ median: 1, flagged: false })).toBe(false);
	});

	it('treats a missing metric or flag as not flagged', () => {
		expect(isFlagged(undefined)).toBe(false);
		expect(isFlagged({ median: 1 })).toBe(false);
	});
});
