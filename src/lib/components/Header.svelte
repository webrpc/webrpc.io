<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { BLOG_ENABLED } from '#lib/site.ts';

	// `route` is the path the link owns; hash-only links have none and are never "current".
	const links = [
		...(BLOG_ENABLED ? [{ href: resolve('/blog'), label: 'Blog', route: '/blog' }] : [])
	];

	const isCurrent = (route: string | undefined) =>
		route !== undefined &&
		(page.url.pathname === route || page.url.pathname.startsWith(`${route}/`));
</script>

<header class="on-dark bg-ink text-mist">
	<div class="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 py-5">
		<a href={resolve('/')} class="shrink-0 text-[26px] font-bold tracking-[-0.02em] text-mist">
			webrpc
		</a>
		<nav aria-label="Main" class="flex flex-wrap items-center gap-2 text-base">
			{#each links as link (link.href)}
				<a
					href={link.href}
					aria-current={isCurrent(link.route) ? 'page' : undefined}
					class="rounded-md px-3.5 py-3 hover:text-cyan aria-[current=page]:font-bold"
				>
					{link.label}
				</a>
			{/each}
		</nav>
	</div>
</header>
