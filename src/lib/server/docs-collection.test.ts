import { describe, expect, it } from 'vitest';
import { humanizeSlug, loadDocs, neighbours } from './docs-collection.ts';

const doc = (title: string, extra = '', body = 'Body.') =>
	`---\ntitle: ${title}\n${extra}---\n\n${body}\n`;

const K = (group: string, file: string) => `/docs/${group}/${file}`;

describe('loadDocs', () => {
	it('orders groups and pages by their NN prefix and strips it from routes', async () => {
		const { groups, pages } = await loadDocs({
			[K('02-schema', '01-types.md')]: doc('Types'),
			[K('01-getting-started', '02-install.md')]: doc('Install'),
			[K('01-getting-started', '01-introduction.md')]: doc('Introduction'),
			[K('10-write-your-own', '01-template-basics.md')]: doc('Template basics')
		});
		expect(groups.map((g) => g.slug)).toEqual(['getting-started', 'schema', 'write-your-own']);
		expect(pages.map((p) => p.route)).toEqual([
			'getting-started/introduction',
			'getting-started/install',
			'schema/types',
			'write-your-own/template-basics'
		]);
	});

	it('humanizes group titles from the folder slug', async () => {
		const { groups } = await loadDocs({
			[K('04-write-your-own', '01-a.md')]: doc('A')
		});
		expect(groups[0].title).toBe('Write your own');
		expect(humanizeSlug('getting-started')).toBe('Getting started');
	});

	it('keeps title, description, source path and TOC on each page', async () => {
		const { byRoute } = await loadDocs({
			[K('01-start', '01-intro.md')]: doc(
				'Intro',
				'description: The lead paragraph.\n',
				'## First\n\nText.\n\n## Second\n\nMore.'
			)
		});
		const page = byRoute.get('start/intro');
		expect(page?.title).toBe('Intro');
		expect(page?.description).toBe('The lead paragraph.');
		expect(page?.source).toBe('docs/01-start/01-intro.md');
		expect(page?.toc.map((t) => t.id)).toEqual(['first', 'second']);
		expect(page?.html).toContain('<h2 id="first">');
	});

	it('resolves a route to its page for lookups', async () => {
		const { byRoute } = await loadDocs({ [K('01-a', '01-b.md')]: doc('B') });
		expect(byRoute.get('a/b')?.title).toBe('B');
		expect(byRoute.get('a/missing')).toBeUndefined();
	});

	it('uses navTitle for the nav item and keeps title on the page', async () => {
		const { groups, byRoute } = await loadDocs({
			[K('01-compare', '01-stainless.md')]: doc(
				'Alternative to Stainless',
				'navTitle: vs Stainless\n'
			),
			[K('01-compare', '02-grpc.md')]: doc('vs gRPC')
		});
		expect(groups[0].pages).toEqual([
			{ title: 'vs Stainless', route: 'compare/stainless' },
			{ title: 'vs gRPC', route: 'compare/grpc' }
		]);
		expect(byRoute.get('compare/stainless')?.title).toBe('Alternative to Stainless');
		expect(byRoute.get('compare/grpc')?.title).toBe('vs gRPC');
	});

	it('fails on an empty navTitle', async () => {
		await expect(loadDocs({ [K('01-a', '01-b.md')]: doc('B', 'navTitle: ""\n') })).rejects.toThrow(
			/01-a\/01-b\.md: frontmatter field "navTitle" must be a non-empty string/
		);
	});

	it('fails when a page has no title', async () => {
		await expect(
			loadDocs({ [K('01-a', '01-b.md')]: '---\ndescription: x\n---\n\nBody.\n' })
		).rejects.toThrow(/01-a\/01-b\.md: frontmatter field "title" must be a non-empty string/);
	});

	it('fails on an unknown frontmatter field', async () => {
		await expect(
			loadDocs({ [K('01-a', '01-b.md')]: doc('B', 'descripton: typo\n') })
		).rejects.toThrow(/unknown frontmatter field "descripton"/);
	});

	it('fails on invalid YAML and names the file', async () => {
		await expect(
			loadDocs({ [K('01-a', '01-b.md')]: '---\ntitle: [unclosed\n---\n\nBody.\n' })
		).rejects.toThrow(/01-a\/01-b\.md: invalid YAML frontmatter/);
	});

	it('fails when the page has no frontmatter block', async () => {
		await expect(loadDocs({ [K('01-a', '01-b.md')]: 'Just text.\n' })).rejects.toThrow(
			/01-b\.md: missing/
		);
	});

	it('fails on a file outside the NN-group/NN-page layout', async () => {
		await expect(loadDocs({ [K('a', '01-b.md')]: doc('B') })).rejects.toThrow(/two-digit prefixes/);
		await expect(loadDocs({ [K('01-a', 'b.md')]: doc('B') })).rejects.toThrow(/two-digit prefixes/);
	});

	it('fails when two pages share an order prefix in one group', async () => {
		await expect(
			loadDocs({
				[K('01-a', '01-one.md')]: doc('One'),
				[K('01-a', '01-two.md')]: doc('Two')
			})
		).rejects.toThrow(/order prefix 01 is also used by/);
	});

	it('fails when the same group slug appears under two prefixes', async () => {
		await expect(
			loadDocs({
				[K('01-a', '01-one.md')]: doc('One'),
				[K('02-a', '01-two.md')]: doc('Two')
			})
		).rejects.toThrow(/group "a" also exists as "01-a"/);
	});

	it('fails when no page exists', async () => {
		await expect(loadDocs({})).rejects.toThrow(/holds no pages/);
	});
});

describe('neighbours', () => {
	it('links across group boundaries and stops at the ends', async () => {
		const { pages } = await loadDocs({
			[K('01-a', '01-one.md')]: doc('One'),
			[K('02-b', '01-two.md')]: doc('Two'),
			[K('02-b', '02-three.md')]: doc('Three')
		});
		expect(neighbours(pages, 'a/one')).toEqual({
			prev: null,
			next: { title: 'Two', route: 'b/two' }
		});
		expect(neighbours(pages, 'b/two')).toEqual({
			prev: { title: 'One', route: 'a/one' },
			next: { title: 'Three', route: 'b/three' }
		});
		expect(neighbours(pages, 'b/three')).toEqual({
			prev: { title: 'Two', route: 'b/two' },
			next: null
		});
	});

	it('labels a neighbour with its navTitle', async () => {
		const { pages } = await loadDocs({
			[K('01-a', '01-one.md')]: doc('One'),
			[K('01-a', '02-two.md')]: doc('Two, the long title', 'navTitle: Two\n')
		});
		expect(neighbours(pages, 'a/one').next).toEqual({ title: 'Two', route: 'a/two' });
	});

	it('returns no neighbours for an unknown route', async () => {
		const { pages } = await loadDocs({ [K('01-a', '01-one.md')]: doc('One') });
		expect(neighbours(pages, 'nope')).toEqual({ prev: null, next: null });
	});
});
