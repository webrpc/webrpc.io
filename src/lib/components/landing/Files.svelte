<script lang="ts">
	let { samples }: { samples: Record<string, string> } = $props();
	import CodePanel from './CodePanel.svelte';
</script>

<section
	id="files"
	class="mx-auto flex max-w-[1120px] flex-wrap items-start gap-8 px-6 py-14 md:gap-14"
>
	<div class="flex min-w-0 flex-[1_1_380px] flex-col gap-4">
		<h2
			class="m-0 text-[clamp(30px,4vw,40px)] leading-[1.1] font-semibold tracking-[-0.01em] text-fg"
		>
			Files are just another field
		</h2>
		<p class="m-0 text-body">
			Give a request field the <code class="inline-code">file</code> type and the generated client
			uploads it as multipart, next to the JSON fields. Return <code class="inline-code">file</code> from
			a method and the server streams it as the raw response body. Errors stay typed either way.
		</p>
		<CodePanel html={samples['files.schema']} />
	</div>
	<div class="flex min-w-0 flex-[1_1_480px] flex-col gap-5">
		<CodePanel caption="In the browser" html={samples['files.browser']} />
		<CodePanel caption="On the Go server" html={samples['files.goServer']} />
	</div>
</section>
