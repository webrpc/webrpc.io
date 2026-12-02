import type { PostMeta } from '#lib/blog/types.ts';
import { tagSlug } from '#lib/blog/tags.ts';
import { BLOG_ENABLED } from '#lib/site.ts';
import { loadPosts } from './collection.ts';

export { tagSlug };

const sources = import.meta.glob<string>('/src/content/blog/*/index.md', {
	query: '?raw',
	import: 'default',
	eager: true
});

const imageUrls = import.meta.glob<string>(
	'/src/content/blog/*/*.{png,jpg,jpeg,gif,svg,webp,avif}',
	{
		query: '?url&no-inline',
		import: 'default',
		eager: true
	}
);

// Top-level await: Shiki's highlighter loads asynchronously, and the exports stay sync.
const { metas, bodies } = await loadPosts(sources, imageUrls, {
	includeDrafts: import.meta.env.DEV
});

export function getPosts(): PostMeta[] {
	if (!BLOG_ENABLED) return [];
	return [...metas.values()].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function getPost(slug: string) {
	if (!BLOG_ENABLED) return undefined;
	return bodies.get(slug);
}

export function getTags(): { tag: string; slug: string; count: number }[] {
	if (!BLOG_ENABLED) return [];
	const tags = new Map<string, { tag: string; slug: string; count: number }>();
	for (const post of metas.values()) {
		post.tags.forEach((tag, i) => {
			const slug = post.tagSlugs[i];
			const entry = tags.get(slug) ?? { tag, slug, count: 0 };
			entry.count++;
			tags.set(slug, entry);
		});
	}
	return [...tags.values()].sort((a, b) => a.tag.localeCompare(b.tag));
}
