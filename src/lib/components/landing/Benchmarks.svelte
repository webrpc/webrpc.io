<script lang="ts">
	import data from '#lib/data/benchmarks.json';
	import BarChart from './BarChart.svelte';

	type Transport = 'h2tls' | 'http1';
	type Side = 'browser' | 'go';
	type Cell = {
		rps: number;
		p50Ms: number;
		p90Ms: number;
		p99Ms: number;
		utilization: number;
		flagged: boolean;
	};

	const transports: { id: Transport; label: string }[] = [
		{ id: 'h2tls', label: 'HTTP/2 + TLS' },
		{ id: 'http1', label: 'HTTP/1.1' }
	];
	const sides: { id: Side; label: string }[] = [
		{ id: 'browser', label: 'Browser' },
		{ id: 'go', label: 'Go server' }
	];

	let transport = $state<Transport>('h2tls');
	let side = $state<Side>('browser');

	const preliminary = data.run.rounds < 3;
	const hasBrowser = data.rates.browser !== null;
	const ms = (v: number) => `${v < 10 ? v.toFixed(2) : v.toFixed(1)} ms`;
	const int = (v: number) => v.toLocaleString('en-US', { maximumFractionDigits: 0 });
	const us = (v: number) => v.toFixed(1);
	const kb = (bytes: number) => (bytes / 1000).toFixed(1);
	const median = (xs: number[]) => {
		const s = [...xs].sort((a, b) => a - b);
		const mid = Math.floor(s.length / 2);
		return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
	};

	// Chromium numbers only when every contender has them for this transport; otherwise the Go track.
	const browserFor = (t: Transport) =>
		hasBrowser && data.latency.every((row) => row[t].browser !== undefined);
	const cellOf = (row: (typeof data.latency)[number], t: Transport): Cell => {
		const browser = row[t].browser;
		return browserFor(t) && browser ? browser : row[t].go;
	};
	const cellsFor = (t: Transport) => data.latency.map((row) => ({ row, cell: cellOf(row, t) }));

	const source = $derived(browserFor(transport) ? 'browser' : 'go');
	const rate = $derived(source === 'browser' ? data.rates.browser?.rps : data.rates.go.rps);
	const concurrency = $derived(
		source === 'browser' ? data.rates.browser?.concurrency : data.rates.go.concurrency
	);
	const flagged = $derived(cellsFor(transport).some(({ cell }) => cell.flagged));
	const transportLabel = $derived(transports.find((t) => t.id === transport)?.label ?? '');

	const throughput = $derived(
		[...cellsFor(transport)]
			.sort((a, b) => b.cell.rps - a.cell.rps)
			.map(({ row, cell }) => ({
				label: row.label,
				own: row.own,
				segments: [{ value: cell.rps }],
				valueText: `${int(cell.rps)} req/s`
			}))
	);

	// Cap at 3x the median p99 so one slow tail doesn't flatten every other bar.
	const latencyCap = $derived(
		Math.ceil(3 * median(cellsFor(transport).map(({ cell }) => cell.p99Ms)))
	);
	const latency = $derived(
		[...cellsFor(transport)]
			.sort((a, b) => a.cell.p50Ms - b.cell.p50Ms)
			.map(({ row, cell }) => ({
				label: row.label,
				own: row.own,
				segments: [{ value: cell.p50Ms }],
				marker: cell.p99Ms,
				valueText: `p50 ${ms(cell.p50Ms)} · p99 ${ms(cell.p99Ms)}`
			}))
	);
	const latencyClipped = $derived(cellsFor(transport).some(({ cell }) => cell.p99Ms > latencyCap));

	const codecRows = $derived(side === 'browser' ? data.codec.browser : data.codec.go);
	const codec = $derived(
		codecRows
			.sort((a, b) => a.encodeUs + a.decodeUs - (b.encodeUs + b.decodeUs))
			.map((r) => ({
				label: r.label,
				own: r.own,
				segments: [{ value: r.encodeUs }, { value: r.decodeUs }],
				valueText: `${us(r.encodeUs)} + ${us(r.decodeUs)} µs`
			}))
	);
	const codecCaveat = $derived(
		side === 'browser'
			? 'Each browser client uses its own codec. webrpc returns plain objects; the protobuf clients return typed messages.'
			: 'The Go server encodes its response and decodes the request, with the codec it runs.'
	);

	const sizeRows = $derived([...data.size].sort((a, b) => a.gzipBytes - b.gzipBytes));
	const size = $derived(
		sizeRows.map((r) => ({
			label: r.label,
			own: r.own,
			segments: [{ value: r.gzipBytes / 1000 }],
			valueText: `${kb(r.gzipBytes)} KB gz · ${kb(r.minBytes)} KB min`
		}))
	);

	const throughputSummary = $derived(
		`Max requests per second, ${transportLabel}: ` +
			throughput.map((r) => `${r.label} ${r.valueText}`).join('; ')
	);
	const latencySummary = $derived(
		`Latency at ${int(rate ?? 0)} req/s, ${transportLabel}: ` +
			latency.map((r) => `${r.label} ${r.valueText}`).join('; ')
	);
	const codecSummary = $derived(
		`Encode and decode time per response in µs: ` +
			codec.map((r) => `${r.label} ${r.valueText}`).join('; ')
	);
	const sizeSummary = $derived(
		`Gzipped browser client size in KB: ` + size.map((r) => `${r.label} ${r.valueText}`).join('; ')
	);

	const chromeMajor = (data.machine.chromium ?? '').split('.')[0];
	const goVersion = data.machine.goVersion.replace(/^go/, '');
	const runUrl = `https://github.com/webrpc/benchmarks/tree/master/results/${data.run.id}`;
