import { error } from '@sveltejs/kit';
import { buildRss } from '#lib/server/feeds.ts';
import { getPosts } from '#lib/server/posts.ts';
import { BLOG_ENABLED } from '#lib/site.ts';

export const prerender = BLOG_ENABLED;

export function GET() {
	if (!BLOG_ENABLED) error(404, 'Not found');
	return new Response(buildRss(getPosts().slice(0, 20)), {
		headers: { 'content-type': 'application/rss+xml; charset=utf-8' }
	});
}
