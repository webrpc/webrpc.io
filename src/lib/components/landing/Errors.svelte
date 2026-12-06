<script lang="ts">
	let { samples }: { samples: Record<string, string> } = $props();
	import CodeBlock from './CodeBlock.svelte';
	import CodePanel from './CodePanel.svelte';
	import TabList from './TabList.svelte';

	const tabs = [
		{ id: 'go', label: 'Go server' },
		{ id: 'ts', label: 'TypeScript client' },
		{ id: 'rust', label: 'Rust client' },
		{ id: 'wire', label: 'On the wire' }
	];
	const tabSamples = $derived<Record<string, string>>({
		go: samples['errors.go'],
		ts: samples['errors.ts'],
		rust: samples['errors.rs'],
		wire: samples['errors.wire']
	});
	let selected = $state('go');
</script>

<section
	id="errors"
	class="mx-auto flex max-w-[1120px] flex-wrap items-start gap-x-14 gap-y-8 px-6 py-14"
>
	<div class="flex min-w-0 flex-[1_1_420px] flex-col gap-4">
		<h2
			class="m-0 text-[clamp(30px,4vw,40px)] leading-[1.1] font-semibold tracking-[-0.01em] text-fg"
		>
			Custom errors are part of the contract
		</h2>
		<p class="m-0 text-body">
			Declare each error once with a code, a name, a message and an HTTP status. Every generated
			server and client gets a real typed error, so nobody matches on message strings.
		</p>
		<CodePanel html={samples['errors.schema']} />
	</div>
	<div
		class="min-w-0 flex-[1_1_480px] overflow-hidden rounded-2xl border border-panel-line bg-panel"
	>
		<TabList id="errors" label="Error handling examples" {tabs} bind:selected />
		<div
			role="tabpanel"
			id="errors-panel"
			aria-labelledby="errors-tab-{selected}"
			tabindex="0"
			class="min-h-0 overflow-x-auto p-5.5 sm:min-h-[330px]"
		>
			<CodeBlock html={tabSamples[selected]} />
		</div>
	</div>
</section>
