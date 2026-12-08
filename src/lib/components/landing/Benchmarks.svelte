<script lang="ts">
	import data from '#lib/data/benchmarks.json';
	import BarChart from './BarChart.svelte';

	type Transport = 'h2tls' | 'http1';
	type Side = 'browser' | 'go';
	type Cell = { rps: number; rpsFlagged: boolean };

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
	let throughputOpen = $state(false);
	let codecOpen = $state(false);
	let sizeOpen = $state(false);

	const preliminary = data.run.rounds < 3;
	const hasBrowser = data.rates.browser !== null;
	const int = (v: number) => v.toLocaleString('en-US', { maximumFractionDigits: 0 });
	const us = (v: number) => v.toFixed(1);
	const kb = (bytes: number) => (bytes / 1000).toFixed(1);

	// Left/right move between the two toggles, as the ARIA radio-like group expects.
	function onToggleKey<T extends string>(
		event: KeyboardEvent,
		items: { id: T }[],
		select: (id: T) => void
	) {
		const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
		if (step === 0) return;
		event.preventDefault();
		const buttons = Array.from(
			(event.currentTarget as HTMLElement).parentElement?.querySelectorAll<HTMLButtonElement>(
				'button'
			) ?? []
		);
		const index = buttons.indexOf(event.currentTarget as HTMLButtonElement);
		const next = (index + step + buttons.length) % buttons.length;
		select(items[next].id);
		buttons[next].focus();
	}

	// Chromium numbers only when every contender has them for this transport; otherwise the Go track.
	const browserFor = (t: Transport) =>
		hasBrowser && data.results.every((row) => row[t].browser !== undefined);
	const cellOf = (row: (typeof data.results)[number], t: Transport): Cell => {
		const browser = row[t].browser;
		return browserFor(t) && browser ? browser : row[t].go;
	};
	const cellsFor = (t: Transport) => data.results.map((row) => ({ row, cell: cellOf(row, t) }));

	const source = $derived(browserFor(transport) ? 'browser' : 'go');
	const transportLabel = $derived(transports.find((t) => t.id === transport)?.label ?? '');
	const chromeMajor = (data.machine.chromium ?? '').split('.')[0];
	const goVersion = data.machine.goVersion.replace(/^go/, '');

	// Table rows follow the same order as the chart they sit under.
	const byRps = $derived([...cellsFor(transport)].sort((a, b) => b.cell.rps - a.cell.rps));

	const throughput = $derived(
		byRps.map(({ row, cell }) => ({
			label: row.label,
			own: row.own,
			segments: [{ value: cell.rps }],
			valueText: `${int(cell.rps)} req/s`
		}))
	);

	const codecRows = $derived(side === 'browser' ? data.codec.browser : data.codec.go);
	const codecSorted = $derived(
		[...codecRows].sort((a, b) => a.encodeUs + a.decodeUs - (b.encodeUs + b.decodeUs))
	);
	const codec = $derived(
		codecSorted.map((r) => ({
			label: r.label,
			title: r.names.join(', '),
			own: r.own,
			segments: [{ value: r.encodeUs }, { value: r.decodeUs }],
			valueText: `encode ${us(r.encodeUs)} · decode ${us(r.decodeUs)} µs`
		}))
	);

	const sizeSorted = $derived([...data.size].sort((a, b) => a.gzipBytes - b.gzipBytes));
	const size = $derived(
		sizeSorted.map((r) => ({
			label: r.label,
			own: r.own,
			segments: [{ value: r.gzipBytes / 1000 }],
			valueText: `${kb(r.gzipBytes)} KB gzipped · ${kb(r.minBytes)} KB minified`
		}))
	);

	const browserCalls = data.rates.browser?.concurrency ?? 6;
	const goClientLabel = `Go client (browser-like: ${data.conns.http1} connections, ${data.rates.go.concurrency} in flight)`;
	const throughputTitle = $derived(
		source === 'browser' ? 'Browser → server req/s (Chromium)' : `${goClientLabel} → server req/s`
	);
	const runDate = new Date(`${data.run.date}T00:00:00Z`).toLocaleDateString('en-GB', {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
		timeZone: 'UTC'
	});
	const article = /^[aeiou]/i.test(data.machine.cpu) ? 'an' : 'a';
	const cores = data.machine.cores;
	const capacity = [...data.results]
		.map((row) => ({
			row,
			perCore: 1e6 / row.http1.serverCpuUs,
			total: Math.round((cores * 1e6) / row.http1.serverCpuUs / 100) * 100
		}))
		.sort((a, b) => b.perCore - a.perCore);
	const webrpcCapacity = capacity.find((c) => c.row.id === 'webrpc-jsonv1');

	const throughputSubtitle = $derived(
		source === 'browser'
			? 'Max req/s, closed loop, higher is better. The limit may be the browser tab, not the server.'
			: 'Max req/s, closed loop, higher is better.'
	);
	const throughputSummary = $derived(
		`Max requests per second, ${transportLabel}: ` +
			throughput.map((r) => `${r.label} ${r.valueText}`).join('; ')
	);
	const codecCaveat = $derived(
		side === 'browser'
			? 'Browser, one response, µs. Bar: encode, then decode. Each client uses its own codec: webrpc returns plain objects, the protobuf clients return typed messages.'
			: 'Response encode + request decode, µs. Bar: encode, then decode. The Go server runs its own codec.'
	);
	const codecSummary = $derived(
		(side === 'browser'
			? 'Browser encode and decode of one response, µs: '
			: 'Response encode + request decode, µs: ') +
			codec.map((r) => `${r.label} ${r.valueText}`).join('; ')
	);
	const byId = (id: string) => data.results.find((r) => r.id === id);
	const browserRps = (id: string, t: Transport) => byId(id)?.[t].browser?.rps ?? 0;
	const cpuUs = (id: string) => int(byId(id)?.http1.serverCpuUs ?? 0);
	const codecOf = (rows: typeof data.codec.go, id: string) => rows.find((r) => r.ids.includes(id));
	const goJson = codecOf(data.codec.go, 'webrpc-jsonv1');
	const goProto = codecOf(data.codec.go, 'twirp-proto');
	const webJson = codecOf(data.codec.browser, 'webrpc-jsonv1');
	const webProto = codecOf(data.codec.browser, 'twirp-proto');
	const sizeOf = (id: string) => data.size.find((r) => r.ids.includes(id))?.gzipBytes ?? 0;
	const sizeSummary = $derived(
		'Gzipped browser client size: ' + size.map((r) => `${r.label} ${r.valueText}`).join('; ')
	);
