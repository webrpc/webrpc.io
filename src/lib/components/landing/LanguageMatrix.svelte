<script lang="ts">
	import matrix from '#lib/data/matrix.json';

	const names: Record<string, string> = {
		go: 'Go',
		rust: 'Rust',
		node: 'Node.js',
		python: 'Python',
		browser: 'Browser'
	};

	const int = (v: number) => v.toLocaleString('en-US', { maximumFractionDigits: 0 });
	const preliminary = matrix.rounds < 3;
	const browserCalls = matrix.cells.find((c) => c.client === 'browser')?.peak?.inflight ?? 6;
	const maxRps = Math.max(
		1,
		...matrix.cells.flatMap((c) => (c.status === 'ok' && c.peak ? [c.peak.rps.median] : []))
	);

	const cellAt = (client: string, server: string) =>
		matrix.cells.find((c) => c.client === client && c.server === server);

	// Mixing toward the accent keeps text contrast in both themes; 45% is the ceiling for that.
	const shade = (rps: number) =>
		`background-color: color-mix(in oklab, var(--color-accent) ${Math.round((rps / maxRps) * 45)}%, var(--color-surface));`;
</script>

<section id="webrpc-across-languages" class="mx-auto flex max-w-[1120px] flex-col gap-7 px-6 py-14">
	<div class="flex max-w-[760px] flex-col gap-4">
		<h2
			class="m-0 flex flex-wrap items-center gap-x-3 gap-y-2 text-[clamp(30px,4vw,40px)] leading-[1.1] font-semibold tracking-[-0.01em] text-fg"
		>
			webrpc across languages
			{#if preliminary}
				<span
					class="rounded-full border border-dashed border-muted px-2.5 py-0.5 text-[13px] font-medium whitespace-nowrap text-fg"
				>
					Preliminary · n={matrix.rounds}
				</span>
			{/if}
		</h2>
		<p class="m-0 text-[14px] text-muted">
			Max req/s, service to service, HTTP/1.1, gzip off, on {matrix.machine}. Browser row:
			{browserCalls} calls in flight. Darker is faster.
		</p>
	</div>

	<div class="min-w-0 overflow-x-auto rounded-2xl border border-line bg-surface p-5.5">
		<table class="w-full min-w-[520px] border-separate border-spacing-1 tabular-nums">
			<caption class="sr-only">
				Max requests per second by client (rows) and server (columns)
			</caption>
			<thead>
				<tr>
					<th scope="col" class="px-2 py-2 text-left text-[13px] font-medium text-muted">
						Client / server
					</th>
					{#each matrix.servers as server (server)}
						<th scope="col" class="px-2 py-2 text-right text-[13px] font-medium text-muted">
							{names[server]}
						</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each matrix.clients as client (client)}
					<tr>
						<th scope="row" class="px-2 py-2 text-left font-medium text-fg">{names[client]}</th>
						{#each matrix.servers as server (server)}
							{@const c = cellAt(client, server)}
							{#if c?.status === 'ok' && c.peak}
								<td
									class="rounded-md px-3 py-3 text-right text-[15px] font-medium text-fg"
									style={shade(c.peak.rps.median)}
								>
									{int(c.peak.rps.median)}
								</td>
							{:else}
								<td
									class="rounded-md border border-dashed border-muted px-3 py-3 text-right text-muted"
									title={c?.reason ?? 'not measured'}
								>
									–<span class="sr-only"> not measured{c?.reason ? `: ${c.reason}` : ''}</span>
								</td>
							{/if}
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</section>
