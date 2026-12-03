<script lang="ts">
	import type { Snippet } from 'svelte';

	// The logo's own braces and dot (paths from webrpc-mark.svg), wrapped around a short value: {2019}.
	let {
		children,
		class: className = '',
		valueClass = 'font-mono font-medium tracking-[-0.04em] text-body',
		reveal = false
	}: { children: Snippet; class?: string; valueClass?: string; reveal?: boolean } = $props();

	// reveal: braces float outside the text and fade in on the parent .group's hover or focus, so nothing shifts.
	const brace = $derived(
		reveal
			? 'absolute top-1/2 -translate-y-1/2 text-mist opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100'
			: ''
	);
</script>

<span class="{reveal ? 'relative' : 'inline-flex items-center'} whitespace-nowrap {className}">
	<svg
		aria-hidden="true"
		viewBox="16.31 23.26 18.21 49.5"
		class="h-[1.15em] w-auto fill-current {brace} {reveal ? 'right-full mr-[0.15em]' : ''}"
	>
		<path
			d="M30.71 72.76Q25.31 72.76 22.44 70.04Q19.57 67.31 20.12 61.66L20.78 54.72Q20.96 52.98 20.32 52.28Q19.67 51.59 17.99 51.59H16.31V44.25H17.99Q19.67 44.25 20.32 43.55Q20.96 42.85 20.78 41.12L20.08 34.36Q19.52 28.84 22.42 26.05Q25.31 23.26 30.71 23.26H34.52V30.73H32.54Q30.02 30.73 29.2 31.73Q28.37 32.73 28.57 34.57L29.06 40.15Q29.3 42.67 28.83 44.41Q28.36 46.15 26.79 47.29Q25.22 48.43 22.22 49.15V46.87Q25.22 47.47 26.79 48.58Q28.36 49.69 28.83 51.43Q29.3 53.17 29.06 55.69L28.57 61.45Q28.43 63.3 29.23 64.29Q30.02 65.29 32.54 65.29H34.52V72.76Z"
		></path>
	</svg>
	<span class="{reveal ? '' : 'px-[0.12em]'} {valueClass}">
		{@render children()}
	</span>
	<svg
		aria-hidden="true"
		viewBox="42.8 23.26 34.62 49.53"
		class="h-[1.15em] w-auto {brace} {reveal ? 'left-full ml-[0.15em]' : ''}"
	>
		<path
			class="fill-current"
			d="M46.62 72.76H42.8V65.29H44.79Q47.3 65.29 48.1 64.29Q48.9 63.3 48.76 61.45L48.27 55.69Q48.04 53.17 48.51 51.43Q48.97 49.69 50.54 48.58Q52.11 47.47 55.11 46.87V49.15Q52.11 48.43 50.54 47.29Q48.97 46.15 48.51 44.41Q48.04 42.67 48.27 40.15L48.76 34.57Q48.95 32.73 48.13 31.73Q47.3 30.73 44.79 30.73H42.8V23.26H46.62Q52.02 23.26 54.92 26.05Q57.82 28.84 57.25 34.36L56.55 41.12Q56.37 42.85 57.01 43.55Q57.66 44.25 59.34 44.25H61.02V51.59H59.34Q57.66 51.59 57.01 52.28Q56.37 52.98 56.55 54.72L57.2 61.66Q57.81 67.31 54.91 70.04Q52.02 72.76 46.62 72.76Z"
		></path>
		<path
			class="fill-accent"
			d="M71.47 72.79Q68.88 72.79 67.17 71.03Q65.47 69.27 65.47 66.73Q65.47 64.13 67.17 62.38Q68.88 60.62 71.47 60.62Q74.06 60.62 75.75 62.38Q77.42 64.13 77.42 66.73Q77.42 69.27 75.75 71.03Q74.06 72.79 71.47 72.79Z"
		></path>
	</svg>
</span>