</script>

<section id="benchmarks" class="mx-auto flex max-w-[1120px] flex-col gap-7 px-6 py-14">
	<div class="flex max-w-[760px] flex-col gap-4">
		<h2
			class="m-0 flex flex-wrap items-center gap-x-3 gap-y-2 text-[clamp(30px,4vw,40px)] leading-[1.1] font-semibold tracking-[-0.01em] text-fg"
		>
			Benchmarks in the browser
			{#if preliminary}
				<span
					class="rounded-full border border-dashed border-muted px-2.5 py-0.5 text-[13px] font-medium whitespace-nowrap text-fg"
				>
					Preliminary · n={data.run.rounds}
				</span>
			{/if}
		</h2>
		<p class="m-0 text-body">
			This is a web-first benchmark: headless Chromium calls a Go server on one machine. It keeps {browserCalls}
			calls in flight, like a real page. So req/s is what one browser tab can push, not the server's limit.
		</p>
		<p class="m-0 text-body">One timeline API, one Go server per framework, the same payload.</p>
		<p class="m-0 text-[14px] text-muted" title={data.run.id}>
			{#if data.run.preliminary && !preliminary}Preliminary ·
			{/if}{data.run.rounds}
			{data.run.rounds === 1 ? 'round' : 'rounds'} on {article}
			{data.machine.cpu}, {runDate}
		</p>
		{#if preliminary}
			<p class="m-0 rounded-xl border border-dashed border-muted px-4 py-3 text-[14px] text-body">
				<strong class="text-fg">Preliminary.</strong> This is a quick run: {data.run.rounds}
				{data.run.rounds === 1 ? 'round' : 'rounds'} of {data.run.durationS} s on a laptop ({data
					.machine.cpu}). The full 10 × 10 s run on a dedicated Apple M5 is pending. Expect numbers
				to move.
			</p>
		{/if}
	</div>

	<figure class="m-0 flex min-w-0 flex-col gap-6 rounded-2xl border border-line bg-surface p-5.5">
		<figcaption class="flex flex-col gap-3">
			<div class="flex flex-wrap items-center justify-between gap-3">
				<strong class="text-[18px] font-semibold">Throughput</strong>
				<div class="flex rounded-full border border-line p-1" role="group" aria-label="Transport">
					{#each transports as t (t.id)}
						<button
							type="button"
							aria-pressed={transport === t.id}
							onclick={() => (transport = t.id)}
							onkeydown={(event) => onToggleKey(event, transports, (id) => (transport = id))}
							class="min-h-11 rounded-full px-3.5 text-[14px] font-medium transition-colors {transport ===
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
				{source === 'browser'
					? `Chromium ${chromeMajor} → Go server, ${browserCalls} calls in flight.`
					: `${goClientLabel}. Not a browser.`}
			</span>
			{#if source === 'go' && transport === 'http1'}
				<span class="text-[14px] text-muted">
					On HTTP/1.1 the Go client caps at {data.conns.http1} connections, like Chrome, and queues the
					rest.
				</span>
			{/if}
		</figcaption>

		<div class="grid gap-8">
			<div class="flex min-w-0 flex-col gap-3">
				<h3 class="m-0 text-[15px] font-semibold text-fg">
					{throughputTitle}, higher is better
				</h3>
				<p class="m-0 text-[13px] text-muted">{throughputSubtitle}</p>
				<BarChart rows={throughput} summary={throughputSummary} />
				<p class="m-0 text-[13px] text-muted">
					Median of {data.run.rounds}
					{data.run.rounds === 1 ? 'round' : 'rounds'}. The Go client used as many CPU cores as the
					server, so Go max req/s partly measures the client.
				</p>
				<details class="text-[14px] text-muted" bind:open={throughputOpen}>
					<summary
						class="min-h-11 cursor-pointer py-2 text-accent-strong underline-offset-4 hover:underline"
					>
						{throughputOpen ? 'Hide table' : 'Show table'}
					</summary>
					<div class="mt-2 overflow-x-auto">
						<table class="w-full min-w-[320px] border-collapse tabular-nums">
							<thead>
								<tr>
									<th
										class="border-b border-line px-2 py-2 text-left text-[13px] font-medium text-muted"
									>
										Framework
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
								{#each byRps as { row } (row.id)}
									{@const h = cellOf(row, 'h2tls')}
									{@const p = cellOf(row, 'http1')}
									<tr class={row.own ? 'font-bold text-fg' : 'text-body'}>
										<th scope="row" class="border-b border-line px-2 py-2 text-left font-medium">
											{row.label}
										</th>
										<td class="border-b border-line px-2 py-2 text-right">
											{int(h.rps)} req/s
										</td>
										<td class="border-b border-line px-2 py-2 text-right">
											{int(p.rps)} req/s
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				</details>
			</div>
		</div>
		<div class="flex min-w-0 flex-col gap-3 border-t border-line pt-5">
			<h3 class="m-0 text-[15px] font-semibold text-fg">Server capacity</h3>
			<p class="m-0 text-[13px] text-muted">
				Server CPU per call, measured during the run.
				{#if webrpcCapacity}A {cores}-core server at this cost handles roughly {int(
						webrpcCapacity.total
					)} req/s with {webrpcCapacity.row.label}.{/if}
			</p>
			<div class="overflow-x-auto">
				<table class="w-full min-w-[320px] border-collapse text-[14px] tabular-nums">
					<thead>
						<tr>
							<th
								class="border-b border-line px-2 py-2 text-left text-[13px] font-medium text-muted"
							>
								Framework
							</th>
							<th
								class="border-b border-line px-2 py-2 text-right text-[13px] font-medium text-muted"
							>
								CPU µs per call
							</th>
							<th
								class="border-b border-line px-2 py-2 text-right text-[13px] font-medium text-muted"
							>
								req/s per core
							</th>
							<th
								class="border-b border-line px-2 py-2 text-right text-[13px] font-medium text-muted"
							>
								req/s on {cores} cores
							</th>
						</tr>
					</thead>
					<tbody>
						{#each capacity as c (c.row.id)}
							<tr class={c.row.own ? 'font-bold text-fg' : 'text-body'}>
								<th scope="row" class="border-b border-line px-2 py-2 text-left font-medium">
									{c.row.label}
								</th>
								<td class="border-b border-line px-2 py-2 text-right">
									{int(c.row.http1.serverCpuUs)}
								</td>
								<td class="border-b border-line px-2 py-2 text-right">{int(c.perCore)}</td>
								<td class="border-b border-line px-2 py-2 text-right">{int(c.total)}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
			<p class="m-0 text-[13px] text-muted">HTTP/1.1 run. Server CPU only, no load generator.</p>
		</div>
		<p class="m-0 text-[13px] text-muted">
			Latency is left out of this run: the load generator could not keep its send schedule on the
			test machine. It will follow.
		</p>
	</figure>

	<div class="grid gap-5 md:grid-cols-2">
		<figure class="m-0 flex min-w-0 flex-col gap-4 rounded-2xl border border-line bg-surface p-5.5">
			<figcaption class="flex flex-col gap-3">
				<div class="flex flex-wrap items-center justify-between gap-3">
					<strong class="text-[18px] font-semibold">Encode / decode, lower is better</strong>
					<div class="flex rounded-full border border-line p-1" role="group" aria-label="Side">
						{#each sides as s (s.id)}
							<button
								type="button"
								aria-pressed={side === s.id}
								title={s.id === 'go' ? 'Response encode + request decode' : undefined}
								onclick={() => (side = s.id)}
								onkeydown={(event) => onToggleKey(event, sides, (id) => (side = id))}
								class="min-h-11 rounded-full px-3.5 text-[14px] font-medium transition-colors {side ===
								s.id
									? 'bg-accent/15 text-accent-strong'
									: 'text-muted hover:text-fg'}"
							>
								{s.label}
							</button>
						{/each}
					</div>
				</div>
				<span class="text-[14px] text-muted">{codecCaveat}</span>
			</figcaption>
			<BarChart rows={codec} summary={codecSummary} />
			<details class="text-[14px] text-muted" bind:open={codecOpen}>
				<summary
					class="min-h-11 cursor-pointer py-2 text-accent-strong underline-offset-4 hover:underline"
				>
					{codecOpen ? 'Hide table' : 'Show table'}
				</summary>
				<div class="mt-2 overflow-x-auto">
					<table class="w-full min-w-[320px] border-collapse tabular-nums">
						<thead>
							<tr>
								<th
									class="border-b border-line px-2 py-2 text-left text-[13px] font-medium text-muted"
								>
									Framework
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
							{#each codecSorted as r (r.label)}
								<tr class={r.own ? 'font-bold text-fg' : 'text-body'}>
									<th scope="row" class="border-b border-line px-2 py-2 text-left font-medium">
										{r.label}
										<span class="block text-[12px] font-normal text-muted">
											{r.names.join(', ')}
										</span>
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
				<strong class="text-[18px] font-semibold">
					Browser client size, gzipped, smaller is better
				</strong>
				<span class="text-[14px] text-muted">
					Client code only, without the shared page harness.
				</span>
			</figcaption>
			<BarChart rows={size} summary={sizeSummary} />
			<details class="text-[14px] text-muted" bind:open={sizeOpen}>
				<summary
					class="min-h-11 cursor-pointer py-2 text-accent-strong underline-offset-4 hover:underline"
				>
					{sizeOpen ? 'Hide table' : 'Show table'}
				</summary>
				<div class="mt-2 overflow-x-auto">
					<table class="w-full min-w-[320px] border-collapse tabular-nums">
						<thead>
							<tr>
								<th
									class="border-b border-line px-2 py-2 text-left text-[13px] font-medium text-muted"
								>
									Framework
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
							{#each sizeSorted as r (r.label)}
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

	<div class="flex max-w-[760px] flex-col gap-1">
		<h3 class="m-0 text-[18px] font-semibold text-fg">How to read these numbers</h3>
		<details class="border-b border-line text-[14px] text-body">
			<summary class="min-h-11 cursor-pointer py-2.5 font-medium text-fg">
				What do these benchmarks measure?
			</summary>
			<div class="flex flex-col gap-2 pb-3">
				<p class="m-0">
					A web app calling its API from the browser (headless Chromium), plus the server cost
					behind it. Service-to-service calls are not measured.
				</p>
				<p class="m-0">
					Every framework gets the same Go server, the same {kb(data.payload.responseBytes)} KB JSON response
					({kb(data.payload.protoBytes)} KB as protobuf) and gzip. The page is served from the same origin.
				</p>
				<p class="m-0">
					Chrome sets the limits: up to {data.conns.http1} connections per host on HTTP/1.1, one multiplexed
					connection on HTTP/2. gRPC-Web goes through Envoy.
				</p>
				<p class="m-0">
					Full method:
					<a
						class="text-accent-strong underline underline-offset-4"
						href="https://github.com/webrpc/benchmarks"
					>
						github.com/webrpc/benchmarks
					</a>.
				</p>
			</div>
		</details>
		<details class="border-b border-line text-[14px] text-body">
			<summary class="min-h-11 cursor-pointer py-2.5 font-medium text-fg">
				Why is HTTP/2 + TLS slower here?
			</summary>
			<div class="flex flex-col gap-2 pb-3">
				<p class="m-0">
					Browsers pick HTTP/2 on any HTTPS site, so it is what your users get. On localhost it
					looks slower for three reasons.
				</p>
				<ul class="m-0 flex list-disc flex-col gap-1 pl-5">
					<li>Our HTTP/1.1 run is cleartext. HTTP/2 also pays for TLS.</li>
					<li>All calls share one connection.</li>
					<li>Go's HTTP/2 stack does more work per request: framing, HPACK, flow control.</li>
				</ul>
				<p class="m-0">
					On real networks HTTP/2 wins. There is no handshake per connection and no 6-connection
					cap.
				</p>
				<p class="m-0">
					In the browser the gap is small. webrpc (json) does {int(
						browserRps('webrpc-jsonv1', 'http1')
					)}
					calls/s on HTTP/1.1 and {int(browserRps('webrpc-jsonv1', 'h2tls'))} on HTTP/2 + TLS.
				</p>
			</div>
		</details>
		<details class="border-b border-line text-[14px] text-body">
			<summary class="min-h-11 cursor-pointer py-2.5 font-medium text-fg">
				Why do Twirp and Connect (proto) look fast on the server?
			</summary>
			<div class="flex flex-col gap-2 pb-3">
				<ul class="m-0 flex list-disc flex-col gap-1 pl-5">
					<li>
						protobuf-go is cheaper than encoding/json. Response encode takes {goProto
							? us(goProto.encodeUs)
							: ''} µs against {goJson ? us(goJson.encodeUs) : ''} µs.
					</li>
					<li>Protobuf is about half the bytes, so gzip has less to do.</li>
					<li>Req/s also counts the Go client's own decode.</li>
				</ul>
				<p class="m-0">
					Server CPU per request narrows the gap: webrpc (json) {cpuUs('webrpc-jsonv1')} µs, Twirp (proto)
					{cpuUs('twirp-proto')} µs, webrpc (sonic) {cpuUs('webrpc-sonic')} µs.
				</p>
				<p class="m-0">
					In the browser it flips. JSON.parse decodes a response in {webJson
						? us(webJson.decodeUs)
						: ''} µs. protobuf-ts takes {webProto ? us(webProto.decodeUs) : ''} µs. webrpc (json) does
					{int(browserRps('webrpc-jsonv1', 'http1'))} calls/s against {int(
						browserRps('twirp-proto', 'http1')
					)} for Twirp (proto), with a {kb(sizeOf('webrpc-jsonv1'))} KB client instead of {kb(
						sizeOf('twirp-proto')
					)} KB.
				</p>
			</div>
		</details>
		<details class="border-b border-line text-[14px] text-body">
			<summary class="min-h-11 cursor-pointer py-2.5 font-medium text-fg">
				What's next for the webrpc Go server?
			</summary>
			<div class="flex flex-col gap-2 pb-3">
				<p class="m-0">
					Content-Length and fewer allocations. Tracked in
					<a
						class="text-accent-strong underline underline-offset-4"
						href="https://github.com/webrpc/webrpc/issues/579"
					>
						webrpc#579
					</a>. The sonic codec already closes most of the server gap.
				</p>
			</div>
		</details>
	</div>

	<p class="m-0 text-[14px] text-muted">
		<a
			class="text-accent-strong underline underline-offset-4"
			href="https://github.com/webrpc/benchmarks#method"
		>
			Method
		</a>
		· Go {goVersion} · webrpc-gen {data.machine.webrpcGenVersion} · {data.rates.go.concurrency} calls
		in flight · payload {kb(data.payload.responseBytes)} KB JSON, {kb(data.payload.gzipBytes)} KB gzip
	</p>
</section>
