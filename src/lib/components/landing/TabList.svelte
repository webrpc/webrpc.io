<script lang="ts">
	type Tab = { id: string; label: string };

	let {
		id,
		label,
		tabs,
		selected = $bindable(),
		mono = false
	}: { id: string; label: string; tabs: Tab[]; selected: string; mono?: boolean } = $props();

	let buttons: HTMLButtonElement[] = [];

	// Arrow keys move between tabs, as the ARIA tabs pattern expects.
	function onkeydown(event: KeyboardEvent, index: number) {
		const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
		if (step === 0) return;
		event.preventDefault();
		const next = (index + step + tabs.length) % tabs.length;
		selected = tabs[next].id;
		buttons[next]?.focus();
	}
</script>

<div
	role="tablist"
	aria-label={label}
	class="flex flex-wrap overflow-x-auto border-b border-panel-line px-2"
>
	{#each tabs as tab, i (tab.id)}
		<button
			bind:this={buttons[i]}
			type="button"
			role="tab"
			id="{id}-tab-{tab.id}"
			aria-selected={selected === tab.id}
			aria-controls="{id}-panel"
			tabindex={selected === tab.id ? 0 : -1}
			onclick={() => (selected = tab.id)}
			onkeydown={(event) => onkeydown(event, i)}
			class="min-h-12 shrink-0 cursor-pointer border-b-2 bg-transparent px-3.5 text-[15px] hover:text-mist {selected ===
			tab.id
				? 'border-accent text-mist'
				: 'border-transparent text-on-dark-muted'}"
			class:font-mono={mono}
		>
			{tab.label}
		</button>
	{/each}
</div>
