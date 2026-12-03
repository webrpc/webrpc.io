<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { tick } from 'svelte';
	import type MiniSearch from 'minisearch';
	import BraceText from '#lib/components/BraceText.svelte';
	import {
		closePalette,
		openPalette,
		palette,
		takeReturnFocus
	} from '#lib/components/docs/docs-palette.svelte.ts';
	import { createSearchIndex, searchSections, type SearchRecord } from '#lib/docs/search-index.ts';

	type Hit = {
		id: string;
		route: string;
		hash: string;
		title: string;
		heading: string;
		group: string;
		snippet: string;
	};
	type Status = 'idle' | 'loading' | 'ready' | 'error';

	const MAX_RESULTS = 8;
	const SNIPPET_LENGTH = 140;
	const uid = $props.id();
	const inputId = `${uid}-input`;
	const listId = `${uid}-results`;
	const optionId = (i: number) => `${uid}-option-${i}`;

	let query = $state('');
	let active = $state(-1);
	let status = $state<Status>('idle');
	// Raw: MiniSearch holds internal maps that must not be wrapped in a state proxy.
	let index = $state.raw<MiniSearch<SearchRecord> | null>(null);
	let loading: Promise<void> | null = null;
	let dialogEl = $state<HTMLDialogElement | null>(null);
	// Set on pointerdown so a text drag that ends on the backdrop does not close the palette.
	let pressedBackdrop = false;

	const trimmed = $derived(query.trim());

	const results = $derived.by((): Hit[] => {
		if (!index || trimmed === '') return [];
		return searchSections(index, trimmed, MAX_RESULTS).map((hit) => ({
			id: hit.id,
			route: hit.url.slice('/docs/'.length),
			hash: hit.hash ? `#${hit.hash}` : '',
			title: hit.pageTitle,
			heading: hit.heading,
			group: hit.group,
			snippet: snippetOf(hit.heading ? hit.text : hit.description || hit.text)
		}));
	});

	const showResults = $derived(status === 'ready' && results.length > 0);

	function snippetOf(text: string): string {
		return text.length > SNIPPET_LENGTH ? `${text.slice(0, SNIPPET_LENGTH).trimEnd()}…` : text;
	}

	async function loadIndex() {
		status = 'loading';
		try {
			const res = await fetch('/search.json');
			if (!res.ok) throw new Error(`search.json ${res.status}`);
			const records: SearchRecord[] = await res.json();
			index = createSearchIndex(records);
			status = 'ready';
		} catch {
			// Clear the cache so the next open retries.
			loading = null;
			status = 'error';
		}
	}

	function retry() {
		loading = loadIndex();
	}

	// Drives the native dialog from the shared state; Esc and the close event feed back into it.
	$effect(() => {
		const dialog = dialogEl;
		if (!dialog) return;
		if (palette.open && !dialog.open) {
			dialog.showModal();
			if (!loading && !index) loading = loadIndex();
		} else if (!palette.open && dialog.open) {
			dialog.close();
		}
	});

	function onclose() {
		palette.open = false;
		query = '';
		active = -1;
		takeReturnFocus()?.focus();
	}

	function choose(i: number) {
		const hit = results[i];
		if (!hit) return;
		takeReturnFocus();
		closePalette();
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- resolve() gives the page; the heading fragment is appended
		void goto(`${resolve('/docs/[...path]', { path: hit.route })}${hit.hash}`);
	}

	async function moveActive(step: 1 | -1) {
		if (results.length === 0) return;
		if (step === 1) active = (active + 1) % results.length;
		else active = active <= 0 ? results.length - 1 : active - 1;
		await tick();
		document.getElementById(optionId(active))?.scrollIntoView({ block: 'nearest' });
	}

	function onkeydown(event: KeyboardEvent) {
		if (event.isComposing) return;
		if (event.key === 'ArrowDown') {
			event.preventDefault();
			void moveActive(1);
		} else if (event.key === 'ArrowUp') {
			event.preventDefault();
			void moveActive(-1);
		} else if (event.key === 'Enter') {
			if (results.length === 0) return;
			event.preventDefault();
			choose(active >= 0 ? active : 0);
		}
	}

	function isTyping(target: EventTarget | null): boolean {
		return (
			target instanceof HTMLElement &&
			(target.isContentEditable ||
				target.closest(
					'input, textarea, select, [contenteditable=""], [contenteditable="true"]'
				) !== null)
		);
	}

	// One listener for the whole docs site: Cmd/Ctrl+K works from any field, "/" only outside fields.
	function onwindowkeydown(event: KeyboardEvent) {
		if (event.defaultPrevented || event.altKey) return;
		if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
			event.preventDefault();
			if (palette.open) closePalette();
			else openPalette();
			return;
		}
		if (event.key !== '/' || event.metaKey || event.ctrlKey || palette.open) return;
		if (isTyping(event.target)) return;
		event.preventDefault();
		openPalette();
	}
