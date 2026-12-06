import { describe, expect, it } from 'vitest';
import { renderMarkdown } from './markdown.ts';

const FILE = 'blog/sample/index.md';
const FM = `---
title: Sample
date: 2026-11-20
author: Tester
tags: [Go]
summary: Summary.
---
`;

const render = (body: string, images: Record<string, string> = {}) =>
	renderMarkdown(FM + body, { file: FILE, images });

describe('renderMarkdown', () => {
	it('adds a visible label and role to GitHub alerts', async () => {
		const { html } = await render('> [!WARNING]\n> Watch the disk.\n');
		expect(html).toContain('<div class="callout callout-warning" role="note">');
		expect(html).toContain('<p class="callout-label">Warning</p>');
		expect(html).toContain('Watch the disk.');
		expect(html).not.toContain('<aside');
	});

	it('removes javascript: links and keeps the text', async () => {
		const { html } = await render('[click](javascript:alert(1))\n');
		expect(html).not.toMatch(/javascript:/i);
		expect(html).toContain('click');
	});

	it('drops whitespace-obfuscated javascript: targets', async () => {
		const { html } = await render('[click](java%09script:alert(1)) [tab](<java\tscript:x>)\n');
		expect(html).not.toMatch(/script:/i);
	});

	it('keeps https, mailto, hash and site-relative links; marks external links noopener', async () => {
		const { html } = await render(
			'[a](https://example.com) [b](mailto:hi@example.com) [c](#top) [d](/blog)\n'
		);
		expect(html).toContain('href="https://example.com" rel="noopener"');
		expect(html).toContain('href="mailto:hi@example.com"');
		expect(html).toContain('href="#top"');
		expect(html).toContain('href="/blog"');
	});

	it('wraps tables in a keyboard-focusable scroll region', async () => {
		const { html } = await render('| a | b |\n| - | - |\n| 1 | 2 |\n');
		expect(html).toMatch(
			/<div class="table-scroll" tabindex="0" role="region" aria-label="Table">\s*<table>/
		);
		expect(html).toMatch(/<\/table>\s*<\/div>/);
	});

	it('throws when a co-located image is missing', async () => {
		await expect(render('![diagram](missing.png)\n')).rejects.toThrow(
			/image "missing.png" not found next to the post/
		);
	});

	it('rewrites a co-located image to its built URL', async () => {
		const images = { '/blog/sample/diagram.png': '/_app/diagram.abc.png' };
		const { html } = await render('![diagram](diagram.png)\n', images);
		expect(html).toContain('src="/_app/diagram.abc.png"');
	});

	it('reports the file when frontmatter is invalid', async () => {
		const bad = FM.replace('2026-11-20', '2026-13-40');
		await expect(renderMarkdown(bad, { file: FILE })).rejects.toThrow(
			`${FILE}: frontmatter field "date" must be a valid date`
		);
	});
});

describe('ridl highlighting', () => {
	it('highlights ridl fences with several token colors', async () => {
		const { html } = await render(
			'```ridl\nservice Api\n\nerror 1000 Unauthorized "unauthorized" HTTP 401\n```\n'
		);
		const colors = new Set(html.match(/color:#[0-9a-f]{6}/gi));
		expect(colors.size).toBeGreaterThan(2);
		expect(html).toContain('Unauthorized');
	});
});

describe('shared shiki languages', () => {
	it('colours a ```go fence, not just ridl', async () => {
		const { html } = await render('```go\npackage main\n\nfunc main() {}\n```\n');
		const colours = new Set(html.match(/color:#[0-9a-f]{6}/gi));
		expect(colours.size).toBeGreaterThan(1);
	});

	it('colours a ```rust fence', async () => {
		const { html } = await render('```rust\nfn main() {\n    let n: u32 = 1;\n}\n```\n');
		// Token spans only: the <pre> style alone carries two colours.
		const colours = new Set(html.match(/<span style="color:#[0-9a-f]{6}/gi));
		expect(colours.size).toBeGreaterThan(1);
	});
});
