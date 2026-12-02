import { redirect } from '@sveltejs/kit';
import { getDocPages } from '#lib/server/docs.ts';
import type { PageServerLoad } from './$types';

export const prerender = true;

export const load: PageServerLoad = () => {
	redirect(307, `/docs/${getDocPages()[0].route}`);
};
