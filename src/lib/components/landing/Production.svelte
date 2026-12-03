<script lang="ts">
	let { samples }: { samples: Record<string, string> } = $props();
	import CodePanel from './CodePanel.svelte';
</script>

<section id="production" class="mx-auto flex max-w-[1120px] flex-col gap-8 px-6 py-14">
	<div class="flex max-w-[760px] flex-col gap-4">
		<h2
			class="m-0 text-[clamp(30px,4vw,40px)] leading-[1.1] font-semibold tracking-[-0.01em] text-fg"
		>
			Annotations, hooks and versions for production
		</h2>
		<p class="m-0 text-body">
			Tag methods with your own <code class="inline-code">@annotations</code> and read them at
			runtime to drive auth, ACLs, rate limits, caching, and deprecation or sunset headers.
			<code class="inline-code">OnRequest</code>
			and
			<code class="inline-code">OnError</code> hooks do the job of gRPC interceptors. Every generated
			client reports its schema version, so you can see who still calls what.
		</p>
	</div>
	<div class="flex flex-wrap items-stretch gap-5">
		<div class="flex min-w-0 flex-[1_1_400px] flex-col gap-5">
			<CodePanel caption="Annotate methods in RIDL" html={samples['production.annotations']} />
			<CodePanel
				caption="Every request says which client built it"
				html={samples['production.header']}
				class="flex-1"
			/>
		</div>
		<CodePanel
			caption="Read annotations in a hook"
			html={samples['production.hooks']}
			class="min-w-0 flex-[1_1_460px]"
		/>
	</div>
	<p class="m-0 text-[15px] text-muted">
		Coming next: an <code class="inline-code">Api-Version</code> header that also carries the SDK version.
	</p>
</section>
