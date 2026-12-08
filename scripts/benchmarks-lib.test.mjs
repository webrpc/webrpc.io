import { describe, expect, it } from 'vitest';
import { isFlagged, nsToUs, slimMatrix } from './benchmarks-lib.mjs';

describe('nsToUs', () => {
	it('divides ns by 1000 and rounds to 2 places', () => {
		expect(nsToUs(1500)).toBe(1.5);
		expect(nsToUs(208343)).toBe(208.34);
	});
});

describe('isFlagged', () => {
	it('reads the flag of one metric', () => {
		expect(isFlagged({ median: 1, flagged: true })).toBe(true);
		expect(isFlagged({ median: 1, flagged: false })).toBe(false);
	});

	it('treats a missing metric or flag as not flagged', () => {
		expect(isFlagged(undefined)).toBe(false);
		expect(isFlagged({ median: 1 })).toBe(false);
	});
});

describe('slimMatrix', () => {
	const cell = (client, server, status, rps) => ({
		client,
		server,
		status,
		reason: '',
		verified: true,
		errors: 0,
		settings: { transport: 'http1', gzip: false },
		peak: {
			inflight: 16,
			conns: 16,
			rps: { median: rps, min: rps - 0.4, max: rps + 0.6 },
			p50_ms: 1
		}
	});
	const matrix = {
		date: '2026-12-08T18:54:38+01:00',
		machine: 'Apple M4 Pro',
		webrpc_version: 'v0.58.0',
		rounds: 1,
		warmup_s: 1,
		duration_s: 5,
		inflight: [16, 64],
		payload: { posts: 20, bytes: 13891 },
		cpu_split: { perf_cores: 8, server_threads: 4, client_threads: 4 },
		servers: ['go'],
		clients: ['go'],
		cells: [cell('go', 'go', 'ok', 22623.6)]
	};

	it('keeps only the page fields and rounds req/s', () => {
		const slim = slimMatrix(matrix);
		expect(slim).not.toHaveProperty('inflight');
		expect(slim.cells[0]).not.toHaveProperty('verified');
		expect(slim.cells[0].peak).toEqual({
			inflight: 16,
			rps: { median: 22624, min: 22623, max: 22624 }
		});
		expect(slim.cells[0].settings).toEqual({ transport: 'http1', gzip: false });
	});

	it('keeps a failed cell without a peak', () => {
		const slim = slimMatrix({
			...matrix,
			cells: [{ ...cell('go', 'go', 'failed', 0), peak: undefined, reason: 'check failed' }]
		});
		expect(slim.cells[0]).toMatchObject({ status: 'failed', reason: 'check failed', peak: null });
	});
});
