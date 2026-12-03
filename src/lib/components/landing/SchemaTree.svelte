<script lang="ts">
	let { samples }: { samples: Record<string, string> } = $props();
	import CodePanel from './CodePanel.svelte';
</script>

<section class="mx-auto flex max-w-[1120px] flex-col gap-8 px-6 py-14">
	<div class="flex max-w-[760px] flex-col gap-4">
		<h2
			class="m-0 text-[clamp(30px,4vw,40px)] leading-[1.1] font-semibold tracking-[-0.01em] text-fg"
		>
			Schema starts in one file, grows into a tree
		</h2>
		<p class="m-0 text-body">
			The same format runs production APIs with over a hundred schema files. Split by model and
			service, import only the names you need, and generate one Go package for the server and a slim
			client for each app.
		</p>
	</div>
	<div class="flex flex-wrap gap-5">
		<CodePanel html={samples['tree']} class="min-w-0 flex-[1_1_380px]" />
		<CodePanel
			caption="service/pets.ridl"
			html={samples['petsRidl']}
			class="min-w-0 flex-[1_1_460px]"
		/>
	</div>
	<p class="m-0 max-w-[760px] text-body">
		Annotations such as <code class="inline-code">@access</code> are yours to define. Middleware reads
		them at runtime, and custom templates can turn them into permission tables or docs.
	</p>
</section>
