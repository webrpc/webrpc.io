import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { highlightLandingSamples, LANDING_SAMPLES } from '#lib/server/landing-samples.ts';

const DIR = join(dirname(fileURLToPath(import.meta.url)), 'samples');
const files = readdirSync(DIR);
const referenced = Object.values(LANDING_SAMPLES).map((s) => s.file);

describe('landing samples', () => {
	it('every sample file is referenced and every reference exists', () => {
		expect([...files].sort()).toEqual([...referenced].sort());
	});

	it('highlights every sample to non-empty HTML', async () => {
		const html = await highlightLandingSamples();
		for (const id of Object.keys(LANDING_SAMPLES)) {
			expect(html[id], id).toMatch(/^<pre[\s>]/);
			expect(html[id], id).toContain('<span');
		}
	});

	it('colours RIDL samples with several token colours', async () => {
		const html = await highlightLandingSamples();
		for (const [id, { lang }] of Object.entries(LANDING_SAMPLES)) {
			if (lang !== 'ridl') continue;
			const colours = new Set(html[id].match(/color:#[0-9a-f]{6}/gi));
			expect(colours.size, id).toBeGreaterThan(1);
		}
	});

	it('keeps the sample text byte-for-byte', async () => {
		const html = await highlightLandingSamples();
		const text = html['hero.ridl']
			.replace(/<[^>]+>/g, '')
			.replace(/&lt;/g, '<')
			.replace(/&gt;/g, '>')
			.replace(/&amp;/g, '&');
		expect(text.trimEnd()).toBe(readFileSync(join(DIR, 'hero-api.ridl'), 'utf8').trimEnd());
	});
});
