<script lang="ts">
	import { resolve } from '$app/paths';
	import { BLOG_ENABLED } from '#lib/site.ts';
	import ThemeSwitch from './ThemeSwitch.svelte';
	const year = new Date().getFullYear();
</script>

<footer class="on-dark bg-ink-deep text-base text-on-dark-muted dark:border-t dark:border-line">
	<div
		class="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-x-8 gap-y-4 px-6 py-9"
	>
		<span class="text-[22px] font-bold tracking-[-0.02em] text-mist">webrpc</span>
		<nav aria-label="Footer" class="flex flex-wrap gap-x-2 gap-y-1">
			{#if BLOG_ENABLED}
				<a href={resolve('/blog')} class="px-2.5 py-3 hover:text-cyan">Blog</a>
			{/if}
			<a href="https://github.com/webrpc/webrpc" class="px-2.5 py-3 hover:text-cyan">GitHub</a>
			{#if BLOG_ENABLED}
				<a href={resolve('/blog/rss.xml')} rel="alternate" class="px-2.5 py-3 hover:text-cyan">
					RSS
				</a>
			{/if}
		</nav>
		<ThemeSwitch />
		<span>© {year} webrpc</span>
	</div>
</footer>
