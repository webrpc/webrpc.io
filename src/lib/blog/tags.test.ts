import { describe, expect, it } from 'vitest';
import { tagSlug } from './tags.ts';

describe('tagSlug', () => {
	it('lowercases and joins words with dashes', () => {
		expect(tagSlug('Web Assembly')).toBe('web-assembly');
	});

	it('transliterates diacritics instead of dropping them', () => {
		expect(tagSlug('Řízení')).toBe('rizeni');
		expect(tagSlug('Café')).toBe('cafe');
	});

	it('keeps C++ and C# apart', () => {
		expect(tagSlug('C++')).toBe('cplusplus');
		expect(tagSlug('C#')).toBe('csharp');
		expect(tagSlug('C')).toBe('c');
	});

	it('throws when nothing is left for a URL', () => {
		expect(() => tagSlug('!!!')).toThrow(/has no ASCII letters or digits/);
		expect(() => tagSlug('日本')).toThrow(/"日本"/);
	});
});
