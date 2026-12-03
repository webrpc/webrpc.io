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

Posts live in `blog/<slug>/index.md`. The sample post was removed, so the blog has no posts until one is added.

## Deploy

The site deploys through the Cloudflare Pages Git integration. Each push to the production branch builds the site.

- Build command: `pnpm build`. Output directory: `.svelte-kit/cloudflare`. The `pages_build_output_dir` in `wrangler.jsonc` sets this.
- `wrangler.jsonc` holds the Pages project settings and compatibility date.
- `_headers` sets response headers. It keeps the `*.pages.dev` hostname out of search results.
- `_redirects` holds 301 redirects for retired URLs. It is empty for now.

## Brand assets

Logo artwork lives in `src/lib/assets/`: `webrpc-wordmark.svg` (header), `webrpc-mark.svg` (`{}.`, icons) and `og.svg` (social card source).

- Social card: `magick -font <Outfit.ttf> src/lib/assets/og.svg static/og.png` (1200x630). rsvg-convert can't load Outfit.
- Square avatar for GitHub and social profiles: `rsvg-convert -w 560 -h 560 src/lib/assets/webrpc-mark.svg | magick -size 1024x1024 xc:'#17130F' - -gravity center -composite avatar.png`.
- Site icons live in `static/`: `favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `og.png`.
