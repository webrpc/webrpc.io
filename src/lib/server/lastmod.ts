/**
 * Parses `git log --format=%x00%cI --name-only` (newest first) into each file's last commit date.
 * Keys are repo paths like `docs/01-getting-started/01-intro.md`.
 */
export function parseGitLog(output: string): Record<string, string> {
	const dates: Record<string, string> = {};
	for (const commit of output.split('\0').slice(1)) {
		const [date, ...files] = commit.split('\n').map((line) => line.trim());
		for (const file of files) {
			if (file && !(file in dates)) dates[file] = date;
		}
	}
	return dates;
}

/**
 * The newest commit date among `sources`: exact repo paths, or directories ending in `/`.
 * Undefined when none of them has a commit, so the sitemap never falls back to the build time.
 */
export function latestDate(dates: Record<string, string>, sources: string[]): string | undefined {
	let latest: string | undefined;
	let latestTime = -Infinity;
	for (const [file, date] of Object.entries(dates)) {
		const matches = sources.some((s) => (s.endsWith('/') ? file.startsWith(s) : file === s));
		const time = Date.parse(date);
		if (matches && time > latestTime) {
			latest = date;
			latestTime = time;
		}
	}
	return latest;
}
