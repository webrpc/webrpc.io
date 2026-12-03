<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import type MiniSearch from 'minisearch';
	import {
		createSearchIndex,
		matchingHeading,
		SEARCH_OPTIONS,
		type SearchHeading,
		type SearchRecord
	} from '#lib/docs/search-index.ts';

	type Hit = {
		id: string;
		route: string;
		hash: string;
		title: string;
		group: string;
		snippet: string;
	};
	type Status = 'idle' | 'loading' | 'ready' | 'error';

	const MAX_RESULTS = 8;
	const SNIPPET_LENGTH = 140;
	const uid = $props.id();
	const listId = `${uid}-results`;
	const statusId = `${uid}-status`;
	const optionId = (i: number) => `${uid}-option-${i}`;

	let { class: className = '' }: { class?: string } = $props();

	let query = $state('');
	let inputEl = $state<HTMLInputElement | null>(null);
	let open = $state(false);
	let active = $state(-1);
	let status = $state<Status>('idle');
	// Raw: MiniSearch holds internal maps that must not be wrapped in a state proxy.
	let index = $state.raw<MiniSearch<SearchRecord> | null>(null);
	let loading: Promise<void> | null = null;

	const trimmed = $derived(query.trim());

	const results = $derived.by((): Hit[] => {
		if (!index || trimmed === '') return [];
		return index
			.search(trimmed, SEARCH_OPTIONS.searchOptions)
			.slice(0, MAX_RESULTS)
			.map((hit) => {
				const url = String(hit.id);
				const description = String(hit.description ?? '');
				const text = String(hit.text ?? '');
				const route = url.slice('/docs/'.length);
				// A heading match lands on that section; otherwise on the top of the page.
				const heading = matchingHeading((hit.headings ?? []) as SearchHeading[], hit.terms ?? []);
				return {
					id: url,
					route,
					hash: heading ? `#${heading.id}` : '',
					title: String(hit.title),
					group: String(hit.group),
					snippet: snippetOf(description || text)
				};
			});
	});

	const showList = $derived(open && trimmed !== '');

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
			// Clear the cache so the next focus retries.
			loading = null;
			status = 'error';
		}
	}

	function onfocus() {
		if (loading) return;
		loading = loadIndex();
	}

	function retry() {
		loading = loadIndex();
	}

	function oninput() {
		open = true;
		active = -1;
	}

	// Closes once focus leaves the widget, so a tap on a result or the retry button is not lost.
	function onfocusout(event: FocusEvent) {
		const next = event.relatedTarget;
		if (
			next instanceof Node &&
			event.currentTarget instanceof Node &&
			event.currentTarget.contains(next)
		)
			return;
		open = false;
		active = -1;
	}

	function choose(i: number) {
		const hit = results[i];
		if (!hit) return;
		open = false;
		active = -1;
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- resolve() gives the page; the heading fragment is appended
		void goto(`${resolve('/docs/[...path]', { path: hit.route })}${hit.hash}`);
	}

	// Only the instance that is on screen takes the shortcut; the phone and desktop navs both render one.
	function onwindowkeydown(event: KeyboardEvent) {
		if (event.defaultPrevented || !inputEl || inputEl.offsetParent === null) return;
		const target = event.target;
		if (
			target instanceof HTMLElement &&
			(target.isContentEditable ||
				target.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]'))
		)
			return;
		const isSlash = event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey;
		const isCmdK =
			(event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 'k';
		if (!isSlash && !isCmdK) return;
		event.preventDefault();
		inputEl.focus();
		inputEl.select();
	}

	function onkeydown(event: KeyboardEvent) {
		if (event.key === 'ArrowDown') {
			event.preventDefault();
			open = true;
			if (results.length > 0) active = (active + 1) % results.length;
		} else if (event.key === 'ArrowUp') {
			event.preventDefault();
			open = true;
			if (results.length > 0) active = active <= 0 ? results.length - 1 : active - 1;
		} else if (event.key === 'Enter') {
			if (!showList || results.length === 0) return;
			event.preventDefault();
			choose(active >= 0 ? active : 0);
		} else if (event.key === 'Escape') {
			if (!open) return;
			event.preventDefault();
			open = false;
			active = -1;
		}
	}
</script>

<svelte:window onkeydown={onwindowkeydown} />

<div class="relative {className}" {onfocusout}>
	<label for="{uid}-input" class="sr-only">Search the docs</label>
	<input
		bind:this={inputEl}
		id="{uid}-input"
		type="search"
		role="combobox"
		autocomplete="off"
		spellcheck="false"
		placeholder="Search the docs"
		aria-autocomplete="list"
		aria-expanded={showList}
		aria-controls={showList && status === 'ready' && results.length > 0 ? listId : undefined}
		aria-describedby={showList ? statusId : undefined}
		aria-activedescendant={showList && active >= 0 ? optionId(active) : undefined}
		bind:value={query}
		{onfocus}
		{oninput}
		{onkeydown}
		class="min-h-11 w-full rounded-[10px] border border-panel-line bg-panel px-3.5 text-[15px] text-mist placeholder:text-on-dark-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent {query
			? ''
			: 'lg:pr-9'}"
	/>
	{#if !query}
		<kbd
			aria-hidden="true"
			class="pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 rounded border border-ghost-line px-1.5 font-mono text-xs text-on-dark-muted lg:block"
		>
			/
		</kbd>
	{/if}

	{#if showList}
		<div
			class="absolute top-full left-0 z-50 mt-2 max-h-[70vh] w-[min(420px,calc(100vw-2rem))] overflow-y-auto rounded-[10px] border border-panel-line bg-panel p-1.5 shadow-lg"
		>
			{#if status === 'loading'}
				<p id={statusId} role="status" class="px-3 py-2 text-sm text-on-dark-muted">
					Loading search…
				</p>
			{:else if status === 'error'}
				<div class="flex flex-wrap items-center justify-between gap-3 px-3 py-2">
					<p id={statusId} role="status" class="text-sm text-on-dark-muted">Search failed.</p>
					<button
						type="button"
						onclick={retry}
						class="min-h-11 rounded-lg px-3 text-sm font-medium text-mist underline focus-visible:outline-2 focus-visible:outline-accent"
					>
						Try again
					</button>
				</div>
			{:else if results.length === 0}
				<p id={statusId} role="status" class="px-3 py-2 text-sm text-on-dark-muted">
					No results for “{trimmed}”. Try a different word.
				</p>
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
								class="block min-h-11 w-full rounded-lg px-3 py-2 text-left text-mist focus-visible:outline-2 focus-visible:outline-accent aria-selected:bg-ghost-line/60"
								onclick={() => {
									open = false;
									active = -1;
								}}
							>
								<span class="flex items-baseline justify-between gap-3">
									<span class="font-medium" class:underline={i === active}>{hit.title}</span>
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
	{/if}
</div>
