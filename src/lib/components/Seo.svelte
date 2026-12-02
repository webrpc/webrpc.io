<script lang="ts">
	import { page } from '$app/state';
	import { SITE_URL } from '#lib/site.ts';

	let {
		title,
		description,
		type = 'website'
	}: { title: string; description?: string; type?: 'website' | 'article' } = $props();

	// Built from the route path, so every indexable page gets its own canonical URL.
	const url = $derived(`${SITE_URL}${page.url.pathname}`);
</script>

<svelte:head>
	<title>{title}</title>
	{#if description}<meta name="description" content={description} />{/if}
	<link rel="canonical" href={url} />
	<meta property="og:title" content={title} />
	{#if description}<meta property="og:description" content={description} />{/if}
	<meta property="og:type" content={type} />
	<meta property="og:url" content={url} />
</svelte:head>
