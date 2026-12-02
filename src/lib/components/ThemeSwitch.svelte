<script lang="ts">
	import { onMount } from 'svelte';

	type Theme = 'auto' | 'light' | 'dark';

	const options: { value: Theme; label: string }[] = [
		{ value: 'auto', label: 'Auto' },
		{ value: 'light', label: 'Light' },
		{ value: 'dark', label: 'Dark' }
	];

	let theme = $state<Theme>('auto');

	onMount(() => {
		const pinned = document.documentElement.dataset.theme;
		if (pinned === 'light' || pinned === 'dark') theme = pinned;
	});

	function select(value: Theme) {
		theme = value;
		const root = document.documentElement;
		if (value === 'auto') delete root.dataset.theme;
		else root.dataset.theme = value;
		try {
			if (value === 'auto') localStorage.removeItem('theme');
			else localStorage.setItem('theme', value);
		} catch {
			// Storage blocked: the choice still applies until the page reloads.
		}
	}
</script>

<div role="group" aria-label="Color theme" class="flex rounded-full border border-ghost-line p-1">
	{#each options as option (option.value)}
		<button
			type="button"
			aria-pressed={theme === option.value}
			title={`${option.label} theme`}
			onclick={() => select(option.value)}
			class="flex min-h-11 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm hover:text-accent aria-pressed:bg-accent aria-pressed:text-ink"
		>
			<svg
				width="16"
				height="16"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
				aria-hidden="true"
			>
				{#if option.value === 'auto'}
					<circle cx="12" cy="12" r="9" />
					<path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" />
				{:else if option.value === 'light'}
					<circle cx="12" cy="12" r="4" />
					<path
						d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
					/>
				{:else}
					<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
				{/if}
			</svg>
			{option.label}
		</button>
	{/each}
</div>
