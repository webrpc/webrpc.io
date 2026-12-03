<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import { resolve } from '$app/paths';
	import PostToc from '#lib/components/blog/PostToc.svelte';
	import { copyCodeButtons } from '#lib/components/blog/copy-code.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let copyStatus = $state('');
</script>

<Seo title={`${data.page.title} — webrpc docs`} description={data.page.description} />

<div class="grid grid-cols-1 gap-x-12 gap-y-10 xl:grid-cols-[minmax(0,1fr)_180px]">
	<article
		id="article"
		class="max-w-[760px] min-w-0"
		{@attach copyCodeButtons((message) => (copyStatus = message))}
	>
		{#if data.page.toc.length > 0}
			<details class="mb-6 rounded-xl border border-line bg-surface px-4 py-3 xl:hidden">
				<summary class="flex min-h-11 cursor-pointer items-center font-semibold">
					On this page
				</summary>
				<div class="pt-2">
					<PostToc items={data.page.toc} />
				</div>
			</details>
		{/if}
		<p class="mb-2 text-sm text-muted">{data.page.groupTitle} / {data.page.title}</p>
		<h1 class="mb-4 text-[clamp(36px,4vw,44px)] leading-[1.1] font-semibold tracking-[-0.01em]">
			{data.page.title}
		</h1>
		{#if data.page.description}
			<p class="mb-8 text-lg leading-relaxed text-muted">{data.page.description}</p>
		{/if}

		<!-- eslint-disable-next-line svelte/no-at-html-tags -- HTML is built at prerender from the repo's own Markdown -->
		<div class="post-prose">{@html data.page.html}</div>

		<nav
			aria-label="More docs"
			class="mt-16 flex flex-wrap justify-between gap-4 border-t border-line pt-6 text-base"
		>
			{#if data.prev}
				<a
					href={resolve('/docs/[...path]', { path: data.prev.route })}
					class="inline-flex min-h-11 items-center font-medium text-accent-strong underline underline-offset-4"
				>
					← {data.prev.title}
				</a>
			{:else}
				<span></span>
			{/if}
			{#if data.next}
				<a
					href={resolve('/docs/[...path]', { path: data.next.route })}
					class="inline-flex min-h-11 items-center font-medium text-accent-strong underline underline-offset-4"
				>
					{data.next.title} →
				</a>
			{/if}
		</nav>

		<p class="mt-8 text-sm text-muted">
			Source: <code>{data.page.source}</code> ·
			<a
				href={data.editUrl}
				rel="external"
				class="inline-flex min-h-11 items-center text-accent-strong underline underline-offset-4"
			>
				Edit this page on GitHub
			</a>
		</p>
		<p role="status" aria-live="polite" class="sr-only">{copyStatus}</p>
	</article>

	{#if data.page.toc.length > 0}
		<aside class="hidden min-w-0 xl:sticky xl:top-8 xl:block xl:self-start xl:pt-2">
			<p class="mb-2 font-semibold">On this page</p>
			<PostToc items={data.page.toc} />
			<button
				type="button"
				onclick={() => window.scrollTo({ top: 0 })}
				class="mt-4 inline-flex min-h-11 cursor-pointer items-center gap-1.5 text-[15px] text-muted hover:text-accent-strong"
			>
				↑ Back to top
			</button>
		</aside>
	{/if}
</div>
