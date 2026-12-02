<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import { SITE_URL } from '#lib/site.ts';
	import BlogHero from '#lib/components/blog/BlogHero.svelte';
	import PostListing from '#lib/components/blog/PostListing.svelte';
	import TopicNav from '#lib/components/blog/TopicNav.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const lead = 'Notes from production: Go, cloud architecture and AI-driven development.';
</script>

<svelte:head>
	<link
		rel="alternate"
		type="application/rss+xml"
		title="webrpc blog"
		href={`${SITE_URL}/blog/rss.xml`}
	/>
</svelte:head>

<Seo title="Engineering blog — webrpc" description={lead} />

<div class="mx-auto max-w-[1200px] px-6 pt-20 pb-26">
	<BlogHero title="Engineering blog" {lead} />
	<TopicNav tags={data.tags} />
	<PostListing posts={data.posts} />
</div>
