import { error } from '@sveltejs/kit';
import { getPosts, getTags } from '#lib/server/posts.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => getTags().map(({ slug }) => ({ tag: slug }));

export const load: PageServerLoad = ({ params }) => {
	const tag = getTags().find((t) => t.slug === params.tag);
	if (!tag) error(404, 'Tag not found');
	return {
		tag: tag.tag,
		tagSlug: tag.slug,
		tags: getTags(),
		posts: getPosts().filter((post) => post.tagSlugs.includes(params.tag))
	};
};

export const prerender = 'auto';
