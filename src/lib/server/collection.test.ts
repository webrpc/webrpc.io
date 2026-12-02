import { describe, expect, it } from 'vitest';
import { loadPosts } from './collection.ts';

const source = (
	slug: string,
	{ tags = ['Go'], draft }: { tags?: string[]; draft?: boolean } = {}
) =>
	`---
title: ${slug} post
date: 2026-11-20
author: Tester
tags: [${tags.map((t) => JSON.stringify(t)).join(', ')}]
summary: Summary.${draft === undefined ? '' : `\ndraft: ${draft}`}
---

Body text.
`;

const key = (slug: string) => `/src/content/blog/${slug}/index.md`;

describe('loadPosts', () => {
	it('skips drafts outside dev without rendering them', async () => {
		const { metas, bodies } = await loadPosts(
			{ [key('live')]: source('live'), [key('wip')]: source('wip', { draft: true }) },
			{},
			{ includeDrafts: false }
		);
		expect([...metas.keys()]).toEqual(['live']);
		expect(bodies.has('wip')).toBe(false);
	});

	it('keeps drafts when includeDrafts is set', async () => {
		const { metas } = await loadPosts(
			{ [key('wip')]: source('wip', { draft: true }) },
			{},
			{ includeDrafts: true }
		);
		expect([...metas.keys()]).toEqual(['wip']);
	});

	it('names the post file when a tag has no URL slug', async () => {
		await expect(
			loadPosts({ [key('odd')]: source('odd', { tags: ['!!!'] }) }, {}, { includeDrafts: false })
		).rejects.toThrow(`${key('odd')}: tag "!!!" has no ASCII letters or digits`);
	});

	it('fails when two different tags share a URL slug', async () => {
		await expect(
			loadPosts(
				{ [key('a')]: source('a', { tags: ['Go'] }), [key('b')]: source('b', { tags: ['go'] }) },
				{},
				{ includeDrafts: false }
			)
		).rejects.toThrow('both map to the URL slug "go"');
	});

	it('accepts the same tag string on many posts', async () => {
		const { metas } = await loadPosts(
			{ [key('a')]: source('a', { tags: ['C++'] }), [key('b')]: source('b', { tags: ['C++'] }) },
			{},
			{ includeDrafts: false }
		);
		expect(metas.get('a')?.tagSlugs).toEqual(['cplusplus']);
		expect(metas.get('b')?.tagSlugs).toEqual(['cplusplus']);
	});
});
