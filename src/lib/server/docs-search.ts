import type { DocPage } from '#lib/docs/types.ts';
import type { SearchRecord } from '#lib/docs/search-index.ts';

/** Enough for a section's opening paragraphs; longer bodies only add index size. */
export const MAX_TEXT_LENGTH = 1200;

const NAMED_ENTITIES: Record<string, string> = {
	amp: '&',
	lt: '<',
	gt: '>',
	quot: '"',
	apos: "'",
	nbsp: ' '
};

/** Decodes the entities the Markdown renderer emits; unknown ones are left as written. */
function decodeEntities(text: string): string {
	return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, body: string) => {
		if (body[0] === '#') {
			const code =
				body[1] === 'x' || body[1] === 'X' ? parseInt(body.slice(2), 16) : Number(body.slice(1));
			const valid = Number.isInteger(code) && code >= 0 && code <= 0x10ffff;
			return valid ? String.fromCodePoint(code) : match;
		}
		return NAMED_ENTITIES[body.toLowerCase()] ?? match;
	});
}

/** Strips tags and decodes entities, collapsing whitespace. Block tags become spaces so words stay apart. */
export function stripMarkup(html: string): string {
	const withoutTags = html.replace(/<[^>]*>/g, (tag) =>
		/^<\/?(p|li|h\d|pre|div|br|tr|td|th)\b/i.test(tag) ? ' ' : ''
	);
	return decodeEntities(withoutTags).replace(/\s+/g, ' ').trim();
}

/** Drops the code-block Copy buttons, whose label is UI chrome, not page text. */
function withoutCopyButtons(html: string): string {
	return html.replace(/<button\b[\s\S]*?<\/button>/gi, '');
}

const H2 = /<h2\b[^>]*\sid="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/gi;

/** One record per page intro (before the first h2) and one per h2 section, h3s included. */
export function buildSearchRecords(pages: DocPage[]): SearchRecord[] {
	return pages.flatMap((page) => {
		const url = `/docs/${page.route}`;
		const html = withoutCopyButtons(page.html);
		const base = { url, pageTitle: page.title, group: page.group.title };
		const h2s = [...html.matchAll(H2)];
		const introEnd = h2s[0]?.index ?? html.length;
		const records: SearchRecord[] = [
			{
				...base,
				id: url,
				hash: '',
				heading: '',
				description: page.description ?? '',
				text: stripMarkup(html.slice(0, introEnd)).slice(0, MAX_TEXT_LENGTH)
			}
		];
		h2s.forEach((match, n) => {
			const heading = stripMarkup(match[2]);
			if (!heading) return;
			const end = h2s[n + 1]?.index ?? html.length;
			const body = html.slice(match.index + match[0].length, end);
			records.push({
				...base,
				id: `${url}#${match[1]}`,
				hash: match[1],
				heading,
				description: '',
				text: stripMarkup(body).slice(0, MAX_TEXT_LENGTH)
			});
		});
		return records;
	});
}
