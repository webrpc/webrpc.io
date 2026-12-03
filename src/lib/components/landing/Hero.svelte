<script lang="ts">
	let { samples }: { samples: Record<string, string> } = $props();
	import CodeBlock from './CodeBlock.svelte';
	import { docsHref } from './data';
	import TabList from './TabList.svelte';

	const tabs = [
		{ id: 'ridl', label: 'api.ridl' },
		{ id: 'go', label: 'Go server' },
		{ id: 'ts', label: 'TypeScript client' },
		{ id: 'curl', label: 'curl' }
	];
	const tabSamples = $derived<Record<string, string>>({
		ridl: samples['hero.ridl'],
		go: samples['hero.go'],
		ts: samples['hero.ts'],
		curl: samples['hero.curl']
	});
	let selected = $state('ridl');

	const installTabs = [
		{ id: 'brew', label: 'Homebrew' },
		{ id: 'curl', label: 'curl' },
		{ id: 'nix', label: 'Nix' }
	];
	const installCommands: Record<string, string> = {
		brew: 'brew install webrpc/tap/webrpc-gen',
		curl: 'curl -fsSL https://webrpc.io/install.sh | sh',
		nix: 'nix profile install github:webrpc/webrpc'
	};
	let install = $state('brew');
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
		</div>
		<div
			class="box-border max-w-[520px] overflow-hidden rounded-xl border border-panel-line bg-panel"
		>
			<TabList id="install" label="Install webrpc-gen" tabs={installTabs} bind:selected={install} />
			<div
				role="tabpanel"
				id="install-panel"
				aria-labelledby="install-tab-{install}"
				tabindex="0"
				class="overflow-x-auto px-4.5 py-3.5"
			>
				<pre class="m-0 font-mono text-[13.5px] leading-[1.7] whitespace-pre text-code-fg"><span
						class="text-code-muted">$</span
					> {installCommands[install]}</pre>
			</div>
		</div>
		<p class="m-0 text-[15px] text-muted">
			One Go binary. Also via <code class="inline-code">go install</code>, Docker or a release
			download. Go projects pin it with <code class="inline-code">go get -tool</code>.
		</p>
	</div>

	<div
		class="min-w-0 flex-[1_1_480px] overflow-hidden rounded-2xl border border-panel-line bg-panel"
	>
		<TabList id="hero" label="Example files" {tabs} bind:selected />
		<div
			role="tabpanel"
			id="hero-panel"
			aria-labelledby="hero-tab-{selected}"
			tabindex="0"
			class="min-h-0 overflow-x-auto p-5.5 sm:min-h-[420px]"
		>
			<CodeBlock html={tabSamples[selected]} />
		</div>
	</div>
</section>
