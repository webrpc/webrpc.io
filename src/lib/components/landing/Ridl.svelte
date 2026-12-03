<script lang="ts">
	let { samples }: { samples: Record<string, string> } = $props();
	import { docsHref } from './data';
	import CodePanel from './CodePanel.svelte';
</script>

<section id="schema" class="mx-auto flex max-w-[1120px] flex-wrap items-start gap-14 px-6 py-14">
	<div class="flex min-w-0 flex-[1_1_380px] flex-col gap-5">
		<h2
			class="m-0 text-[clamp(30px,4vw,40px)] leading-[1.1] font-semibold tracking-[-0.01em] text-fg"
		>
			RIDL reads like the docs you would have written anyway
		</h2>
		<p class="m-0 text-body">
			RIDL is the schema language of webrpc. Structs, enums, services and errors, with a type system
			borrowed from Go and TypeScript. No field numbers, no YAML nesting, no annotations soup.
		</p>
		<ul class="m-0 flex list-disc flex-col gap-2.5 pl-5 text-body marker:text-accent">
			<li>
				Optional fields with <code class="inline-code">?</code>, lists, nested maps, typed aliases
			</li>
			<li>
				<a href="#errors" class="text-accent-strong underline">Typed errors</a> with a code, message and
				HTTP status
			</li>
			<li>
				<code class="inline-code">stream</code> responses to
				<a href="#streaming" class="text-accent-strong underline">push events</a> to clients
			</li>
			<li><code class="inline-code">import</code> to split large APIs across files</li>
			<li>
				<code class="inline-code">file</code> type for
				<a href="#files" class="text-accent-strong underline">uploads and downloads</a>
			</li>
			<li>Field metadata to steer codegen, such as Go struct tags</li>
			<li>Prefer machines? The same schema is available as JSON</li>
		</ul>
		<p class="m-0">
			<a href={docsHref('schema/ridl-overview')} class="text-accent-strong underline">
				RIDL reference →
			</a>
		</p>
	</div>
	<CodePanel caption="types.ridl" html={samples['schema.ridl']} class="min-w-0 flex-[1_1_480px]" />
</section>
