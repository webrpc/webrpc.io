<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import { resolve } from '$app/paths';
	import PostToc from '#lib/components/blog/PostToc.svelte';
	import { copyCodeButtons } from '#lib/components/blog/copy-code.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let copyStatus = $state('');
</script>

<Seo title={`${data.post.title} — webrpc`} description={data.post.summary} type="article" />

<div
	class="mx-auto grid max-w-[1200px] grid-cols-1 gap-x-[72px] gap-y-12 px-6 pt-14 pb-24 lg:grid-cols-[minmax(0,760px)_220px] lg:justify-between"
>
	<article class="min-w-0" {@attach copyCodeButtons((message) => (copyStatus = message))}>
		<a href={resolve('/blog')} class="inline-block py-3 text-base font-medium">← All posts</a>
		<h1 class="mt-3 mb-6 text-[clamp(40px,4.6vw,62px)] leading-[1.04] font-bold tracking-[-0.03em]">
			{data.post.title}
		</h1>

		<div
			class="mb-10 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-line pb-8 text-base text-muted"
		>
			<span class="font-bold text-fg">{data.post.author}</span>
			<time class="font-mono text-sm" datetime={data.post.date}>{data.post.date}</time>
			<span>{data.post.readingMinutes} min read</span>
			{#each data.post.tags as tag, i (tag)}
				<a
					href={resolve('/blog/tag/[tag]', { tag: data.post.tagSlugs[i] })}
					class="rounded-full border border-line-strong px-3 py-1 text-sm text-fg no-underline hover:border-accent-strong hover:text-accent-strong"
				>
					{tag}
				</a>
			{/each}
		</div>

		<!-- eslint-disable-next-line svelte/no-at-html-tags -- HTML is built at prerender from the repo's own Markdown -->
		<div class="post-prose">{@html data.post.html}</div>

		<div
			class="mt-16 flex flex-wrap items-center justify-between gap-6 rounded-[20px] bg-ink px-10 py-9 text-mist"
		>
			<div class="min-w-0 flex-[1_1_320px]">
				<h2 class="mb-1.5 text-[26px] leading-[1.2] font-bold tracking-[-0.02em]">
					Running Go in production?
				</h2>
				<p class="text-[17px] text-on-dark-muted">
					We review architectures and join teams that need senior Go hands.
				</p>
			</div>
			<a
				href={resolve('/#contact')}
				class="rounded-xl bg-accent px-6 py-3.5 font-bold text-ink no-underline hover:bg-mist"
			>
				Talk to an engineer
			</a>
		</div>

		<nav aria-label="More posts" class="mt-10 flex flex-wrap justify-between gap-4 text-[17px]">
			{#if data.older}
				<a
					href={resolve('/blog/[slug]', { slug: data.older.slug })}
					class="py-3 font-medium no-underline"
				>
					← {data.older.title}
				</a>
			{:else}
				<span></span>
			{/if}
			<a href={resolve('/blog')} class="py-3 font-medium no-underline">All posts →</a>
		</nav>
	</article>

	<aside class="min-w-0 text-base lg:sticky lg:top-8 lg:self-start lg:pt-[72px]">
		{#if data.post.toc.length > 0}
			<p class="mb-2 font-bold">On this page</p>
			<PostToc items={data.post.toc} />
		{/if}
		<a href={data.editUrl} rel="external" class="mt-5 inline-block py-3 font-medium">
			Edit on GitHub
		</a>
	</aside>

	<p role="status" aria-live="polite" class="sr-only">{copyStatus}</p>
</div>
