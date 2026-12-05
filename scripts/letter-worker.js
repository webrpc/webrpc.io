// Runs after `vite build`. adapter-cloudflare writes a `_worker.js`, and Cloudflare Pages ignores
// `functions/` whenever one exists, so this puts Letter's functions/_middleware.js in front of
// SvelteKit's worker. The moved worker sits in the sibling cloudflare-tmp directory, so its
// relative import of `./../cloudflare-tmp/server.js` still resolves, and it is not uploaded as an asset.
import fs from 'node:fs';

const worker = '.svelte-kit/cloudflare/_worker.js';
const moved = '.svelte-kit/cloudflare-tmp/sveltekit-worker.js';
const marker = '// Letter: wraps the SvelteKit worker.';

if (!fs.readFileSync(worker, 'utf8').startsWith(marker)) {
	fs.renameSync(worker, moved);
	fs.writeFileSync(
		worker,
		`${marker}
import { onRequest } from './../../functions/_middleware.js';
import sveltekit from './../cloudflare-tmp/sveltekit-worker.js';

export default {
	fetch(request, env, ctx) {
		return onRequest({
			request,
			env,
			waitUntil: (promise) => ctx.waitUntil(promise),
			next: () => sveltekit.fetch(request, env, ctx)
		});
	}
};
`
	);
}
