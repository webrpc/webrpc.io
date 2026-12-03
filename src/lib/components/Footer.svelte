<script lang="ts">
	import { resolve } from '$app/paths';
	import mark from '#lib/assets/webrpc-mark.svg';
	import { BLOG_ENABLED, WEBRPC_VERSION } from '#lib/site.ts';
	import ThemeSwitch from './ThemeSwitch.svelte';
	const year = new Date().getFullYear();
</script>

<footer class="on-dark bg-ink-deep text-base text-on-dark-muted">
	<div
		class="mx-auto flex max-w-[1120px] flex-wrap items-center gap-x-7 gap-y-4 px-6 py-8 text-[15px]"
	>
		<div class="flex items-center gap-2.5">
			<img src={mark} alt="" width="22" height="22" class="shrink-0" />
			<span>webrpc v{WEBRPC_VERSION} · MIT</span>
		</div>
		<nav aria-label="Footer" class="flex flex-wrap gap-x-6 gap-y-1 sm:ml-auto">
			<a href={resolve('/docs')} class="inline-flex min-h-11 items-center px-2 hover:text-accent">
				Docs
			</a>
			{#if BLOG_ENABLED}
				<a href={resolve('/blog')} class="inline-flex min-h-11 items-center px-2 hover:text-accent">
					Blog
				</a>
			{/if}
			<a
				href="https://github.com/webrpc/webrpc"
				class="inline-flex min-h-11 items-center px-2 hover:text-accent"
			>
				GitHub
			</a>
			<a
				href="https://github.com/webrpc/webrpc/releases"
				class="inline-flex min-h-11 items-center px-2 hover:text-accent"
			>
				Releases
			</a>
			<a
				href="https://github.com/webrpc/webrpc/discussions"
				class="inline-flex min-h-11 items-center px-2 hover:text-accent"
			>
				Discussions
			</a>
			{#if BLOG_ENABLED}
				<a
					href={resolve('/blog/rss.xml')}
					rel="alternate"
					class="inline-flex min-h-11 items-center px-2 hover:text-accent"
				>
					RSS
				</a>
			{/if}
		</nav>
		<ThemeSwitch />
		<span class="basis-full sm:basis-auto">© {year} webrpc</span>
	</div>
</footer>
