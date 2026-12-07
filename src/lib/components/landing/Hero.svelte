<script lang="ts">
	let { samples }: { samples: Record<string, string> } = $props();
	import CodeBlock from './CodeBlock.svelte';
	import { resolve } from '$app/paths';
	import { docsHref } from './data';
	import TabList from './TabList.svelte';

	const tabs = [
		{ id: 'ridl', label: 'api.ridl' },
		{ id: 'go', label: 'Go server' },
		{ id: 'rust', label: 'Rust server' },
		{ id: 'tsServer', label: 'TS server' },
		{ id: 'ts', label: 'TS client' },
		{ id: 'curl', label: 'curl' }
	];
	const tabSamples = $derived<Record<string, string>>({
		ridl: samples['hero.ridl'],
		go: samples['hero.go'],
		rust: samples['hero.rs'],
		tsServer: samples['hero.tsServer'],
		ts: samples['hero.ts'],
		curl: samples['hero.curl']
	});
	let selected = $state('ridl');
	const moreLabel = 'And a lot more language support! see docs :)';

	const installTabs = [
		{ id: 'brew', label: 'Homebrew' },
		{ id: 'curl', label: 'curl' },
		{ id: 'nix', label: 'Nix' },
		{ id: 'go', label: 'Go' },
		{ id: 'agents', label: 'Agents' }
	];
	const installCommands: Record<string, string> = {
		brew: 'brew install webrpc/tap/webrpc-gen',
		curl: 'curl -fsSL https://webrpc.io/install.sh | sh',
		nix: 'nix profile install github:webrpc/webrpc',
		go: 'go get -tool github.com/webrpc/webrpc/cmd/webrpc-gen',
		agents: 'npx skills add webrpc/webrpc'
	};
	// The Agents tab shows two commands; the copy button still copies only the first.
	let install = $state('brew');

	// Copy state for the install command: '' (idle), 'copied' or 'failed'. Resets after 2s.
	let copyState = $state<'' | 'copied' | 'failed'>('');
	let copyTimer: ReturnType<typeof setTimeout> | undefined;
	async function copyInstall() {
		clearTimeout(copyTimer);
		try {
			if (!navigator.clipboard) throw new Error('no clipboard');
			await navigator.clipboard.writeText(installCommands[install]);
			copyState = 'copied';
		} catch {
			copyState = 'failed';
		}
		copyTimer = setTimeout(() => (copyState = ''), 2000);
	}
	$effect(() => () => clearTimeout(copyTimer));
</script>

<section
	id="top"
	class="mx-auto flex max-w-[1120px] flex-wrap items-center gap-x-14 gap-y-12 px-6 pt-16 pb-14"
