import dates from 'virtual:git-lastmod';
import { buildSitemap, sitemapPaths } from '#lib/server/feeds.ts';
import { getDocPages } from '#lib/server/docs.ts';
import { latestDate } from '#lib/server/lastmod.ts';
import { getPosts, getTags } from '#lib/server/posts.ts';

export const prerender = true;

// The files whose content the home page shows.
const HOME_SOURCES = [
	'src/routes/+page.svelte',
	'src/routes/+page.server.ts',
	'src/lib/components/landing/',
	'src/lib/server/landing-samples.ts',
	'src/lib/data/'
];

export function GET() {
	const posts = getPosts();
	const docs = getDocPages();
	const sources = new Map<string, string[]>([
		['/', HOME_SOURCES],
		['/blog', ['src/routes/blog/+page.svelte', 'blog/']],
		...posts.map((p): [string, string[]] => [`/blog/${p.slug}`, [`blog/${p.slug}/`]]),
		...getTags().map((t): [string, string[]] => [
			`/blog/tag/${t.slug}`,
			posts.filter((p) => p.tagSlugs.includes(t.slug)).map((p) => `blog/${p.slug}/`)
		]),
		...docs.map((d): [string, string[]] => [`/docs/${d.route}`, [d.source]])
	]);

	const paths = sitemapPaths({ posts, tags: getTags(), docs });
	const xml = buildSitemap(paths, (path) => latestDate(dates, sources.get(path) ?? []));
	return new Response(xml, {
		headers: { 'content-type': 'application/xml; charset=utf-8' }
	});
}
