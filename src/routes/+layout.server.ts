import { WEBRPC_VERSION } from '#lib/site.ts';
import type { LayoutServerLoad } from './$types';

const FALLBACK_STARS = 831;

// Runs at build time: the site is prerendered, so stars and version are fixed per deploy.
export const load: LayoutServerLoad = async ({ fetch }) => {
	const [stars, version] = await Promise.all([fetchStars(fetch), fetchVersion(fetch)]);
	return { stars, version };
};

async function github(fetch: typeof globalThis.fetch, path: string): Promise<unknown> {
	try {
		const res = await fetch(`https://api.github.com/repos/webrpc/webrpc${path}`, {
			headers: { Accept: 'application/vnd.github+json' },
			signal: AbortSignal.timeout(5000)
		});
		return res.ok ? await res.json() : undefined;
	} catch {
		return undefined;
	}
}

async function fetchStars(fetch: typeof globalThis.fetch): Promise<number> {
	const repo = (await github(fetch, '')) as { stargazers_count?: unknown } | undefined;
	return typeof repo?.stargazers_count === 'number' ? repo.stargazers_count : FALLBACK_STARS;
}

async function fetchVersion(fetch: typeof globalThis.fetch): Promise<string> {
	const release = (await github(fetch, '/releases/latest')) as { tag_name?: unknown } | undefined;
	const tag = release?.tag_name;
	return typeof tag === 'string' && /^v\d+\.\d+\.\d+$/.test(tag) ? tag.slice(1) : WEBRPC_VERSION;
}
