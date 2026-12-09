import { describe, expect, it } from 'vitest';
import { latestDate, parseGitLog } from './lastmod.ts';

const log = [
	'',
	'2026-11-20T10:00:00+00:00\n\ndocs/a.md\nsrc/lib/data/x.json\n',
	'2026-10-01T10:00:00+00:00\n\ndocs/a.md\ndocs/b.md\n'
].join('\0');

describe('lastmod', () => {
	it("keeps each file's newest commit date", () => {
		expect(parseGitLog(log)).toEqual({
			'docs/a.md': '2026-11-20T10:00:00+00:00',
			'src/lib/data/x.json': '2026-11-20T10:00:00+00:00',
			'docs/b.md': '2026-10-01T10:00:00+00:00'
		});
	});

	it('takes the newest date across files and directories', () => {
		const dates = parseGitLog(log);
		expect(latestDate(dates, ['docs/b.md'])).toBe('2026-10-01T10:00:00+00:00');
		expect(latestDate(dates, ['docs/b.md', 'src/lib/data/'])).toBe('2026-11-20T10:00:00+00:00');
		expect(latestDate(dates, ['missing.md'])).toBeUndefined();
	});
});
