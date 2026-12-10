import { parse } from 'yaml';
import type { DocFrontmatter } from '#lib/docs/types.ts';

const FIELDS = new Set(['title', 'description', 'navTitle']);

export function parseDocFrontmatter(source: string, file: string): DocFrontmatter {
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
	const unknown = Object.keys(f).filter((k) => !FIELDS.has(k));
	if (unknown.length > 0) {
		throw new Error(`${file}: unknown frontmatter field "${unknown[0]}"`);
	}
	if (typeof f.title !== 'string' || f.title.trim() === '') {
		throw new Error(`${file}: frontmatter field "title" must be a non-empty string`);
	}
	if (
		f.description !== undefined &&
		(typeof f.description !== 'string' || f.description.trim() === '')
	) {
		throw new Error(`${file}: frontmatter field "description" must be a non-empty string`);
	}
	if (f.navTitle !== undefined && (typeof f.navTitle !== 'string' || f.navTitle.trim() === '')) {
		throw new Error(`${file}: frontmatter field "navTitle" must be a non-empty string`);
	}
	const out: DocFrontmatter = { title: f.title };
	if (f.description !== undefined) out.description = f.description;
	if (f.navTitle !== undefined) out.navTitle = f.navTitle;
	return out;
}
