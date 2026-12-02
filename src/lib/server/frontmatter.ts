import { parse } from 'yaml';
import type { Excerpt, Frontmatter } from '#lib/blog/types.ts';

export function parseFrontmatter(source: string, file: string): Frontmatter {
	let data: unknown;
	try {
		data = parse(source);
	} catch (err) {
		throw new Error(`${file}: invalid YAML frontmatter: ${(err as Error).message}`, { cause: err });
	}
	if (typeof data !== 'object' || data === null || Array.isArray(data)) {
		throw new Error(`${file}: frontmatter must be a YAML mapping`);
	}
	const f = data as Record<string, unknown>;
	const fail = (field: string, reason: string): never => {
		throw new Error(`${file}: frontmatter field "${field}" ${reason}`);
	};
	const str = (field: string): string => {
		const v = f[field];
		if (typeof v !== 'string' || v.trim() === '') fail(field, 'must be a non-empty string');
		return v as string;
	};

	const date = str('date');
	if (!isIsoDate(date))
		fail('date', `must be a valid date as 'YYYY-MM-DD', got ${JSON.stringify(date)}`);

	if (!Array.isArray(f.tags) || f.tags.some((t) => typeof t !== 'string' || t.trim() === '')) {
		fail('tags', 'must be a list of non-empty strings');
	}

	if (f.draft !== undefined && typeof f.draft !== 'boolean') fail('draft', 'must be true or false');

	const frontmatter: Frontmatter = {
		title: str('title'),
		date,
		author: str('author'),
		tags: f.tags as string[],
		summary: str('summary')
	};
	if (f.draft !== undefined) frontmatter.draft = f.draft as boolean;
	if (f.excerpt !== undefined)
		frontmatter.excerpt = parseExcerpt(f.excerpt, () =>
			fail('excerpt', 'must have string fields "lang" and "code"')
		);
	return frontmatter;
}

function isIsoDate(value: string): boolean {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
	const d = new Date(`${value}T00:00:00Z`);
	return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

function parseExcerpt(value: unknown, fail: () => never): Excerpt {
	if (typeof value !== 'object' || value === null) return fail();
	const e = value as Record<string, unknown>;
	if (typeof e.lang !== 'string' || typeof e.code !== 'string') return fail();
	return { lang: e.lang, code: e.code };
}
