export interface Excerpt {
	lang: string;
	code: string;
}

export interface Frontmatter {
	title: string;
	date: string;
	author: string;
	tags: string[];
	summary: string;
	draft?: boolean;
	excerpt?: Excerpt;
}

export interface TocItem {
	id: string;
	text: string;
}

export interface PostMeta extends Frontmatter {
	slug: string;
	readingMinutes: number;
	tagSlugs: string[];
}

export interface Post extends PostMeta {
	html: string;
	toc: TocItem[];
}
