<script lang="ts">
	import { onMount } from 'svelte';
	import { openPalette } from '#lib/components/docs/docs-palette.svelte.ts';

	let { class: className = '' }: { class?: string } = $props();

	// SSR has no navigator, so the Mac hint is the default until mount.
	let isMac = $state(true);

	onMount(() => {
		const platform =
			(navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData
				?.platform ?? navigator.platform;
		isMac = /mac|iphone|ipad|ipod/i.test(platform);
	});
</script>

<button
	type="button"
	aria-label="Search the docs"
	onclick={(event) => openPalette(event.currentTarget)}
	class="-ml-3 flex min-h-11 w-[calc(100%+0.75rem)] cursor-pointer items-center gap-2.5 rounded-lg border border-line bg-surface px-3 text-left text-[15px] text-muted hover:border-line-strong focus-visible:outline-2 focus-visible:outline-accent {className}"
>
	<svg
		aria-hidden="true"
		viewBox="0 0 24 24"
		class="size-4 shrink-0"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
	>
		<circle cx="11" cy="11" r="7" />
		<path d="m20 20-3.5-3.5" />
	</svg>
	<span class="flex-1" aria-hidden="true">Search</span>
	<kbd
		aria-hidden="true"
		class="hidden rounded border border-line px-1.5 font-mono text-xs text-muted lg:inline-block"
	>
		{isMac ? '⌘K' : 'Ctrl K'}
	</kbd>
</button>
