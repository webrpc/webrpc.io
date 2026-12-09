<script lang="ts">
	let scrollY = $state(0);
	// Appear once the hero is out of view, so it never competes with the first screen.
	const visible = $derived(scrollY > 640);

	function toTop() {
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
		history.replaceState(history.state, '', location.pathname + location.search);
	}
</script>

<svelte:window bind:scrollY />

<button
	type="button"
	onclick={toTop}
	tabindex={visible ? 0 : -1}
	aria-hidden={!visible}
	class="fixed top-4 right-4 z-40 inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong bg-surface px-4 text-[15px] font-medium text-fg shadow-lg transition-opacity hover:border-accent-strong hover:text-accent-strong motion-reduce:transition-none max-sm:hidden sm:top-6 sm:right-6 {visible
		? 'opacity-100'
		: 'pointer-events-none opacity-0'}"
>
	<svg
		aria-hidden="true"
		viewBox="0 0 24 24"
		width="16"
		height="16"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
		stroke-linejoin="round"
	>
		<path d="M12 19V5M5 12l7-7 7 7"></path>
	</svg>
	Back to top
</button>
