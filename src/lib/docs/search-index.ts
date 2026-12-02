import MiniSearch from 'minisearch';

export interface SearchHeading {
	/** The rendered heading's `id`, used as the URL fragment. */
	id: string;
	text: string;
}

/** One record per docs page, as served from `/search.json`. */
export interface SearchRecord {
	/** Absolute path of the page, e.g. `/docs/schema/types`. Doubles as the record id. */
	url: string;
	title: string;
	group: string;
	description: string;
	/** h2 and h3 headings, in document order. */
	headings: SearchHeading[];
	/** Plain body text, capped at the builder's limit. */
	text: string;
}

export const SEARCH_OPTIONS = {
	idField: 'url',
	fields: ['title', 'headingText', 'description', 'text'],
	storeFields: ['url', 'title', 'group', 'description', 'headings', 'text'],
	searchOptions: {
		boost: { title: 3, headingText: 2 },
		fuzzy: 0.2,
		prefix: true
	}
} as const;

/** The first heading whose text contains one of the matched terms, if any. */
export function matchingHeading(
	headings: SearchHeading[],
	terms: readonly string[]
): SearchHeading | undefined {
	const needles = terms.map((t) => t.toLowerCase());
	return headings.find((h) => {
		const text = h.text.toLowerCase();
		return needles.some((needle) => text.includes(needle));
	});
}

export function createSearchIndex(records: SearchRecord[]): MiniSearch<SearchRecord> {
	const index = new MiniSearch<SearchRecord>({
		idField: SEARCH_OPTIONS.idField,
		fields: [...SEARCH_OPTIONS.fields],
		storeFields: [...SEARCH_OPTIONS.storeFields],
		// Index heading text as one field; `headings` is stored whole, with its ids.
		extractField: (record, field) =>
			field === 'headingText'
				? record.headings.map((h) => h.text).join(' ')
				: record[field as keyof SearchRecord]
	});
	index.addAll(records);
	return index;
}
