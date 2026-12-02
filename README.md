# webrpc.io

Website for [webrpc](https://github.com/webrpc/webrpc), a schema-driven RPC code generator. Built with SvelteKit 3, Svelte 5, Tailwind 4, and deployed to Cloudflare Pages.

## Develop

Install dependencies, then start the dev server:

```sh
pnpm install
pnpm dev
```

The site runs at `http://localhost:7735`.

## Build

```sh
pnpm build
pnpm preview
```

`build` writes the Cloudflare output to `.svelte-kit/cloudflare`. `preview` serves it on port 4175.

Checks:

```sh
pnpm check   # svelte-check
pnpm lint    # prettier --check and eslint
pnpm format  # prettier --write
pnpm test    # vitest
```

## Blog (disabled)

The Markdown blog code is in the repo but switched off. Set `BLOG_ENABLED` in `src/lib/site.ts` to `true` to restore the blog routes, nav link, feed, and sitemap entries.

Posts live in `src/content/blog/<slug>/index.md`. The sample post was removed, so the blog has no posts until one is added.

## Deploy

The site deploys through the Cloudflare Pages Git integration. Each push to the production branch builds the site.

- Build command: `pnpm build`. Output directory: `.svelte-kit/cloudflare`. The `pages_build_output_dir` in `wrangler.jsonc` sets this.
- `wrangler.jsonc` holds the Pages project settings and compatibility date.
- `_headers` sets response headers. It keeps the `*.pages.dev` hostname out of search results.
- `_redirects` holds 301 redirects for retired URLs. It is empty for now.
