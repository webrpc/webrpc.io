<script lang="ts">
	let { samples }: { samples: Record<string, string> } = $props();
	import CodeBlock from './CodeBlock.svelte';
	import TabList from './TabList.svelte';

	const tabs = [
		{ id: 'chi', label: 'Go chi' },
		{ id: 'std', label: 'Go net/http' },
		{ id: 'axum', label: 'Rust axum' }
	];
	const tabSamples = $derived<Record<string, string>>({
		chi: samples['mount.chi'],
		std: samples['mount.std'],
		axum: samples['mount.axum']
	});
	let selected = $state('chi');
</script>

<section class="mx-auto flex max-w-[1120px] flex-wrap items-center gap-x-14 gap-y-10 px-6 py-14">
	<div class="flex min-w-0 flex-[1_1_380px] flex-col gap-4">
		<h2
			class="m-0 text-[clamp(30px,4vw,40px)] leading-[1.1] font-semibold tracking-[-0.01em] text-fg"
		>
			Mounts beside the API you already have
		</h2>
		<p class="m-0 text-body">
			A generated server is a standard HTTP handler. Put it on the router you run today, next to
			your REST endpoints, behind the same middleware. No second port, no sidecar, no rewrite.
		</p>
		<ul class="m-0 flex flex-col gap-2.5 pl-5 text-body">
			<li>
				One JWT, cookie and session middleware covers RPC and REST alike. With gRPC that stack lives
				in a second server
			</li>
			<li>Rate limiting, CORS, logging and tracing are shared too</li>
			<li>HTTP caches, CDNs and load balancers see ordinary requests</li>
			<li>Adopt one service at a time while the old routes keep working</li>
		</ul>
	</div>
	<div
		class="min-w-0 flex-[1_1_480px] overflow-hidden rounded-2xl border border-panel-line bg-panel"
	>
		<TabList id="mount" label="Router examples" {tabs} mono bind:selected />
		<div
			role="tabpanel"
			id="mount-panel"
			aria-labelledby="mount-tab-{selected}"
			tabindex="0"
			class="min-h-0 overflow-x-auto p-5.5 sm:min-h-[440px]"
		>
			<CodeBlock html={tabSamples[selected]} />
		</div>
	</div>
</section>
