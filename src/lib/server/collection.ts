import type { Post, PostMeta } from '#lib/blog/types.ts';
import { tagSlug } from '#lib/blog/tags.ts';
import { parseFrontmatter } from './frontmatter.ts';
import { renderMarkdown } from './markdown.ts';

const SLUG = /\/([^/]+)\/index\.md$/;
const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---/;

export interface Collection {
	metas: Map<string, PostMeta>;
	bodies: Map<string, Post>;
}

/** Keys are repo paths like `/src/content/blog/<slug>/index.md`. Drafts are skipped before rendering. */
export async function loadPosts(
	sources: Record<string, string>,
	images: Record<string, string>,
	{ includeDrafts }: { includeDrafts: boolean }
): Promise<Collection> {
	const metas = new Map<string, PostMeta>();
	const bodies = new Map<string, Post>();
	const tagOwners = new Map<string, string>();

	for (const key of Object.keys(sources).sort()) {
		const slug = SLUG.exec(key)?.[1];
		if (!slug) throw new Error(`${key}: post folder must hold an index.md`);
		const source = sources[key];
		const frontmatter = parseFrontmatter(FRONTMATTER.exec(source)?.[1] ?? '', key);
		if (frontmatter.draft && !includeDrafts) continue;

		let tagSlugs: string[];
		try {
			tagSlugs = frontmatter.tags.map(tagSlug);
		} catch (err) {
			throw new Error(`${key}: ${(err as Error).message}`, { cause: err });
		}
		frontmatter.tags.forEach((tag, i) => {
			const owner = tagOwners.get(tagSlugs[i]);
			if (owner !== undefined && owner !== tag) {
				throw new Error(
					`${key}: tags "${owner}" and "${tag}" both map to the URL slug "${tagSlugs[i]}"`
				);
			}
			tagOwners.set(tagSlugs[i], tag);
		});

		const rendered = await renderMarkdown(source, { file: key.slice(1), images });
		const meta: PostMeta = {
			...rendered.frontmatter,
			slug,
			readingMinutes: Math.max(1, Math.ceil(rendered.words / 220)),
			tagSlugs
		};
		metas.set(slug, meta);
		bodies.set(slug, { ...meta, html: rendered.html, toc: rendered.toc });
	}
	return { metas, bodies };
}
