export interface DocFrontmatter {
	title: string;
	description?: string;
}

export interface DocNavItem {
	title: string;
	/** URL path below /docs, e.g. `schema/errors`. */
	route: string;
}

export interface DocGroup {
	title: string;
	slug: string;
	pages: DocNavItem[];
}

export interface DocPage extends DocNavItem {
	group: DocGroup;
	description?: string;
	/** Repo path of the Markdown source, shown in the page footer. */
	source: string;
	html: string;
	toc: { id: string; text: string }[];
}
