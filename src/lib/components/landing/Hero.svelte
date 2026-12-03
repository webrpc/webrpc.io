<script lang="ts">
	import CodeBlock from './CodeBlock.svelte';
	import { docsHref } from './data';
	import TabList from './TabList.svelte';
	import { hero } from './code';

	const tabs = [
		{ id: 'ridl', label: 'api.ridl' },
		{ id: 'types', label: 'types.ridl' },
		{ id: 'go', label: 'Go server' },
		{ id: 'ts', label: 'TypeScript client' },
		{ id: 'curl', label: 'curl' }
	];
	const samples: Record<string, string> = { ...hero };
	let selected = $state('ridl');
</script>

<section
	id="top"
	class="mx-auto flex max-w-[1120px] flex-wrap items-center gap-x-14 gap-y-12 px-6 pt-16 pb-14"
>
	<div class="flex min-w-0 flex-[1_1_460px] flex-col gap-6">
		<p class="-mb-3 text-[14px] font-semibold tracking-[0.12em] text-accent-strong uppercase">
			Never write an API client again.
		</p>
		<h1
			class="m-0 text-[clamp(34px,4vw,52px)] leading-[1.05] font-semibold tracking-[-0.02em] text-fg"
		>
			Write the schema.<br />
			Generate the rest<span class="text-accent">.</span>
		</h1>
		<p class="m-0 max-w-[520px] text-[21px] text-body">
			<strong class="font-semibold text-fg">Web first. SDK first.</strong> Codegen for the whole API
			lifecycle. One schema file becomes typed servers, typed clients, docs and an OpenAPI spec, all
			speaking plain JSON over HTTP.
			<span class="text-fg">
				And yes, you generate the <a href="#rest" class="text-accent-strong underline">REST</a> too.
			</span>
		</p>
		<p class="m-0 max-w-[520px] text-[17px] text-body">
			Works really well with AI agents. They edit the schema, and codegen writes the rest in a few
			hundred milliseconds, <a href="#agents" class="text-accent-strong underline">
				at zero tokens
			</a>.
		</p>
		<div class="flex flex-wrap gap-3">
			<a
				href={docsHref('getting-started/quick-start')}
				class="inline-flex min-h-11 items-center rounded-[10px] bg-accent px-5.5 font-semibold text-ink hover:bg-accent-hover"
			>
				Get started
			</a>
			<a
				href="#schema"
				class="inline-flex min-h-11 items-center rounded-[10px] border border-line-strong px-5.5 text-fg hover:border-accent-strong"
			>
				See the schema
			</a>
		</div>
		<div
			class="box-border max-w-[520px] rounded-xl border border-panel-line bg-panel px-4.5 py-3.5"
		>
			<pre
				class="m-0 overflow-x-auto font-mono text-[13.5px] leading-[1.7] whitespace-pre text-code-fg"><span
					class="text-code-muted">$</span
				> brew install webrpc/tap/webrpc-gen</pre>
		</div>
		<p class="m-0 text-[15px] text-muted">
			One Go binary. Also via <code class="inline-code">go install</code>, Docker, or a release
			download. In Go projects it plugs in as a module tool with
			<code class="inline-code">go get -tool</code>.
		</p>
	</div>

	<div
		class="min-w-0 flex-[1_1_480px] overflow-hidden rounded-2xl border border-panel-line bg-panel"
	>
		<TabList id="hero" label="Example files" {tabs} bind:selected />
		<div
			role="tabpanel"
			id="hero-panel"
			aria-labelledby="hero-tab-{selected}"
			tabindex="0"
			class="code-hl min-h-0 overflow-x-auto p-5.5 sm:min-h-[420px]"
		>
			<CodeBlock html={samples[selected]} />
		</div>
	</div>
</section>
