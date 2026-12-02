import { buildSitemap, sitemapPaths } from '#lib/server/feeds.ts';
import { getDocPages } from '#lib/server/docs.ts';
import { getPosts, getTags } from '#lib/server/posts.ts';

export const prerender = true;

export function GET() {
	const paths = sitemapPaths({ posts: getPosts(), tags: getTags(), docs: getDocPages() });
	return new Response(buildSitemap(paths), {
		headers: { 'content-type': 'application/xml; charset=utf-8' }
	});
}