>
	<div class="flex min-w-0 flex-[1_1_460px] flex-col gap-6">
		<h1
			class="m-0 text-[clamp(34px,4vw,52px)] leading-[1.05] font-semibold tracking-[-0.02em] text-fg"
		>
			Write the schema.<br />
			Generate the rest<span class="text-accent">.</span>
		</h1>
		<p class="m-0 max-w-[520px] text-[21px] text-body">
			<strong class="font-semibold text-fg">Web first. SDK first.</strong> One schema file becomes
			typed servers and clients, docs and an OpenAPI spec, all speaking plain JSON over HTTP.
			Generate the <a href="#rest" class="text-accent-strong underline">REST</a>.
		</p>
		<p class="m-0 max-w-[520px] text-[17px] text-body">
			<strong class="font-semibold text-fg">Never write an API client again.</strong> Neither will
			your agents: they edit the schema and codegen does the rest,
			<a href="#agents" class="text-accent-strong underline">at zero tokens</a>.
		</p>
		<div class="flex flex-wrap gap-3">
			<a
				href={docsHref('getting-started/quick-start')}
				class="inline-flex min-h-11 items-center rounded-[10px] bg-accent px-5.5 font-semibold text-ink hover:bg-accent-hover"
			>
				Get started
			</a>
			<button
				type="button"
				onclick={() => (install = 'agents')}
				class="inline-flex min-h-11 cursor-pointer items-center rounded-[10px] border border-line-strong bg-transparent px-5.5 font-[inherit] text-[length:inherit] text-fg hover:border-accent-strong"
			>
				Tell your agent
			</button>
		</div>
		<div
			class="box-border max-w-[520px] overflow-hidden rounded-xl border border-panel-line bg-panel"
		>
			<TabList id="install" label="Install webrpc-gen" tabs={installTabs} bind:selected={install} />
			<div
				role="tabpanel"
				id="install-panel"
				aria-labelledby="install-tab-{install}"
				class="flex items-center gap-2 py-1.5 pr-1.5 pl-4.5"
			>
				<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
				<pre
					tabindex="0"
					class="m-0 min-w-0 flex-1 overflow-x-auto py-2 font-mono text-[13.5px] leading-[1.7] whitespace-pre text-code-fg">{#if install === 'agents'}<span
							class="text-code-muted select-none"
							>$ </span>npx skills add webrpc/webrpc

<span class="text-code-muted"># or</span>
<span
							class="text-code-muted select-none"
							>$ </span>webrpc-gen -skill{:else}<span class="text-code-muted select-none"
							>$ </span>{installCommands[install]}{/if}</pre>
				<button
					type="button"
					onclick={copyInstall}
					aria-label={copyState === 'copied' ? 'Copied' : 'Copy install command'}
					title={copyState === 'failed' ? 'Copy failed' : 'Copy'}
					class="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-code-muted hover:text-accent focus-visible:outline-accent {copyState ===
					'copied'
						? 'text-accent'
						: ''}"
				>
					{#if copyState === 'copied'}
						<svg
							aria-hidden="true"
							viewBox="0 0 24 24"
							width="18"
							height="18"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<path d="M20 6 9 17l-5-5" />
						</svg>
					{:else}
						<svg
							aria-hidden="true"
							viewBox="0 0 24 24"
							width="18"
							height="18"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<rect x="9" y="9" width="13" height="13" rx="2" /><path
								d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"
							/>
						</svg>
					{/if}
				</button>
				<p role="status" aria-live="polite" class="sr-only">
					{copyState === 'copied'
						? 'Copied to clipboard'
						: copyState === 'failed'
							? 'Copy failed. Select the command and copy it by hand.'
							: ''}
				</p>
			</div>
		</div>
	</div>

	<div
		class="min-w-0 flex-[1_1_480px] overflow-hidden rounded-2xl border border-panel-line bg-panel"
	>
		<TabList id="hero" label="Example files" {tabs} bind:selected compact>
			{#snippet trailing()}
				<a
					href={docsHref('generators/go')}
					aria-label={moreLabel}
					class="group relative inline-flex min-h-12 shrink-0 items-center px-2.5 text-[18px] text-on-dark-muted hover:text-mist focus-visible:text-mist"
				>
					<span aria-hidden="true">+</span>
					<span
						aria-hidden="true"
						class="pointer-events-none absolute top-full right-0 z-10 mt-1 w-max max-w-[220px] rounded-lg border border-panel-line bg-panel px-3 py-2 text-[14px] text-mist opacity-0 transition-opacity duration-[120ms] group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none"
					>
						{moreLabel}
					</span>
				</a>
			{/snippet}
		</TabList>
		<div
			role="tabpanel"
			id="hero-panel"
			aria-labelledby="hero-tab-{selected}"
			tabindex="0"
			class="min-h-0 overflow-x-auto p-5.5 sm:min-h-[420px]"
		>
			<CodeBlock html={tabSamples[selected]} />
		</div>
		<div
			class="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-panel-line px-6 py-3 text-[15px] text-on-dark-muted"
		>
			{#if selected === 'ridl'}
				<span>That is the whole service definition.</span>
			{/if}
			<a href={resolve('/docs')} class="ml-auto text-accent hover:text-accent-hover">
				Read the docs &rarr;
			</a>
		</div>
	</div>
</section>
