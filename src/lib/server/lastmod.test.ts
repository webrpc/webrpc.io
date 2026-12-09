import { describe, expect, it } from 'vitest';
import { latestDate, parseGitLog } from './lastmod.ts';

const gitLog = (...commits: string[][]) =>
	['', ...commits.map(([date, ...lines]) => `${date}\n\n${lines.join('\n')}\n`)].join('\0');

const log = gitLog(
	['2026-11-20T10:00:00+00:00', 'M\tdocs/a.md', 'A\tsrc/lib/data/x.json'],
	['2026-10-01T10:00:00+00:00', 'M\tdocs/a.md', 'A\tdocs/b.md']
);

describe('lastmod', () => {
	it("keeps each file's newest commit date", () => {
		expect(parseGitLog(log)).toEqual({
			'docs/a.md': '2026-11-20T10:00:00+00:00',
			'src/lib/data/x.json': '2026-11-20T10:00:00+00:00',
			'docs/b.md': '2026-10-01T10:00:00+00:00'
		});
	});

	it('skips pure renames and follows the file to its last real change', () => {
		const dates = parseGitLog(
			gitLog(
				['2026-12-08T00:00:00+00:00', 'R100\tdocs/05-x/a.md\tdocs/06-x/a.md'],
				['2026-12-01T00:00:00+00:00', 'R100\tdocs/04-x/a.md\tdocs/05-x/a.md'],
				['2026-11-01T00:00:00+00:00', 'M\tdocs/04-x/a.md'],
				['2026-10-01T00:00:00+00:00', 'A\tdocs/04-x/a.md']
			)
		);
		expect(dates['docs/06-x/a.md']).toBe('2026-11-01T00:00:00+00:00');
	});

	it('counts a rename with edits as a change, and ignores deletes', () => {
		const dates = parseGitLog(
			gitLog(
				['2026-12-08T00:00:00+00:00', 'R087\tdocs/old.md\tdocs/new.md', 'D\tdocs/gone.md'],
				['2026-11-01T00:00:00+00:00', 'M\tdocs/old.md', 'M\tdocs/gone.md']
			)
		);
		expect(dates['docs/new.md']).toBe('2026-12-08T00:00:00+00:00');
		expect(dates['docs/gone.md']).toBe('2026-11-01T00:00:00+00:00');
	});

	it('takes the newest date across files and directories', () => {
		const dates = parseGitLog(log);
		expect(latestDate(dates, ['docs/b.md'])).toBe('2026-10-01T10:00:00+00:00');
		expect(latestDate(dates, ['docs/b.md', 'src/lib/data/'])).toBe('2026-11-20T10:00:00+00:00');
		expect(latestDate(dates, ['missing.md'])).toBeUndefined();
	});
});
