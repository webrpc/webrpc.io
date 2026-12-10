export interface DocFrontmatter {
	title: string;
	description?: string;
	/** Shorter label for the sidebar and the previous and next links. */
	navTitle?: string;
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
	/** Label of the page's nav item, when it differs from the title. */
	navTitle?: string;
	group: DocGroup;
	description?: string;
	/** Repo path of the Markdown source, shown in the page footer. */
	source: string;
	html: string;
	toc: { id: string; text: string }[];
}
