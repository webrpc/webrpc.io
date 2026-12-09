import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-cloudflare';
import { sveltekit } from '@sveltejs/kit/vite';
import { execFileSync } from 'node:child_process';
import { defineConfig, type Plugin } from 'vite';
import { parseGitLog } from './src/lib/server/lastmod.ts';

function git(args: string[]): string {
	return execFileSync('git', args, {
		cwd: import.meta.dirname,
		encoding: 'utf8',
		maxBuffer: 64 * 1024 * 1024
	});
}

function isShallow(): boolean {
	return git(['rev-parse', '--is-shallow-repository']).trim() === 'true';
}

// Each file's last commit date, for the sitemap's <lastmod>. A shallow clone is deepened first, since
// its oldest commit would otherwise date every file untouched since then.
function gitLastmod(): Plugin {
	const id = 'virtual:git-lastmod';
	return {
		name: 'git-lastmod',
		resolveId: (source) => (source === id ? '\0' + id : undefined),
		load(resolved) {
			if (resolved !== '\0' + id) return;
			let dates: Record<string, string> = {};
			try {
				if (isShallow()) git(['fetch', '--unshallow', '--quiet']);
				if (isShallow()) throw new Error('the clone is still shallow after git fetch --unshallow');
				dates = parseGitLog(
					git(['-c', 'core.quotePath=false', 'log', '-M', '--name-status', '--format=%x00%cI'])
				);
			} catch (error) {
				this.warn(
					'\n\n*** sitemap.xml is built WITHOUT <lastmod>: full git history is unavailable ' +
						`(${error instanceof Error ? error.message.trim() : String(error)}). ` +
						'Build from a full clone so each page gets its last commit date. ***\n'
				);
			}
			return `export default ${JSON.stringify(dates)};`;
		}
	};
}

export default defineConfig({
	plugins: [
		tailwindcss(),
		gitLastmod(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			// Prerendered pages go through the worker too, so Letter's functions/_middleware.js sees them.
			adapter: adapter({
				routes: { include: ['/*'], exclude: ['<build>', '<files>', '<redirects>'] }
			})
		})
	],
	// Prebundling kit or svelte for SSR duplicates their runtime: redirects and SSR context break with 500 in dev.
	ssr: { optimizeDeps: { exclude: ['@sveltejs/kit', 'svelte'] } }
});
