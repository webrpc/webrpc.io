<script lang="ts">
	import { resolve } from '$app/paths';
	import type { PostMeta } from '#lib/blog/types.ts';

	let { post }: { post: PostMeta } = $props();
</script>

<article class="mb-6 flex flex-wrap gap-10 rounded-[20px] bg-ink p-8 text-mist sm:p-11">
	<div class="relative flex min-w-0 flex-[1_1_440px] flex-col gap-[18px]">
		<p class="font-mono text-sm text-on-dark-muted">
			{post.date} · {post.readingMinutes} min read
		</p>
		<h2 class="text-[clamp(30px,3.4vw,44px)] leading-[1.08] font-bold tracking-[-0.025em]">
			<a
				href={resolve('/blog/[slug]', { slug: post.slug })}
				class="text-mist after:absolute after:inset-0 hover:text-accent"
			>
				{post.title}
			</a>
		</h2>
		<p class="max-w-[520px] text-on-dark-muted">{post.summary}</p>
		<span class="font-bold text-accent">Read the post →</span>
	</div>
	{#if post.excerpt}
		<div
			class="min-w-0 flex-[1_1_380px] overflow-x-auto rounded-[14px] border border-code-border bg-ink-deep px-6 py-[22px] font-mono text-sm leading-[1.75] text-code-fg"
		>
			<pre class="m-0"><code>{post.excerpt.code}</code></pre>
		</div>
	{/if}
</article>
