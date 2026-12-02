<script lang="ts">
	// Static highlighted samples from code.ts only; never pass user input here.
	let { html, class: className = '' }: { html: string; class?: string } = $props();
</script>

<!-- eslint-disable-next-line svelte/no-at-html-tags -->
<pre class="code-block {className}">{@html html}</pre>
