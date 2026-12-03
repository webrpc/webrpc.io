<script lang="ts">
	let { samples }: { samples: Record<string, string> } = $props();
	import CodePanel from './CodePanel.svelte';
	import { docsHref } from './data';
</script>

<section id="agents" class="mx-auto flex max-w-[1120px] flex-wrap items-start gap-14 px-6 py-14">
	<div class="flex min-w-0 flex-[1_1_380px] flex-col gap-4">
		<h2
			class="m-0 text-[clamp(30px,4vw,40px)] leading-[1.1] font-semibold tracking-[-0.01em] text-fg"
		>
			Your coding agent edits the schema, not three codebases
		</h2>
		<p class="m-0 text-body">
			An agent that hand-writes handlers, clients and docs burns a lot of tokens on boilerplate and
			still gets a field wrong somewhere. With webrpc it changes the schema and runs one command.
			Everything else is generated in a few hundred milliseconds, at zero tokens, the same way every
			time.
		</p>
		<ul class="m-0 flex list-disc flex-col gap-2.5 pl-5 text-body marker:text-accent">
			<li>Tokens go to the API design, not to code a generator writes for free</li>
			<li>Small diffs to review: the schema is the change</li>
			<li>
				Reproducible builds: pin the generator version, get identical output, with the schema
				version in every file
			</li>
			<li>Server, clients and OpenAPI can never disagree</li>
			<li>
				<code class="inline-code">webrpc-gen -skill</code> teaches your agent webrpc, for the exact
				version installed. Or install it as an agent skill:
				<code class="inline-code">npx skills add webrpc/webrpc</code>.
				<a href={docsHref('getting-started/agent-skill')} class="text-accent-strong underline">
					Agent skill docs &rarr;
				</a>
			</li>
		</ul>
	</div>
	<div class="flex min-w-0 flex-[1_1_480px] flex-col gap-3">
		<CodePanel caption="What the agent writes" html={samples['agents.diff']} />
		<CodePanel caption="What webrpc-gen writes" html={samples['agents.generated']} />
	</div>
</section>
