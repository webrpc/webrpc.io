<script lang="ts">
	import CodeBlock from './CodeBlock.svelte';
	let {
		html,
		caption = '',
		class: className = ''
	}: { html: string; caption?: string; class?: string } = $props();
</script>

<div
	class="code-hl box-border min-w-0 rounded-2xl border border-panel-line bg-panel p-5 {className}"
>
	{#if caption}
		<p class="m-0 mb-3 text-[14px] text-on-dark-muted">{caption}</p>
	{/if}
	<CodeBlock {html} />
</div>
