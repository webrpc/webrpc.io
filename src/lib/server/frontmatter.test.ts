import { describe, expect, it } from 'vitest';
import { parseFrontmatter } from './frontmatter.ts';

const valid = `title: T
date: 2026-11-20
author: A
tags: [Go]
summary: S`;

describe('parseFrontmatter', () => {
	it('accepts valid fields', () => {
		expect(parseFrontmatter(valid, 'post.md')).toMatchObject({ title: 'T', tags: ['Go'] });
	});

	it('names the file and field on a bad date', () => {
		expect(() => parseFrontmatter(valid.replace('2026-11-20', 'yesterday'), 'post.md')).toThrow(
			'post.md: frontmatter field "date" must be a valid date'
		);
	});

	it('names the file on invalid YAML', () => {
		expect(() => parseFrontmatter('title: [', 'post.md')).toThrow(/post\.md: invalid YAML/);
	});
});
