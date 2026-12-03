<script lang="ts">
	// Static shiki HTML from the build; never pass user input here.
	let { html, class: className = '' }: { html: string; class?: string } = $props();
</script>

<!-- eslint-disable-next-line svelte/no-at-html-tags -->
<div class="code-block {className}">{@html html}</div>
