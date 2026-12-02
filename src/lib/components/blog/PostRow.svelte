<script lang="ts">
	import { resolve } from '$app/paths';
	import type { PostMeta } from '#lib/blog/types.ts';

	let { post }: { post: PostMeta } = $props();
</script>

<li class="border-b border-line">
	<article class="grid gap-x-8 gap-y-2 py-[30px] lg:grid-cols-[120px_minmax(0,1fr)_auto]">
		<time class="font-mono text-sm text-muted lg:pt-2" datetime={post.date}>{post.date}</time>
		<div class="flex min-w-0 flex-col gap-1.5">
			<h2 class="text-[26px] leading-[1.2] font-bold tracking-[-0.015em]">
				<a
					href={resolve('/blog/[slug]', { slug: post.slug })}
					class="text-fg hover:text-accent-strong"
				>
					{post.title}
				</a>
			</h2>
			<p class="text-body">{post.summary}</p>
		</div>
		<p class="text-[15px] text-muted">
			{#each post.tags as tag, i (tag)}
				{#if i > 0}<span aria-hidden="true"> · </span>{/if}
				<a
					href={resolve('/blog/tag/[tag]', { tag: post.tagSlugs[i] })}
					class="hover:text-accent-strong"
				>
					{tag}
				</a>
			{/each}
		</p>
	</article>
</li>
