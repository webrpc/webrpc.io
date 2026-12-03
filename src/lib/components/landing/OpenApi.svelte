<script lang="ts">
	let { samples }: { samples: Record<string, string> } = $props();
	import { docsHref } from './data';
	import CodePanel from './CodePanel.svelte';
</script>

<section class="mx-auto flex max-w-[1120px] flex-wrap items-center gap-x-14 gap-y-10 px-6 py-14">
	<div class="flex min-w-0 flex-[1_1_380px] flex-col gap-4">
		<h2
			class="m-0 text-[clamp(30px,4vw,40px)] leading-[1.1] font-semibold tracking-[-0.01em] text-fg"
		>
			Stop writing OpenAPI. Generate it.
		</h2>
		<p class="m-0 text-body">
			OpenAPI is a fine format for machines and a tiring one for people. Write and review the API in
			RIDL, where a method is one line, then emit the OpenAPI 3 document for Swagger UI, Redoc, API
			gateways and any OpenAPI generator.
		</p>
		<CodePanel caption="petstore.ridl, what you write" html={samples['openapi.ridl']} />
		<div class="rounded-2xl border border-panel-line bg-panel px-5.5 py-4">
			<pre
				class="m-0 overflow-x-auto font-mono text-[13.5px] leading-[1.7] whitespace-pre text-code-fg"><span
					class="text-code-muted">$</span
				> webrpc-gen -schema=petstore.ridl \
    -target=openapi -out=openapi.gen.yaml</pre>
		</div>
		<p class="m-0">
			<a href={docsHref('generators/openapi')} class="text-accent-strong underline">
				OpenAPI generator docs →
			</a>
		</p>
	</div>
	<CodePanel
		caption="openapi.gen.yaml, what you get (excerpt)"
		html={samples['openapi.yaml']}
		class="min-w-0 flex-[1_1_480px]"
	/>
</section>
