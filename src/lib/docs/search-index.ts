import MiniSearch from 'minisearch';

/** One record per page intro or h2 section, as served from `/search.json`. */
export interface SearchRecord {
	/** Page url plus `#hash` for sections. */
	id: string;
	/** Absolute path of the page, e.g. `/docs/schema/types`. */
	url: string;
	/** The h2's `id`; empty on the intro record. */
	hash: string;
	pageTitle: string;
	/** The h2 text; empty on the intro record. */
	heading: string;
	group: string;
	/** The page description, on the intro record only. */
	description: string;
	/** Plain section text, capped at the builder's limit. */
	text: string;
}

export const SEARCH_OPTIONS = {
	idField: 'id',
	fields: ['pageTitle', 'heading', 'description', 'text'],
	storeFields: ['url', 'hash', 'pageTitle', 'heading', 'group', 'description', 'text'],
	searchOptions: {
		boost: { heading: 3, pageTitle: 2 },
		fuzzy: 0.2,
		prefix: true,
		combineWith: 'AND'
	}
} as const;

/** Record position per index, so near-equal scores fall back to page order. */
const positions = new WeakMap<MiniSearch<SearchRecord>, Map<string, number>>();

/** Scores this close count as a tie: sibling sections like "Server in Go" and "Client in Go". */
const TIE_RATIO = 0.03;

export function createSearchIndex(records: SearchRecord[]): MiniSearch<SearchRecord> {
	const index = new MiniSearch<SearchRecord>({
		idField: SEARCH_OPTIONS.idField,
		fields: [...SEARCH_OPTIONS.fields],
		storeFields: [...SEARCH_OPTIONS.storeFields]
	});
	index.addAll(records);
	positions.set(index, new Map(records.map((r, n) => [r.id, n])));
	return index;
}

export type SearchHit = Pick<
	SearchRecord,
	'id' | 'url' | 'hash' | 'pageTitle' | 'heading' | 'group' | 'description' | 'text'
>;

/** Section search: AND first, OR when that finds nothing; at most `perPage` hits per page. */
export function searchSections(
	index: MiniSearch<SearchRecord>,
	query: string,
	limit: number,
	perPage = 3
): SearchHit[] {
	let found = index.search(query, SEARCH_OPTIONS.searchOptions);
	if (found.length === 0)
		found = index.search(query, { ...SEARCH_OPTIONS.searchOptions, combineWith: 'OR' });
	const order = positions.get(index);
	const top = found[0]?.score ?? 0;
	const bucket = (score: number) => Math.floor((top - score) / (top * TIE_RATIO || 1));
	found = [...found].sort(
		(a, b) =>
			bucket(a.score) - bucket(b.score) ||
			(order?.get(String(a.id)) ?? 0) - (order?.get(String(b.id)) ?? 0)
	);
	const perPageCount = new Map<string, number>();
	const hits: SearchHit[] = [];
	for (const r of found) {
		const url = String(r.url);
		const n = perPageCount.get(url) ?? 0;
		if (n >= perPage) continue;
		perPageCount.set(url, n + 1);
		hits.push({
			id: String(r.id),
			url,
			hash: String(r.hash ?? ''),
			pageTitle: String(r.pageTitle),
			heading: String(r.heading ?? ''),
			group: String(r.group),
			description: String(r.description ?? ''),
			text: String(r.text ?? '')
		});
		if (hits.length >= limit) break;
	}
	return hits;
}
