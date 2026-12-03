import type { LayoutServerLoad } from './$types';

const FALLBACK_STARS = 831;

// Runs at build time: the site is prerendered, so the count is fixed per deploy.
export const load: LayoutServerLoad = async ({ fetch }) => ({
	stars: await fetchStars(fetch)
});

async function fetchStars(fetch: typeof globalThis.fetch): Promise<number> {
	try {
		const res = await fetch('https://api.github.com/repos/webrpc/webrpc', {
			headers: { Accept: 'application/vnd.github+json' },
			signal: AbortSignal.timeout(5000)
		});
		if (!res.ok) return FALLBACK_STARS;
		const repo: { stargazers_count?: unknown } = await res.json();
		return typeof repo.stargazers_count === 'number' ? repo.stargazers_count : FALLBACK_STARS;
	} catch {
		return FALLBACK_STARS;
	}
}
