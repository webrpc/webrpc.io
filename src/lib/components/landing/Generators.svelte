<script lang="ts">
	let { samples }: { samples: Record<string, string> } = $props();
	import CodePanel from './CodePanel.svelte';
	import { docsHref, targets } from './data';
</script>

<section id="generators" class="mx-auto flex max-w-[1120px] flex-col gap-8 px-6 py-14">
	<div class="flex max-w-[760px] flex-col gap-4">
		<h2
			class="m-0 text-[clamp(30px,4vw,40px)] leading-[1.1] font-semibold tracking-[-0.01em] text-fg"
		>
			Generators are plain Go templates
		</h2>
		<p class="m-0 text-body">
			No plugin protocol, no compiler to build. A generator is a folder of <code
				class="inline-code"
			>
				.go.tmpl
			</code>
			files that walk the schema, the same templating you know from Hugo and Helm. The official ones are
			embedded in the binary. Yours can live in a local folder or any Git repo.
		</p>
		<p class="m-0">
			<a href={docsHref('write-your-own/template-basics')} class="text-accent-strong underline">
				Write your own generator →
			</a>
		</p>
	</div>
	<div class="flex flex-wrap gap-5">
		<CodePanel
			caption="markdown.go.tmpl: a Markdown generator in one Go template"
			html={samples['generatorTemplate']}
			class="min-w-0 flex-[1_1_420px]"
		/>
		<CodePanel
			caption="Output for the api.ridl above: every method, as Markdown"
			html={samples['generatorOutput']}
			class="min-w-0 flex-[1_1_420px]"
		/>
		<CodePanel
			caption="Point -target wherever the templates live"
			html={samples['generatorCli']}
			class="min-w-0 flex-[1_1_100%]"
		/>
	</div>
	<ul class="m-0 flex list-none flex-col gap-4 p-0 sm:hidden">
		{#each targets as row (row.name)}
			<li class="rounded-xl border border-line bg-surface p-4">
				<p class="m-0 mb-3"><code class="inline-code">{row.name}</code></p>
				<dl class="m-0 grid grid-cols-[5.5rem_1fr] gap-x-4 gap-y-2 text-[15px]">
					<dt class="text-muted">Runtime</dt>
					<dd class="m-0 text-body">{row.runtime}</dd>
					<dt class="text-muted">Client</dt>
					<dd class="m-0 text-fg">{row.client}</dd>
					<dt class="text-muted">Server</dt>
					<dd class="m-0 text-body">{row.server}</dd>
				</dl>
			</li>
		{/each}
	</ul>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div
		class="hidden overflow-x-auto sm:block"
		role="region"
		aria-label="Generator targets"
		tabindex="0"
	>
		<table class="w-full min-w-[560px] border-collapse">
			<thead>
				<tr>
					<th class="border-b border-line px-4 py-3.5 text-left text-[14px] font-medium text-muted">
						Target
					</th>
					<th class="border-b border-line px-4 py-3.5 text-left text-[14px] font-medium text-muted">
						Runtime
					</th>
					<th class="border-b border-line px-4 py-3.5 text-left text-[14px] font-medium text-muted">
						Client
					</th>
					<th class="border-b border-line px-4 py-3.5 text-left text-[14px] font-medium text-muted">
						Server
					</th>
				</tr>
			</thead>
			<tbody>
				{#each targets as row (row.name)}
					<tr>
						<th
							scope="row"
							class="border-b border-line px-4 py-3.5 text-left align-top font-normal"
						>
							<code class="inline-code">{row.name}</code>
						</th>
						<td class="border-b border-line px-4 py-3.5 align-top text-body">{row.runtime}</td>
						<td class="border-b border-line px-4 py-3.5 align-top">{row.client}</td>
						<td class="border-b border-line px-4 py-3.5 align-top text-body">{row.server}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</section>

<section class="mx-auto flex max-w-[1120px] flex-wrap items-start gap-x-14 gap-y-8 px-6 py-14">
	<div class="flex min-w-0 flex-[1_1_380px] flex-col gap-4">
		<h2
			class="m-0 text-[clamp(30px,4vw,40px)] leading-[1.1] font-semibold tracking-[-0.01em] text-fg"
		>
			Tooling that stays out of the way
		</h2>
		<p class="m-0 text-body">
			The whole toolchain is one static binary. No runtime, no plugins on your PATH, no version
			matrix. Codegen takes a few hundred milliseconds, so it runs on every save.
		</p>
		<CodePanel html={samples['timing']} />
	</div>
	<div class="flex min-w-0 flex-[1_1_420px] flex-col">
		<div class="border-b border-line py-4.5">
			<strong class="font-semibold"><code class="inline-code">webrpc-gen</code></strong><br />
			<span class="text-body">
				The generator. Homebrew, <code class="inline-code">go get -tool</code> to pin it in
				<code class="inline-code">go.mod</code>, <code class="inline-code">go install</code>,
				Docker, or binaries for macOS, Linux and Windows.
			</span>
		</div>
		<div class="border-b border-line py-4.5">
			<strong class="font-semibold"><code class="inline-code">ridlfmt</code></strong><br />
			<span class="text-body">
				One canonical format for every schema, with the flags you know from gofmt.
			</span>
		</div>
		<div class="border-b border-line py-4.5">
			<strong class="font-semibold"><code class="inline-code">ridl-lsp</code></strong><br />
			<span class="text-body">
				Language server for RIDL in any LSP editor, plus a VS Code extension for syntax
				highlighting.
			</span>
		</div>
		<div class="border-b border-line py-4.5">
			<strong class="font-semibold">Schema formats</strong><br />
			<span class="text-body">
				RIDL for people, JSON for tools. OpenAPI 3 as an input format is on the roadmap.
			</span>
		</div>
	</div>
</section>
