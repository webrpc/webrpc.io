import { describe, expect, it } from 'vitest';
import type { PostMeta } from '#lib/blog/types.ts';
import { BLOG_ENABLED } from '#lib/site.ts';
import { buildRss, buildSitemap, sitemapPaths } from './feeds.ts';

const post = (overrides: Partial<PostMeta>): PostMeta => ({
	title: 'Title',
	date: '2026-11-20',
	author: 'Tester',
	tags: [],
	summary: 'Summary',
	slug: 'slug',
	readingMinutes: 1,
	tagSlugs: [],
	...overrides
});

describe('buildRss', () => {
	it('escapes & and < in titles and summaries', () => {
		const xml = buildRss([post({ title: 'Fish & <chips>', summary: 'a < b & c' })]);
		expect(xml).toContain('<title>Fish &amp; &lt;chips&gt;</title>');
		expect(xml).toContain('<description>a &lt; b &amp; c</description>');
		expect(xml).not.toContain('Fish & <chips>');
	});

	it('dates items at noon UTC', () => {
		const xml = buildRss([post({ date: '2026-11-20' })]);
		expect(xml).toContain('12:00:00 GMT');
	});
});

describe('sitemap', () => {
	it('lists the home page and the blog index only when the blog is on', () => {
		const paths = sitemapPaths({ posts: [], tags: [] });
		expect(paths).toContain('/');
		expect(paths.includes('/blog')).toBe(BLOG_ENABLED);
	});

	it('lists every docs page under /docs', () => {
		const paths = sitemapPaths({
			posts: [],
			tags: [],
			docs: [{ route: 'schema/errors' }]
		});
		expect(paths).toContain('/docs/schema/errors');
		expect(paths).not.toContain('/docs');
	});

	it('escapes XML in every loc', () => {
		const xml = buildSitemap(['/a&b']);
		expect(xml).toContain('<loc>https://webrpc.io/a&amp;b</loc>');
	});

	it('adds a lastmod only where the page has a date', () => {
		const xml = buildSitemap(['/', '/docs/x'], (path) =>
			path === '/' ? '2026-11-20T10:00:00+00:00' : undefined
		);
		expect(xml).toContain(
			'<loc>https://webrpc.io/</loc><lastmod>2026-11-20T10:00:00+00:00</lastmod></url>'
		);
		expect(xml).toContain('<loc>https://webrpc.io/docs/x</loc></url>');
	});
});
