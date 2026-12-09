/**
 * Parses `git log -M --name-status --format=%x00%cI` (newest first) into each file's last commit date.
 * Keys are repo paths like `docs/01-getting-started/01-intro.md`.
 *
 * A pure rename (`R100`) doesn't change content, so it doesn't count: the file keeps the date of
 * its last real change, found under its old name further back in history.
 */
export function parseGitLog(output: string): Record<string, string> {
	const dates: Record<string, string> = {};
	// A path as it was named in older commits -> its path today.
	const renamed: Record<string, string> = {};
	const current = (path: string) => renamed[path] ?? path;
	for (const commit of output.split('\0').slice(1)) {
		const [date, ...lines] = commit.split('\n').map((line) => line.trim());
		for (const line of lines) {
			if (!line) continue;
			const [status, path, newPath] = line.split('\t');
			if (status.startsWith('R')) {
				const file = current(newPath);
				renamed[path] = file;
				if (status !== 'R100' && !(file in dates)) dates[file] = date;
			} else if (status !== 'D') {
				const file = current(path);
				if (!(file in dates)) dates[file] = date;
			}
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
