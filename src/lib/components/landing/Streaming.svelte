<script lang="ts">
	let { samples }: { samples: Record<string, string> } = $props();
	import CodeBlock from './CodeBlock.svelte';
	import CodePanel from './CodePanel.svelte';
	import TabList from './TabList.svelte';

	const tabs = [
		{ id: 'ts', label: 'TypeScript' },
		{ id: 'tsServer', label: 'TS server' },
		{ id: 'goServer', label: 'Go server' },
		{ id: 'goClient', label: 'Go client' },
		{ id: 'rustServer', label: 'Rust server' },
		{ id: 'rustClient', label: 'Rust client' },
		{ id: 'cs', label: 'C#' }
	];
	const tabSamples = $derived<Record<string, string>>({
		ts: samples['streaming.ts'],
		tsServer: samples['streaming.tsServer'],
		goServer: samples['streaming.goServer'],
		goClient: samples['streaming.goClient'],
		rustServer: samples['streaming.rustServer'],
		rustClient: samples['streaming.rustClient'],
		cs: samples['streaming.cs']
	});
	let selected = $state('ts');
</script>

<section
	id="streaming"
	class="mx-auto flex max-w-[1120px] flex-wrap items-start gap-x-14 gap-y-8 px-6 py-14"
>
	<div class="flex min-w-0 flex-[1_1_380px] flex-col gap-4">
		<h2
			class="m-0 text-[clamp(30px,4vw,40px)] leading-[1.1] font-semibold tracking-[-0.01em] text-fg"
		>
			Streaming without a new protocol
		</h2>
		<p class="m-0 text-body">
			Add <code class="inline-code">stream</code> to a method and the server pushes typed messages with
			SSE-style streaming over plain HTTP: one long-lived response, JSON messages and optional keep-alive
			pings. It passes through the load balancers and CDNs you already have.
		</p>
		<CodePanel html={samples['streaming.schema']} />
	</div>
	<div
		class="min-w-0 flex-[1_1_480px] overflow-hidden rounded-2xl border border-panel-line bg-panel"
	>
		<TabList id="stream" label="Streaming client and server examples" {tabs} bind:selected />
		<div
			role="tabpanel"
			id="stream-panel"
			aria-labelledby="stream-tab-{selected}"
			tabindex="0"
			class="min-h-0 overflow-x-auto p-5.5 sm:min-h-[290px]"
		>
			<CodeBlock html={tabSamples[selected]} />
		</div>
	</div>
</section>
