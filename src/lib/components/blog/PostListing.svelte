<script lang="ts">
	import { resolve } from '$app/paths';
	import type { PostMeta } from '#lib/blog/types.ts';
	import FeaturedPost from '#lib/components/blog/FeaturedPost.svelte';
	import PostRow from '#lib/components/blog/PostRow.svelte';

	let { posts }: { posts: PostMeta[] } = $props();
</script>

{#if posts.length === 0}
	<div class="rounded-2xl border border-dashed border-line-strong p-10 text-center">
		<p class="text-2xl font-bold">No posts yet.</p>
		<p class="mt-2 text-body">
			Follow new articles in the <a
				href={resolve('/blog/rss.xml')}
				class="text-accent-strong underline"
			>
				RSS feed
			</a>.
		</p>
	</div>
{:else}
	<FeaturedPost post={posts[0]} />
	{#if posts.length > 1}
		<ul class="m-0 list-none p-0">
			{#each posts.slice(1) as post (post.slug)}
				<PostRow {post} />
			{/each}
		</ul>
	{/if}
{/if}
