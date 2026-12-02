import { error } from '@sveltejs/kit';
import { getPosts, getTags } from '#lib/server/posts.ts';
import { BLOG_ENABLED } from '#lib/site.ts';
import type { PageServerLoad } from './$types';

export const prerender = BLOG_ENABLED;

export const load: PageServerLoad = () => {
	if (!BLOG_ENABLED) error(404, 'Not found');
	return { posts: getPosts(), tags: getTags() };
};
