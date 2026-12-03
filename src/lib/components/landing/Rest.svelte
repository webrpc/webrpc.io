<script lang="ts">
	let { samples }: { samples: Record<string, string> } = $props();
	import CodePanel from './CodePanel.svelte';
</script>

<section id="rest" class="mx-auto flex max-w-[1120px] flex-col gap-8 px-6 py-14">
	<div class="flex max-w-[760px] flex-col gap-4">
		<h2
			class="m-0 text-[clamp(30px,4vw,40px)] leading-[1.1] font-semibold tracking-[-0.01em] text-fg"
		>
			Methods in your code. REST on the wire.
			<span
				class="inline-block rounded-full bg-accent px-2.5 py-0.5 align-middle font-sans text-[13px] font-medium whitespace-nowrap text-ink"
			>
				New
			</span>
		</h2>
		<p class="m-0 text-body">
			RIDL stays method centric: you design the SDK your clients will call. Add a verb and a path,
			and each method travels as a real REST request, with resources, query strings and status
			codes. You get the ease of RPC in code and the shape of a traditional REST API over HTTP,
			method by method, only where you choose it.
		</p>
	</div>
	<div class="flex flex-wrap gap-5">
		<CodePanel
			caption="petstore.ridl"
			html={samples['rest.schema']}
			class="min-w-0 flex-[1_1_420px]"
		/>
		<CodePanel
			caption="The SDK call and the REST request it makes"
			html={samples['rest.calls']}
			class="min-w-0 flex-[1_1_420px]"
		/>
	</div>
	<ul
		class="m-0 grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-x-12 gap-y-2.5 pl-5 text-body"
	>
		<li>
			<code class="inline-code">{'{id}'}</code> binds to a request field.
			<code class="inline-code">GET</code>
			and <code class="inline-code">DELETE</code> read the other fields from the query string, other verbs
			from the JSON body.
		</li>
		<li>
			Declare the success codes a method may return, such as <code class="inline-code">201</code> or
			<code class="inline-code">200|204</code>.
		</li>
		<li>
			A method can have several routes. The first is the one clients call; the rest are aliases for
			old URLs.
		</li>
		<li>Typed errors keep the HTTP status you declared for them.</li>
	</ul>
</section>
