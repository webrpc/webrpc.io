<script lang="ts">
	import { page } from '$app/state';
	import DocsNav from '#lib/components/docs/DocsNav.svelte';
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

	<nav aria-label="Docs" class="hidden py-14 lg:sticky lg:top-8 lg:block lg:self-start">
		<DocsNav groups={data.groups} />
	</nav>

	<div class="min-w-0 py-10 lg:py-14">
		{@render children()}
	</div>
</div>
