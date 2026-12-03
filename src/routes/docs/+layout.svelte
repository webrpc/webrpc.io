<script lang="ts">
	import { page } from '$app/state';
	import DocsNav from '#lib/components/docs/DocsNav.svelte';
	import DocsPalette from '#lib/components/docs/DocsPalette.svelte';
	import mark from '#lib/assets/webrpc-mark.svg';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();
</script>

<a
	href="#article"
	class="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-3 focus:font-bold focus:text-ink"
>
	Skip to article
</a>

<div
	class="mx-auto grid max-w-[1200px] grid-cols-1 gap-x-12 px-4 sm:px-6 lg:grid-cols-[220px_minmax(0,1fr)]"
>
	<details class="group border-b border-line py-4 lg:hidden">
		<summary class="flex min-h-11 cursor-pointer items-center gap-2.5 font-medium text-fg">
			<img src={mark} alt="" width="22" height="22" class="shrink-0" />
			Docs menu: {(page.data.page as { title?: string } | undefined)?.title ?? 'Docs'}
		</summary>
		<nav aria-label="Docs" class="pt-4">
			<DocsNav groups={data.groups} />
		</nav>
	</details>

	<!-- Sticky with its own scroll; -ml-4 + pl-4 keeps the pill's left offset from being clipped. -->
	<nav
		aria-label="Docs"
		class="hidden lg:sticky lg:top-8 lg:-ml-4 lg:block lg:max-h-[calc(100dvh-2rem)] lg:self-start lg:overflow-y-auto lg:pb-14 lg:pl-4"
	>
		<DocsNav groups={data.groups} />
	</nav>

	<div class="min-w-0 py-10 lg:py-14">
		{@render children()}
	</div>
</div>

<DocsPalette />