</script>

<section id="benchmarks" class="mx-auto flex max-w-[1120px] flex-col gap-7 px-6 py-14">
	<div class="flex max-w-[760px] flex-col gap-4">
		<h2
			class="m-0 flex flex-wrap items-center gap-x-3 gap-y-2 text-[clamp(30px,4vw,40px)] leading-[1.1] font-semibold tracking-[-0.01em] text-fg"
		>
			Benchmarks
			{#if preliminary}
				<span
					class="rounded-full border border-dashed border-muted px-2.5 py-0.5 text-[13px] font-medium whitespace-nowrap text-fg"
				>
					Preliminary · n={data.run.rounds}
				</span>
			{/if}
		</h2>
		<p class="m-0 text-body">One timeline API, one Go server per framework, the same payload.</p>
		<p class="m-0 text-[15px] text-muted">
			{data.machine.cpu} · Go {goVersion} · webrpc-gen {data.machine.webrpcGenVersion} · {data.run
				.rounds}
			{data.run.rounds === 1 ? 'round' : 'rounds'} × {data.run.durationS} s · payload
			{kb(data.payload.responseBytes)} KB JSON, {kb(data.payload.gzipBytes)} KB gzip
		</p>
	</div>

	<figure class="m-0 flex min-w-0 flex-col gap-6 rounded-2xl border border-line bg-surface p-5.5">
		<figcaption class="flex flex-col gap-3">
			<div class="flex flex-wrap items-center justify-between gap-3">
				<strong class="text-[18px] font-semibold">Throughput and latency</strong>
				<div class="flex rounded-full border border-line p-1" role="group" aria-label="Transport">
					{#each transports as t (t.id)}
						<button
							type="button"
							aria-pressed={transport === t.id}
							onclick={() => (transport = t.id)}
							class="min-h-9 rounded-full px-3.5 text-[14px] font-medium transition-colors {transport ===
							t.id
								? 'bg-accent/15 text-accent-strong'
								: 'text-muted hover:text-fg'}"
						>
							{t.label}
						</button>
					{/each}
				</div>
			</div>
			<span class="text-[14px] text-muted">
				{#if source === 'browser'}
					Chromium {chromeMajor} · open loop at {int(rate ?? 0)} req/s, {concurrency} calls in flight
				{:else}
					Server cost: a Go load generator, not a browser. Open loop at {int(rate ?? 0)} req/s, {concurrency}
					calls in flight.
				{/if}
			</span>
			{#if source === 'go' && transport === 'http1'}
				<span class="text-[14px] text-muted">
					On HTTP/1.1 the Go client caps at {data.conns.http1} connections, like Chrome, and queues the
					rest.
				</span>
			{/if}
			{#if flagged}
				<span class="text-[14px] text-muted">
					Some rounds were flagged for timing lag. Read small gaps as noise.
				</span>
			{/if}
		</figcaption>

		<div class="grid gap-8 md:grid-cols-2">
			<div class="flex min-w-0 flex-col gap-3">
				<h3 class="m-0 text-[15px] font-semibold text-fg">Max requests per second</h3>
				<p class="m-0 text-[13px] text-muted">Higher is better.</p>
				<BarChart rows={throughput} summary={throughputSummary} />
				<details class="text-[14px] text-muted">
					<summary
						class="min-h-9 cursor-pointer py-2 text-accent-strong underline-offset-4 hover:underline"
					>
						Show table
					</summary>
					<div class="mt-2 overflow-x-auto">
						<table class="w-full min-w-[320px] border-collapse tabular-nums">
							<thead>
								<tr>
									<th
										class="border-b border-line px-2 py-2 text-left text-[13px] font-medium text-muted"
									>
										Contender
									</th>
									<th
										class="border-b border-line px-2 py-2 text-right text-[13px] font-medium text-muted"
									>
										HTTP/2 + TLS
									</th>
									<th
										class="border-b border-line px-2 py-2 text-right text-[13px] font-medium text-muted"
									>
										HTTP/1.1
									</th>
								</tr>
							</thead>
							<tbody>
								{#each data.latency as row (row.id)}
									{@const h = cellOf(row, 'h2tls')}
									{@const p = cellOf(row, 'http1')}
									<tr class={row.own ? 'font-bold text-fg' : 'text-body'}>
										<th scope="row" class="border-b border-line px-2 py-2 text-left font-medium">
											{row.label}
										</th>
										<td class="border-b border-line px-2 py-2 text-right">{int(h.rps)} req/s</td>
										<td class="border-b border-line px-2 py-2 text-right">{int(p.rps)} req/s</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				</details>
			</div>

			<div class="flex min-w-0 flex-col gap-3">
				<h3 class="m-0 text-[15px] font-semibold text-fg">Latency, p50 bar and p99 tick</h3>
				<p class="m-0 text-[13px] text-muted">
					Bar is p50, tick is p99. Lower is better. Same rate for every contender.{latencyClipped
						? ` Axis capped at ${latencyCap} ms; clipped bars show the real value.`
						: ''}
				</p>
				<BarChart rows={latency} summary={latencySummary} cap={latencyCap} />
				<details class="text-[14px] text-muted">
					<summary
						class="min-h-9 cursor-pointer py-2 text-accent-strong underline-offset-4 hover:underline"
					>
						Show table
					</summary>
					<div class="mt-2 overflow-x-auto">
						<table class="w-full min-w-[480px] border-collapse tabular-nums">
							<thead>
								<tr>
									<th
										class="border-b border-line px-2 py-2 text-left text-[13px] font-medium text-muted"
									>
										Contender
									</th>
									<th
										class="border-b border-line px-2 py-2 text-right text-[13px] font-medium text-muted"
									>
										Transport
									</th>
									<th
										class="border-b border-line px-2 py-2 text-right text-[13px] font-medium text-muted"
									>
										Share of max
									</th>
									<th
										class="border-b border-line px-2 py-2 text-right text-[13px] font-medium text-muted"
									>
										p50
									</th>
									<th
										class="border-b border-line px-2 py-2 text-right text-[13px] font-medium text-muted"
									>
										p90
									</th>
									<th
										class="border-b border-line px-2 py-2 text-right text-[13px] font-medium text-muted"
									>
										p99
									</th>
								</tr>
							</thead>
							<tbody>
								{#each data.latency as row (row.id)}
									{#each transports as t (t.id)}
										{@const c = cellOf(row, t.id)}
										<tr class={row.own ? 'font-bold text-fg' : 'text-body'}>
											<th scope="row" class="border-b border-line px-2 py-2 text-left font-medium">
												{row.label}
											</th>
											<td class="border-b border-line px-2 py-2 text-right">{t.label}</td>
											<td class="border-b border-line px-2 py-2 text-right">
												{Math.round(c.utilization * 100)}%
											</td>
											<td class="border-b border-line px-2 py-2 text-right">{ms(c.p50Ms)}</td>
											<td class="border-b border-line px-2 py-2 text-right">{ms(c.p90Ms)}</td>
											<td class="border-b border-line px-2 py-2 text-right">{ms(c.p99Ms)}</td>
										</tr>
									{/each}
								{/each}
							</tbody>
						</table>
					</div>
				</details>
			</div>
		</div>
	</figure>

	<div class="grid gap-5 md:grid-cols-2">
		<figure class="m-0 flex min-w-0 flex-col gap-4 rounded-2xl border border-line bg-surface p-5.5">
			<figcaption class="flex flex-col gap-3">
				<div class="flex flex-wrap items-center justify-between gap-3">
					<strong class="text-[18px] font-semibold">Encode / decode, one response</strong>
					<div class="flex rounded-full border border-line p-1" role="group" aria-label="Side">
						{#each sides as s (s.id)}
							<button
								type="button"
								aria-pressed={side === s.id}
								onclick={() => (side = s.id)}
								class="min-h-9 rounded-full px-3.5 text-[14px] font-medium transition-colors {side ===
								s.id
									? 'bg-accent/15 text-accent-strong'
									: 'text-muted hover:text-fg'}"
							>
								{s.label}
							</button>
						{/each}
					</div>
				</div>
				<span class="text-[14px] text-muted">Microseconds, lower is better. {codecCaveat}</span>
			</figcaption>
			<BarChart rows={codec} summary={codecSummary} legend={['Encode', 'Decode']} />
			<details class="text-[14px] text-muted">
				<summary
					class="min-h-9 cursor-pointer py-2 text-accent-strong underline-offset-4 hover:underline"
				>
					Show table
				</summary>
				<div class="mt-2 overflow-x-auto">
					<table class="w-full min-w-[320px] border-collapse tabular-nums">
						<thead>
							<tr>
								<th
									class="border-b border-line px-2 py-2 text-left text-[13px] font-medium text-muted"
								>
									Contender
								</th>
								<th
									class="border-b border-line px-2 py-2 text-right text-[13px] font-medium text-muted"
								>
									Encode µs
								</th>
								<th
									class="border-b border-line px-2 py-2 text-right text-[13px] font-medium text-muted"
								>
									Decode µs
								</th>
							</tr>
						</thead>
						<tbody>
							{#each codecRows as r (r.label)}
								<tr class={r.own ? 'font-bold text-fg' : 'text-body'}>
									<th scope="row" class="border-b border-line px-2 py-2 text-left font-medium">
										{r.label}
									</th>
									<td class="border-b border-line px-2 py-2 text-right">{us(r.encodeUs)}</td>
									<td class="border-b border-line px-2 py-2 text-right">{us(r.decodeUs)}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			</details>
		</figure>

		<figure class="m-0 flex min-w-0 flex-col gap-4 rounded-2xl border border-line bg-surface p-5.5">
			<figcaption class="flex flex-col gap-1">
				<strong class="text-[18px] font-semibold">Browser client size</strong>
				<span class="text-[14px] text-muted">
					Gzipped KB, lower is better. Client code only, without the shared page harness.
				</span>
			</figcaption>
			<BarChart rows={size} summary={sizeSummary} />
			<details class="text-[14px] text-muted">
				<summary
					class="min-h-9 cursor-pointer py-2 text-accent-strong underline-offset-4 hover:underline"
				>
					Show table
				</summary>
				<div class="mt-2 overflow-x-auto">
					<table class="w-full min-w-[320px] border-collapse tabular-nums">
						<thead>
							<tr>
								<th
									class="border-b border-line px-2 py-2 text-left text-[13px] font-medium text-muted"
								>
									Contender
								</th>
								<th
									class="border-b border-line px-2 py-2 text-right text-[13px] font-medium text-muted"
								>
									Minified
								</th>
								<th
									class="border-b border-line px-2 py-2 text-right text-[13px] font-medium text-muted"
								>
									Gzipped
								</th>
							</tr>
						</thead>
						<tbody>
							{#each sizeRows as r (r.label)}
								<tr class={r.own ? 'font-bold text-fg' : 'text-body'}>
									<th scope="row" class="border-b border-line px-2 py-2 text-left font-medium">
										{r.label}
									</th>
									<td class="border-b border-line px-2 py-2 text-right">{kb(r.minBytes)} KB</td>
									<td class="border-b border-line px-2 py-2 text-right">{kb(r.gzipBytes)} KB</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			</details>
		</figure>
	</div>

	<p class="m-0 text-[15px] text-muted">
		Method, hardware and raw data:
		<a
			class="text-accent-strong underline underline-offset-4"
			href="https://github.com/webrpc/benchmarks#method"
		>
			github.com/webrpc/benchmarks
		</a>
		·
		<a class="text-accent-strong underline underline-offset-4" href={runUrl}>this run's results</a>
	</p>
</section>
