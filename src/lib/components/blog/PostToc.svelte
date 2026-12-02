<script lang="ts">
	import type { TocItem } from '#lib/blog/types.ts';

	let { items }: { items: TocItem[] } = $props();
	let active = $state<string | undefined>(undefined);

	$effect(() => {
		const headings = items
			.map((item) => document.getElementById(item.id))
			.filter((el): el is HTMLElement => el !== null);
		if (headings.length === 0) return;

		// The last heading whose top has passed 30% of the viewport is the current section.
		const update = () => {
			frame = 0;
			const line = window.innerHeight * 0.3;
			const passed = headings.filter((h) => h.getBoundingClientRect().top <= line);
			active = (passed.at(-1) ?? headings[0]).id;
		};
		let frame = 0;
		const onScroll = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};

		update();
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll);
		window.addEventListener('hashchange', update);
		return () => {
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onScroll);
			window.removeEventListener('hashchange', update);
			if (frame) cancelAnimationFrame(frame);
		};
	});
</script>

<nav aria-label="On this page" class="flex flex-col border-l border-line">
	{#each items as item (item.id)}
		<a
			href="#{item.id}"
			aria-current={active === item.id ? 'true' : undefined}
			class="px-4 py-2.5 text-muted no-underline hover:text-fg aria-[current=true]:font-bold aria-[current=true]:text-fg aria-[current=true]:shadow-[inset_2px_0_0_var(--color-accent-strong)]"
		>
			{item.text}
		</a>
	{/each}
</nav>
