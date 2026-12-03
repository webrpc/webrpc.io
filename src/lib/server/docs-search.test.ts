import { describe, expect, it } from 'vitest';
import type { DocPage } from '#lib/docs/types.ts';
import { createSearchIndex, searchSections } from '#lib/docs/search-index.ts';
import { getDocPages } from './docs.ts';
import { buildSearchRecords, MAX_TEXT_LENGTH, stripMarkup } from './docs-search.ts';

const group = { title: 'Schema', slug: 'schema', pages: [] };

const page = (extra: Partial<DocPage> = {}): DocPage => ({
	title: 'Types',
	route: 'schema/types',
	group,
	description: 'Scalar and composite types.',
	source: 'docs/02-schema/02-types.md',
	html:
		'<p>Intro words.</p>' +
		'<h2 id="scalars">Scalars</h2>' +
		'<p>Use <code>int64</code> &amp; <code>string</code>.</p>' +
		'<h2 id="maps">Maps</h2><h3 id="keys">Keys</h3><ul><li>one</li><li>two</li></ul>',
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

describe('buildSearchRecords', () => {
	it('splits a page into an intro record and one record per h2 with hashes', () => {
		const records = buildSearchRecords([page()]);
		expect(records).toEqual([
			{
				id: '/docs/schema/types',
				url: '/docs/schema/types',
				hash: '',
				pageTitle: 'Types',
				heading: '',
				group: 'Schema',
				description: 'Scalar and composite types.',
				text: 'Intro words.'
			},
			{
				id: '/docs/schema/types#scalars',
				url: '/docs/schema/types',
				hash: 'scalars',
				pageTitle: 'Types',
				heading: 'Scalars',
				group: 'Schema',
				description: '',
				text: 'Use int64 & string.'
			},
			{
				id: '/docs/schema/types#maps',
				url: '/docs/schema/types',
				hash: 'maps',
				pageTitle: 'Types',
				heading: 'Maps',
				group: 'Schema',
				description: '',
				text: 'Keys one two'
			}
		]);
	});

	it('leaves the code-block Copy label out of the text', () => {
		const html =
			'<figure class="code"><figcaption><button type="button" class="copy" data-copy="">Copy</button></figcaption>' +
			'<pre><code>int64</code></pre></figure>';
		const [record] = buildSearchRecords([page({ html })]);
		expect(record.text).toBe('int64');
	});

	it('uses an empty description when the page has none', () => {
		const [record] = buildSearchRecords([page({ description: undefined })]);
		expect(record.description).toBe('');
	});

	it('caps each record text at MAX_TEXT_LENGTH', () => {
		const long = `<h2 id="a">A</h2><p>${'word '.repeat(2000)}</p>`;
		const records = buildSearchRecords([page({ html: long })]);
		expect(records[1].text.length).toBe(MAX_TEXT_LENGTH);
	});

	it('keeps pages in collection order', () => {
		const records = buildSearchRecords([page({ route: 'a/one' }), page({ route: 'b/two' })]);
		expect(records.filter((r) => !r.hash).map((r) => r.url)).toEqual([
			'/docs/a/one',
			'/docs/b/two'
		]);
	});
});

describe('search', () => {
	const streaming = page({
		title: 'Streaming',
		route: 'schema/streaming',
		description: 'Server-sent streams over HTTP.',
		html:
			'<p>Streaming responses use chunked encoding.</p>' +
			'<h2 id="schema">Schema</h2><p>Declare a stream return type.</p>' +
			'<h2 id="server-in-go">Server in Go</h2><p>Implement the handler and write each message to the stream.</p>' +
			'<h2 id="client-in-typescript">Client in TypeScript</h2><p>Iterate the async generator.</p>'
	});
	const records = buildSearchRecords([page(), streaming]);
	const index = createSearchIndex(records);

	it('lands "streaming go" on the Server in Go section', () => {
		const [hit] = searchSections(index, 'streaming go', 8);
		expect(hit.id).toBe('/docs/schema/streaming#server-in-go');
		expect(hit.heading).toBe('Server in Go');
	});

	it('finds the maps section', () => {
		expect(searchSections(index, 'maps', 8)[0].id).toBe('/docs/schema/types#maps');
	});

	it('ranks a Streaming record first for "streaming"', () => {
		expect(searchSections(index, 'streaming', 8)[0].url).toBe('/docs/schema/streaming');
	});

	it('falls back to OR when AND finds nothing', () => {
		const hits = searchSections(index, 'maps zzzzqqq', 8);
		expect(hits[0]?.id).toBe('/docs/schema/types#maps');
	});

	it('keeps at most three hits per page', () => {
		const hits = searchSections(index, 'streaming', 8, 3);
		expect(hits.filter((h) => h.url === '/docs/schema/streaming').length).toBeLessThanOrEqual(3);
	});
});

describe('search over the real docs', () => {
	const index = createSearchIndex(buildSearchRecords(getDocPages()));

	it('lands "streaming go" on the Server in Go section', () => {
		expect(searchSections(index, 'streaming go', 8)[0].id).toBe(
			'/docs/schema/streaming#server-in-go'
		);
	});
});
