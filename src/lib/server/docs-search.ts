import type { DocPage } from '#lib/docs/types.ts';
import type { SearchHeading, SearchRecord } from '#lib/docs/search-index.ts';

/** Enough for a page's opening paragraphs; longer bodies only add index size. */
export const MAX_TEXT_LENGTH = 2000;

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

/** Heading ids and text from the rendered HTML: every h2 and h3, in order. */
export function headingsOf(html: string): SearchHeading[] {
	const headings: SearchHeading[] = [];
	for (const match of html.matchAll(/<h[23]\b[^>]*\sid="([^"]+)"[^>]*>([\s\S]*?)<\/h[23]>/gi)) {
		const text = stripMarkup(match[2]);
		if (text) headings.push({ id: match[1], text });
	}
	return headings;
}

/** Drops the code-block Copy buttons, whose label is UI chrome, not page text. */
function withoutCopyButtons(html: string): string {
	return html.replace(/<button\b[\s\S]*?<\/button>/gi, '');
}

export function buildSearchRecords(pages: DocPage[]): SearchRecord[] {
	return pages.map((page) => ({
		url: `/docs/${page.route}`,
		title: page.title,
		group: page.group.title,
		description: page.description ?? '',
		headings: headingsOf(page.html),
		text: stripMarkup(withoutCopyButtons(page.html)).slice(0, MAX_TEXT_LENGTH)
	}));
}
