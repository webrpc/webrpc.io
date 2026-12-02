import { buildSearchRecords } from '#lib/server/docs-search.ts';
import { getDocPages } from '#lib/server/docs.ts';

export const prerender = true;

export function GET() {
	return Response.json(buildSearchRecords(getDocPages()));
}
