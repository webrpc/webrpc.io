import { error } from '@sveltejs/kit';
import { getPost, getPosts } from '#lib/server/posts.ts';
import { REPO_BLOB } from '#lib/site.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => getPosts().map(({ slug }) => ({ slug }));

export const load: PageServerLoad = ({ params }) => {
	const post = getPost(params.slug);
	if (!post) error(404, 'Post not found');
	// getPosts() is newest first, so the next entry is the older post.
	const posts = getPosts();
	const older = posts[posts.findIndex((p) => p.slug === params.slug) + 1];
	return {
		post,
		older: older ? { slug: older.slug, title: older.title } : null,
		editUrl: `${REPO_BLOB}/src/content/blog/${params.slug}/index.md`
	};
};

export const prerender = 'auto';
