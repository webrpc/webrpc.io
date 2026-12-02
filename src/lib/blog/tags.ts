export function tagSlug(tag: string): string {
	const slug = tag
		.normalize('NFKD')
		.replace(/\p{M}/gu, '')
		.toLowerCase()
		.replace(/\+/g, 'plus')
		.replace(/#/g, 'sharp')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
	if (!slug) throw new Error(`tag "${tag}" has no ASCII letters or digits to build a URL slug`);
	return slug;
}
