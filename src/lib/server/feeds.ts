import type { PostMeta } from '#lib/blog/types.ts';
import { BLOG_ENABLED, SITE_TITLE, SITE_URL } from '#lib/site.ts';
import { escapeXml } from './xml.ts';

const STATIC_PATHS = ['/', ...(BLOG_ENABLED ? ['/blog'] : [])];

export function buildRss(posts: PostMeta[]): string {
	const items = posts
		.map((post) => {
			const link = `${SITE_URL}/blog/${post.slug}`;
			// Noon UTC keeps the date stable in every reader's timezone.
			const pubDate = new Date(`${post.date}T12:00:00Z`).toUTCString();
			return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${escapeXml(post.summary)}</description>
    </item>`;
		})
		.join('\n');

	return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(SITE_TITLE)}</title>
    <link>${escapeXml(SITE_URL)}</link>
    <description>${escapeXml(SITE_TITLE)} blog</description>
${items ? items + '\n' : ''}  </channel>
</rss>
`;
}

export function sitemapPaths(routes: {
	posts: { slug: string }[];
	tags: { slug: string }[];
	docs?: { route: string }[];
}): string[] {
	return [
		...STATIC_PATHS,
		...routes.posts.map((p) => `/blog/${p.slug}`),
		...routes.tags.map((t) => `/blog/tag/${t.slug}`),
		...(routes.docs ?? []).map((d) => `/docs/${d.route}`)
	];
}

export function buildSitemap(
	paths: string[],
	lastmod: (path: string) => string | undefined = () => undefined
): string {
	const urls = paths.map((path) => {
		const date = lastmod(path);
		const tag = date ? `<lastmod>${escapeXml(date)}</lastmod>` : '';
		return `  <url><loc>${escapeXml(SITE_URL + path)}</loc>${tag}</url>`;
	});
	return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`;
}
