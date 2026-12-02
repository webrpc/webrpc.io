<script lang="ts">
	import { resolve } from '$app/paths';

	let { title, lead }: { title: string; lead?: string } = $props();
</script>

<div class="mb-10 flex flex-wrap items-end justify-between gap-6">
	<div class="min-w-0 flex-[1_1_520px]">
		<h1 class="mb-4 text-[clamp(42px,5vw,68px)] leading-[1.02] font-bold tracking-[-0.03em]">
			{title}
		</h1>
		{#if lead}
			<p class="max-w-[600px] text-[21px] text-body">{lead}</p>
		{/if}
	</div>
	<a href={resolve('/blog/rss.xml')} class="py-3 font-mono text-sm text-accent-strong">
		/blog/rss.xml
	</a>
</div>
