<script lang="ts">
	import { page } from '$app/state';
	import { SITE_TITLE, SITE_URL } from '#lib/site.ts';

	let {
		title,
		description,
		type = 'website'
	}: { title: string; description?: string; type?: 'website' | 'article' } = $props();

	// Built from the route path, so every indexable page gets its own canonical URL.
	const url = $derived(`${SITE_URL}${page.url.pathname}`);
	const ogImage = `${SITE_URL}/og.png`;
</script>

<svelte:head>
	<title>{title}</title>
	{#if description}<meta name="description" content={description} />{/if}
	<link rel="canonical" href={url} />
	<meta property="og:title" content={title} />
	{#if description}<meta property="og:description" content={description} />{/if}
	<meta property="og:type" content={type} />
	<meta property="og:url" content={url} />
	<meta property="og:image" content={ogImage} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content={`${SITE_TITLE}: Write the schema. Generate the rest.`} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:image" content={ogImage} />
</svelte:head>
