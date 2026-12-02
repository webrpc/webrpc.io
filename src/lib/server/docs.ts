import type { DocGroup, DocPage } from '#lib/docs/types.ts';
import { loadDocs, neighbours } from './docs-collection.ts';

export { neighbours };

const sources = import.meta.glob<string>('/src/content/docs/*/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
});

const imageUrls = import.meta.glob<string>(
	'/src/content/docs/*/*.{png,jpg,jpeg,gif,svg,webp,avif}',
	{
		query: '?url&no-inline',
		import: 'default',
		eager: true
	}
);

// Top-level await: Shiki loads asynchronously, and the lookups below stay sync.
const { groups, pages, byRoute } = await loadDocs(sources, imageUrls);

export function getDocGroups(): DocGroup[] {
	return groups;
}

export function getDocPages(): DocPage[] {
	return pages;
}

export function getDocPage(route: string): DocPage | undefined {
	return byRoute.get(route);
}
