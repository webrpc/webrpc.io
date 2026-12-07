import { defineConfig } from 'vitest/config';

// Not vite.config.ts: that loads the Cloudflare dev platform, which fails under the sandbox.
export default defineConfig({
	test: {
		include: ['src/**/*.test.ts', 'scripts/**/*.test.mjs']
	}
});
