<script lang="ts">
	import './layout.css';
	import Footer from '#lib/components/Footer.svelte';
	import Header from '#lib/components/Header.svelte';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
	<link rel="icon" href="/favicon.ico" sizes="32x32" />
	<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
	<link rel="manifest" href="/site.webmanifest" />
	<link rel="alternate" type="text/markdown" href="/llms.txt" title="llms.txt" />
	<meta name="theme-color" content="#17130F" />
</svelte:head>

<div class="flex min-h-dvh flex-col">
	<a
		href="#main"
		class="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-3 focus:font-bold focus:text-ink"
	>
		Skip to content
	</a>
	<Header stars={data.stars} />
	<main id="main" class="flex-1">
		{@render children()}
	</main>
	<Footer version={data.version} />
</div>