</script>

<svelte:window onkeydown={onwindowkeydown} />

<dialog
	bind:this={dialogEl}
	aria-label="Search the docs"
	{onclose}
	onpointerdown={(event) => (pressedBackdrop = event.target === dialogEl)}
	onclick={(event) => {
		if (pressedBackdrop && event.target === dialogEl) closePalette();
	}}
	class="on-dark m-0 mx-auto mt-[12vh] w-[min(600px,100vw-2rem)] max-w-none overflow-hidden rounded-2xl border border-panel-line bg-panel p-0 text-mist shadow-2xl backdrop:bg-black/60"
>
	<div class="flex items-center gap-3 border-b border-panel-line px-4">
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			class="size-5 shrink-0 text-on-dark-muted"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
		>
			<circle cx="11" cy="11" r="7" />
			<path d="m20 20-3.5-3.5" />
		</svg>
		<!-- No focus ring: it would box the input, and the open palette plus caret already show focus. -->
		<input
			id={inputId}
			type="text"
			role="combobox"
			autocomplete="off"
			spellcheck="false"
			placeholder="Search the docs"
			aria-label="Search the docs"
			aria-autocomplete="list"
			aria-expanded={showResults}
			aria-controls={showResults ? listId : undefined}
			aria-activedescendant={showResults && active >= 0 ? optionId(active) : undefined}
			bind:value={query}
			oninput={() => (active = -1)}
			{onkeydown}
			class="h-14 min-w-0 flex-1 bg-transparent text-[17px] text-mist placeholder:text-on-dark-muted focus-visible:outline-none"
		/>
	</div>

	<div class="max-h-[60vh] overflow-y-auto p-1.5">
		{#if trimmed === ''}
			<p class="px-3 py-8 text-center text-[15px] text-on-dark-muted">Type to search the docs</p>
		{:else if status === 'idle' || status === 'loading'}
			<p role="status" class="px-3 py-6 text-center text-sm text-on-dark-muted">Loading search…</p>
		{:else if status === 'error'}
			<div class="flex flex-col items-center gap-3 px-3 py-6 text-center">
				<p role="status" class="text-sm text-on-dark-muted">Search failed.</p>
				<button
					type="button"
					onclick={retry}
					class="min-h-11 rounded-lg px-3 text-sm font-medium text-mist underline focus-visible:outline-2 focus-visible:outline-accent"
				>
					Try again
				</button>
			</div>
		{:else if results.length === 0}
			<div class="flex flex-col items-center gap-3 px-3 py-8 text-center">
				<!-- The value uses text-body, which is dark in light mode; the panel is always dark. -->
				<BraceText class="text-[40px] text-mist [&_span]:text-mist">0</BraceText>
				<p role="status" class="text-[15px] text-on-dark-muted">No results for “{trimmed}”.</p>
			</div>
		{:else}
			<ul id={listId} role="listbox" aria-label="Search results" class="flex flex-col">
				{#each results as hit, i (hit.id)}
					<li role="presentation">
						<!-- eslint-disable svelte/no-navigation-without-resolve -->
						<a
							href={`${resolve('/docs/[...path]', { path: hit.route })}${hit.hash}`}
							id={optionId(i)}
							role="option"
							tabindex="-1"
							aria-selected={i === active}
							class="block min-h-11 w-full rounded-lg px-3 py-2 text-left text-mist no-underline focus-visible:outline-2 focus-visible:outline-accent aria-selected:bg-ghost-line/60"
							onclick={() => {
								takeReturnFocus();
								closePalette();
							}}
						>
							<span class="flex items-baseline justify-between gap-3">
								<!-- Section hits: muted page title, chevron, then the section as the main label. -->
								<span class="flex min-w-0 flex-wrap items-center gap-x-2">
									{#if hit.heading}
										<span class="text-on-dark-muted">{hit.title}</span>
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
											class="shrink-0 text-accent"
										>
											<path d="m9 6 6 6-6 6" />
										</svg>
										<span class="sr-only">, </span>
										<span class="font-medium text-mist">{hit.heading}</span>
									{:else}
										<span class="font-medium text-mist">{hit.title}</span>
									{/if}
								</span>
								<span class="shrink-0 text-xs text-on-dark-muted">{hit.group}</span>
							</span>
							{#if hit.snippet}
								<span class="mt-0.5 block text-sm text-on-dark-muted">{hit.snippet}</span>
							{/if}
						</a>
						<!-- eslint-enable svelte/no-navigation-without-resolve -->
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</dialog>
