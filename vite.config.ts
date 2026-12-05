import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-cloudflare';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		tailwindcss(),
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
