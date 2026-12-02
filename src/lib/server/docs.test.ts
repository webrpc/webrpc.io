import { describe, expect, it } from 'vitest';
import { getDocPage, getDocPages } from './docs.ts';

// Runs the real content folder, so a broken page fails here, not at build time.
describe('docs content', () => {
	it('loads every page under src/content/docs', () => {
		expect(getDocPages().length).toBeGreaterThan(0);
	});

	it('leaves no template placeholders in the errors page', () => {
		const html = getDocPage('schema/errors')?.html ?? '';
		expect(html).toContain('WebrpcBadRequest');
		expect(html).not.toContain('[CODE]');
		expect(html).not.toContain('[REMAINING');
	});

	it('renders RIDL fences as highlighted code blocks', () => {
		const html = getDocPage('schema/errors')?.html ?? '';
		expect(html).toContain('<figure class="code">');
	});
});
