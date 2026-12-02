<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import BlogHero from '#lib/components/blog/BlogHero.svelte';
	import PostListing from '#lib/components/blog/PostListing.svelte';
	import TopicNav from '#lib/components/blog/TopicNav.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const title = $derived(`Posts tagged ${data.tag}`);
</script>

<Seo title={`${title} — webrpc`} />

<div class="mx-auto max-w-[1200px] px-6 pt-20 pb-26">
	<BlogHero {title} />
	<TopicNav tags={data.tags} activeSlug={data.tagSlug} />
	<PostListing posts={data.posts} />
</div>
