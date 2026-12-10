<script lang="ts">
	import { compare } from './data';
</script>

<section id="compare" class="mx-auto flex max-w-[1120px] flex-col gap-7 px-6 py-14">
	<div class="flex max-w-[760px] flex-col gap-4">
		<h2
			class="m-0 text-[clamp(30px,4vw,40px)] leading-[1.1] font-semibold tracking-[-0.01em] text-fg"
		>
			How it compares
		</h2>
		<p class="m-0 text-body">
			webrpc is web native. Everything you like about gRPC, minus the binary protocol: schema first,
			generated servers and clients, streaming, typed errors. webrpc keeps that workflow and speaks
			JSON that matches your schema, over HTTP, so a browser calls it with <code
				class="inline-code"
			>
				fetch
			</code>, with no grpc-web proxy and no gateway in between.
			<strong class="font-semibold text-fg">Zero dependencies in the browser:</strong> the generated web
			client is one file, so drop it into your app and call it. Reach for gRPC when every hop is service
			to service and you need bidirectional streams or binary throughput.
		</p>
	</div>
	<ul class="m-0 flex list-none flex-col gap-4 p-0 sm:hidden">
		{#each compare as row (row.what)}
			<li class="rounded-xl border border-line bg-surface p-4">
				<p class="m-0 mb-3 font-semibold text-fg">{row.what}</p>
				<dl class="m-0 grid grid-cols-[6.5rem_1fr] gap-x-4 gap-y-2 text-[15px]">
					<dt class="-mx-2 rounded-l-md bg-accent/10 px-2 py-1 font-medium text-accent-strong">
						webrpc
					</dt>
					<dd class="m-0 -mr-2 rounded-r-md bg-accent/10 py-1 pr-2 font-medium text-fg">
						{row.webrpc}
					</dd>
					<dt class="text-muted">gRPC</dt>
					<dd class="m-0 text-body">{row.grpc}</dd>
					<dt class="text-muted">Twirp</dt>
					<dd class="m-0 text-body">{row.twirp}</dd>
					<dt class="text-muted">OpenAPI</dt>
					<dd class="m-0 text-body">{row.openapi}</dd>
					<dt class="text-muted">By hand</dt>
					<dd class="m-0 text-body">{row.hand}</dd>
				</dl>
			</li>
		{/each}
	</ul>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div
		class="hidden overflow-x-auto sm:block"
		role="region"
		aria-label="Comparison table"
		tabindex="0"
	>
		<table class="w-full min-w-[860px] table-fixed border-collapse">
			<colgroup>
				<col class="w-40" />
				<col />
				<col />
				<col />
				<col />
				<col />
			</colgroup>
			<thead>
				<tr>
					<th class="border-b border-line px-4 py-3.5"><span class="sr-only">Feature</span></th>
					<th
						class="rounded-t-xl border-b border-line bg-accent/10 px-4 py-3.5 text-left text-[13px] font-medium text-accent-strong"
					>
						webrpc
					</th>
					{#each ['gRPC', 'Twirp', 'OpenAPI', 'By hand'] as name (name)}
						<th
							class="border-b border-line px-4 py-3.5 text-left text-[13px] font-medium text-muted"
						>
							{name}
						</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each compare as row (row.what)}
					<tr>
						<th
							scope="row"
							class="border-b border-line px-4 py-4 text-left align-top font-medium text-fg"
						>
							{row.what}
						</th>
						<td
							class="border-b border-line bg-accent/10 px-4 py-4 align-top text-[15px] font-medium text-fg"
						>
							{row.webrpc}
						</td>
						<td class="border-b border-line px-4 py-4 align-top text-[15px] text-body">
							{row.grpc}
						</td>
						<td class="border-b border-line px-4 py-4 align-top text-[15px] text-body">
							{row.twirp}
						</td>
						<td class="border-b border-line px-4 py-4 align-top text-[15px] text-body">
							{row.openapi}
						</td>
						<td class="border-b border-line px-4 py-4 align-top text-[15px] text-body">
							{row.hand}
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<div class="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-x-14 gap-y-8 pt-3">
		<div class="min-w-0">
			<h3 class="mt-0 mb-2 text-[20px] font-semibold">Instead of writing it by hand</h3>
			<p class="m-0 text-body">
				A Go server plus hand-rolled clients in three languages means every field is typed four
				times and drifts four ways. With webrpc you change the schema, run one command, and the
				compiler tells each team what broke.
			</p>
		</div>
		<div class="min-w-0">
			<h3 class="mt-0 mb-2 text-[20px] font-semibold">Web native, where gRPC needs a gateway</h3>
			<p class="m-0 text-body">
				Browsers cannot speak gRPC directly, so you add grpc-web or a JSON transcoding gateway and
				operate one more hop. A webrpc server already speaks what the browser speaks, and its client
				adds nothing to your bundle but the generated file.
			</p>
		</div>
	</div>
</section>
