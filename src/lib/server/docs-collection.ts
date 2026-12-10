import { renderMarkdownBody } from './markdown.ts';
import { parseDocFrontmatter } from './docs-frontmatter.ts';
import type { DocGroup, DocPage } from '#lib/docs/types.ts';

/** Keys are repo paths like `/docs/<NN-group>/<NN-page>.md`. */
const PATH = /^\/docs\/(\d{2}-[a-z0-9-]+)\/(\d{2}-[a-z0-9-]+)\.md$/;
const DIR_PREFIX = /^\d{2}-/;

export interface DocsCollection {
	groups: DocGroup[];
	pages: DocPage[];
	byRoute: Map<string, DocPage>;
}

/** Strips the NN- order prefix and turns the slug into a title: `write-your-own` -> `Write your own`. */
export function humanizeSlug(slug: string): string {
	const words = slug.replace(/-/g, ' ');
	return words.charAt(0).toUpperCase() + words.slice(1);
}

export async function loadDocs(
	sources: Record<string, string>,
	images: Record<string, string> = {}
): Promise<DocsCollection> {
	const groups: DocGroup[] = [];
	const pages: DocPage[] = [];
	const byRoute = new Map<string, DocPage>();
	const groupDirs = new Map<string, string>();
	const pageNumbers = new Map<string, string>();

	// Sorted keys put NN- prefixes in order, so group and page order follow the folder names.
	for (const key of Object.keys(sources).sort()) {
		const match = PATH.exec(key);
		if (!match) {
			throw new Error(
				`${key}: docs must live at docs/<NN-group>/<NN-page>.md with two-digit prefixes`
			);
		}
		const [, dir, file] = match;
		const groupSlug = dir.replace(DIR_PREFIX, '');
		const pageSlug = file.replace(DIR_PREFIX, '');
		const order = file.slice(0, 2);

		const prevDir = groupDirs.get(groupSlug);
		if (prevDir !== undefined && prevDir !== dir) {
			throw new Error(`${key}: group "${groupSlug}" also exists as "${prevDir}"`);
		}
		groupDirs.set(groupSlug, dir);

		const route = `${groupSlug}/${pageSlug}`;
		const orderKey = `${dir}/${order}`;
		const prevPage = pageNumbers.get(orderKey);
		if (prevPage !== undefined)
			throw new Error(`${key}: order prefix ${order} is also used by ${prevPage}`);
		pageNumbers.set(orderKey, key);
		if (byRoute.has(route)) throw new Error(`${key}: route /docs/${route} is already taken`);

		const source = sources[key];
		const rendered = await renderMarkdownBody(source, { file: key.slice(1), images });
		const frontmatter = parseDocFrontmatter(rendered.yaml, key);

		let group = groups.find((g) => g.slug === groupSlug);
		if (!group) {
			group = { title: humanizeSlug(groupSlug), slug: groupSlug, pages: [] };
			groups.push(group);
		}
		group.pages.push({ title: frontmatter.navTitle ?? frontmatter.title, route });
		const page: DocPage = {
			title: frontmatter.title,
			route,
			navTitle: frontmatter.navTitle,
			group,
			description: frontmatter.description,
			source: key.slice(1),
			html: rendered.html,
			toc: rendered.toc
		};
		pages.push(page);
		byRoute.set(route, page);
	}
	if (pages.length === 0) throw new Error('docs holds no pages');
	return { groups, pages, byRoute };
}

/** Previous and next pages across the whole ordered list, not just the current group. */
export function neighbours(pages: DocPage[], route: string) {
	const i = pages.findIndex((p) => p.route === route);
	if (i === -1) return { prev: null, next: null };
	const toNav = (p: DocPage | undefined) =>
		p ? { title: p.navTitle ?? p.title, route: p.route } : null;
	return { prev: toNav(pages[i - 1]), next: toNav(pages[i + 1]) };
}
