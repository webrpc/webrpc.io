import { describe, expect, it } from 'vitest';
import type { DocPage } from '#lib/docs/types.ts';
import { createSearchIndex, matchingHeading, type SearchHeading } from '#lib/docs/search-index.ts';
import { buildSearchRecords, headingsOf, MAX_TEXT_LENGTH, stripMarkup } from './docs-search.ts';

const group = { title: 'Schema', slug: 'schema', pages: [] };

const page = (extra: Partial<DocPage> = {}): DocPage => ({
	title: 'Types',
	route: 'schema/types',
	group,
	description: 'Scalar and composite types.',
	source: 'src/content/docs/02-schema/02-types.md',
	html:
		'<h2 id="scalars">Scalars</h2>' +
		'<p>Use <code>int64</code> &amp; <code>string</code>.</p>' +
		'<h3 id="maps">Maps</h3><ul><li>one</li><li>two</li></ul>',
	toc: [{ id: 'scalars', text: 'Scalars' }],
	...extra
});

describe('stripMarkup', () => {
	it('removes tags and decodes the entities the renderer emits', () => {
		expect(stripMarkup('<p>a &amp; b &lt;c&gt; &quot;d&quot; &#39;e&#39; &#x41;</p>')).toBe(
			`a & b <c> "d" 'e' A`
		);
	});

	it('keeps words apart across block boundaries', () => {
		expect(stripMarkup('<li>one</li><li>two</li>')).toBe('one two');
	});

	it('leaves unknown entities as written', () => {
		expect(stripMarkup('<p>&unknown; x</p>')).toBe('&unknown; x');
	});

	it('leaves numeric entities outside Unicode as written instead of throwing', () => {
		expect(stripMarkup('<p>&#x110000; &#99999999999999999999; ok</p>')).toBe(
			'&#x110000; &#99999999999999999999; ok'
		);
	});
});

describe('headingsOf', () => {
	it('returns h2 and h3 ids and text in order', () => {
		expect(headingsOf(page().html)).toEqual([
			{ id: 'scalars', text: 'Scalars' },
			{ id: 'maps', text: 'Maps' }
		]);
	});
});

describe('buildSearchRecords', () => {
	it('builds one record per page with url, title, group, description, headings and text', () => {
		const [record] = buildSearchRecords([page()]);
		expect(record).toEqual({
			url: '/docs/schema/types',
			title: 'Types',
			group: 'Schema',
			description: 'Scalar and composite types.',
			headings: [
				{ id: 'scalars', text: 'Scalars' },
				{ id: 'maps', text: 'Maps' }
			],
			text: 'Scalars Use int64 & string. Maps one two'
		});
	});

	it('leaves the code-block Copy label out of the body text', () => {
		const html =
			'<figure class="code"><figcaption><button type="button" class="copy" data-copy="">Copy</button></figcaption>' +
			'<pre><code>int64</code></pre></figure>';
		const [record] = buildSearchRecords([page({ html })]);
		expect(record.text).toBe('int64');
		expect(record.text).not.toContain('Copy');
	});

	it('uses an empty description when the page has none', () => {
		const [record] = buildSearchRecords([page({ description: undefined })]);
		expect(record.description).toBe('');
	});

	it('caps body text at MAX_TEXT_LENGTH', () => {
		const long = `<p>${'word '.repeat(2000)}</p>`;
		const [record] = buildSearchRecords([page({ html: long })]);
		expect(record.text.length).toBe(MAX_TEXT_LENGTH);
	});

	it('keeps pages in collection order', () => {
		const records = buildSearchRecords([page({ route: 'a/one' }), page({ route: 'b/two' })]);
		expect(records.map((r) => r.url)).toEqual(['/docs/a/one', '/docs/b/two']);
	});
});

describe('createSearchIndex', () => {
	it('finds pages by title prefix and tolerates a typo', () => {
		const index = createSearchIndex(
			buildSearchRecords([
				page(),
				page({ title: 'Errors', route: 'schema/errors', description: 'Error codes.', html: '' })
			])
		);
		const opts = { prefix: true, fuzzy: 0.2 };
		expect(index.search('typ', opts)[0]?.id).toBe('/docs/schema/types');
		expect(index.search('erors', opts)[0]?.id).toBe('/docs/schema/errors');
	});
});

describe('matchingHeading', () => {
	const headings = [
		{ id: 'scalars', text: 'Scalars' },
		{ id: 'maps', text: 'Maps' }
	];

	it('returns the first heading that contains a matched term', () => {
		expect(matchingHeading(headings, ['maps'])?.id).toBe('maps');
	});

	it('returns undefined when no heading matches', () => {
		expect(matchingHeading(headings, ['streams'])).toBeUndefined();
	});
});

describe('search hits', () => {
	it('finds a page by a heading word, so the hit can link to that heading', () => {
		const index = createSearchIndex(buildSearchRecords([page()]));
		const [hit] = index.search('maps');
		expect(hit?.id).toBe('/docs/schema/types');
		expect(matchingHeading(hit.headings as SearchHeading[], hit.terms)?.id).toBe('maps');
	});
});
