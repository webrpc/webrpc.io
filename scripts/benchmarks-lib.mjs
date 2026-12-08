// Pure helpers for import-benchmarks.mjs; kept separate so vitest can import them.

// Go reports ns/op; the site shows µs.
export const nsToUs = (ns) => Number((ns / 1000).toFixed(2));

// Flags are per metric: a run can flag a p50 without flagging the req/s it came from.
export const isFlagged = (metric) => metric?.flagged === true;

// Keeps only the matrix.json fields the page renders; req/s is rounded to whole numbers.
export const slimMatrix = (m) => ({
	date: m.date,
	machine: m.machine,
	webrpc_version: m.webrpc_version,
	rounds: m.rounds,
	warmup_s: m.warmup_s,
	duration_s: m.duration_s,
	payload: { posts: m.payload.posts, bytes: m.payload.bytes },
	cpu_split: { ...m.cpu_split },
	servers: [...m.servers],
	clients: [...m.clients],
	cells: m.cells.map((c) => ({
		client: c.client,
		server: c.server,
		status: c.status,
		reason: c.reason ?? '',
		peak: c.peak
			? {
					inflight: c.peak.inflight,
					rps: {
						median: Math.round(c.peak.rps.median),
						min: Math.round(c.peak.rps.min),
						max: Math.round(c.peak.rps.max)
					}
				}
			: null,
		settings: { transport: c.settings.transport, gzip: c.settings.gzip }
	}))
});
