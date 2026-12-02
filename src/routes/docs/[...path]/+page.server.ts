import { error } from '@sveltejs/kit';
import { getDocPage, getDocPages, neighbours } from '#lib/server/docs.ts';
import { REPO_BLOB } from '#lib/site.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () => getDocPages().map(({ route }) => ({ path: route }));

export const load: PageServerLoad = ({ params }) => {
	const page = getDocPage(params.path);
	if (!page) error(404, 'Doc page not found');
	const { prev, next } = neighbours(getDocPages(), page.route);
	return {
		page: {
			title: page.title,
			description: page.description,
			route: page.route,
			groupTitle: page.group.title,
			source: page.source,
			html: page.html,
			toc: page.toc
		},
		prev,
		next,
		editUrl: `${REPO_BLOB}/${page.source}`
	};
};
