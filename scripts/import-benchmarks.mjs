// Reads one benchmarks run dir and writes the slim src/lib/data/benchmarks.json the site renders.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isFlagged, nsToUs } from './benchmarks-lib.mjs';

const runDir = process.argv[2];
if (!runDir) {
	console.error('usage: node scripts/import-benchmarks.mjs <run-dir>');
	process.exit(1);
}
const out = resolve(dirname(fileURLToPath(import.meta.url)), '../src/lib/data/benchmarks.json');

const need = (name) => {
	const path = join(runDir, name);
	if (!existsSync(path)) throw new Error(`missing ${name} in ${runDir}`);
	return path;
};
const readJson = (name) => JSON.parse(readFileSync(need(name), 'utf8'));

const summary = readJson('summary.json');
const meta = readJson('meta.json');
const codec = readJson('browser-codec.json');
const sizes = readJson('sizes.json');
const micro = readFileSync(need('micro.txt'), 'utf8');

const round = (n, digits) => Number(n.toFixed(digits));

// Display label and own (webrpc) flag per contender id.
const LABELS = {
	'webrpc-jsonv1': 'webrpc (json)',
	'webrpc-jsonv2': 'webrpc (json/v2)',
	'webrpc-sonic': 'webrpc (sonic)',
	rest: 'REST',
	'grpc-gateway': 'grpc-gateway',
	'grpc-web': 'gRPC-Web (Envoy)',
	'connect-json': 'Connect (json)',
	'connect-proto': 'Connect (proto)',
	'connect-grpcweb': 'Connect (gRPC-Web)',
	'twirp-json': 'Twirp (json)',
	'twirp-proto': 'Twirp (proto)'
};
const contenders = Object.keys(LABELS);
const isOwn = (id) => id.startsWith('webrpc-');

// Rows that share one browser codec or one bundle; the rest stay per contender.
const WEBRPC_JSON = ['webrpc-jsonv1', 'webrpc-jsonv2', 'webrpc-sonic'];

const browserCodecOp = {
	'webrpc-jsonv1': 'json (JSON.stringify/parse)',
	'webrpc-jsonv2': 'json (JSON.stringify/parse)',
	'webrpc-sonic': 'json (JSON.stringify/parse)',
	rest: 'json (JSON.stringify/parse)',
	'grpc-gateway': 'json (JSON.stringify/parse)',
	'connect-json': 'protobuf-es json (toJsonString/fromJsonString)',
	'connect-proto': 'protobuf-es binary (toBinary/fromBinary)',
	'connect-grpcweb': 'protobuf-es binary (toBinary/fromBinary)',
	'twirp-proto': 'protobuf-es binary (toBinary/fromBinary)',
	'twirp-json': 'twirp json (JSON.stringify(toJson) / fromJson(JSON.parse))',
	'grpc-web': 'google-protobuf binary (serializeBinary/deserializeBinary)'
};

// Go server codec per contender: the benchmark names in micro.txt that the server really runs.
const PROTOBUF_GO = 'protobuf_(connect,_twirp,_grpc)';
const PROTOJSON_GO = 'protojson_(grpc-gateway,_connect-json)';
const goServerCodec = {
	'webrpc-jsonv1': ['webrpc-jsonv1', 'webrpc-jsonv1'],
	'webrpc-jsonv2': ['webrpc-jsonv2', 'webrpc-jsonv2'],
	'webrpc-sonic': ['webrpc-sonic', 'webrpc-sonic'],
	rest: ['rest', 'rest'],
	'grpc-gateway': [PROTOJSON_GO, 'grpc-gateway'],
	'connect-json': [PROTOJSON_GO, 'connect-json'],
	'connect-proto': [PROTOBUF_GO, PROTOBUF_GO],
	'connect-grpcweb': [PROTOBUF_GO, PROTOBUF_GO],
	'twirp-proto': [PROTOBUF_GO, PROTOBUF_GO],
	'grpc-web': [PROTOBUF_GO, PROTOBUF_GO],
	'twirp-json': ['twirp-json', 'twirp-json']
};

// Parse `go test -bench` lines into median µs per benchmark name (5 runs each).
const goNs = new Map();
for (const line of micro.split('\n')) {
	const m = line.match(/^(Benchmark\S+?)-\d+\s+\d+\s+([\d.]+) ns\/op/);
	if (!m) continue;
	if (!goNs.has(m[1])) goNs.set(m[1], []);
	goNs.get(m[1]).push(Number(m[2]));
}
const median = (xs) => {
	const s = [...xs].sort((a, b) => a - b);
	const mid = Math.floor(s.length / 2);
	return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};
const goMicroUs = (kind, key) => {
	const name = `Benchmark${kind}/${key}`;
	const samples = goNs.get(name);
	if (!samples) throw new Error(`micro.txt has no ${name}`);
	return nsToUs(median(samples));
};
const goCodecFor = (id) => {
	const [enc, dec] = goServerCodec[id];
	return {
		encodeUs: goMicroUs('ServerEncodeResponse', enc),
		decodeUs: goMicroUs('ServerDecodeRequest', dec)
	};
};

// Codec rows: browser groups share one op; Go rows are per server codec.
const codecGroups = [
	['webrpc-jsonv1', 'webrpc-jsonv2', 'webrpc-sonic'],
	['rest', 'grpc-gateway'],
	['connect-json'],
	['connect-proto', 'connect-grpcweb', 'twirp-proto'],
	['twirp-json'],
	['grpc-web']
];
const goCodecGroups = [
	['webrpc-jsonv1'],
	['webrpc-jsonv2'],
	['webrpc-sonic'],
	['rest'],
	['grpc-gateway'],
	['connect-json'],
	['twirp-json'],
	['connect-proto', 'connect-grpcweb', 'twirp-proto', 'grpc-web']
];
const groupLabel = (ids) =>
	ids.length === WEBRPC_JSON.length && ids.every((id, i) => id === WEBRPC_JSON[i])
		? 'webrpc (json, json/v2, sonic)'
		: ids.map((id) => LABELS[id]).join(', ');
// All three webrpc builds share one TypeScript client, so one name covers them.
const shortLabel = (ids) =>
	ids.length > 1 && ids.every((id) => WEBRPC_JSON.includes(id))
		? 'webrpc'
		: ids.map((id) => LABELS[id]).join(', ');

const codecOp = (name) => {
	const op = codec.ops[name];
	if (!op) throw new Error(`browser-codec.json has no op "${name}"`);
	return op;
};
const browserCodecRows = codecGroups.map((ids) => {
	const op = codecOp(browserCodecOp[ids[0]]);
	return {
		label: shortLabel(ids),
		names: ids.map((id) => LABELS[id]),
		own: ids.some(isOwn),
		ids,
		encodeUs: round(op.encode.medianUs, 2),
		decodeUs: round(op.decode.medianUs, 2)
	};
});
const goCodecRows = goCodecGroups.map((ids) => {
	const { encodeUs, decodeUs } = goCodecFor(ids[0]);
	return {
		label: shortLabel(ids),
		names: ids.map((id) => LABELS[id]),
		own: ids.some(isOwn),
		ids,
		encodeUs,
		decodeUs
	};
});

// Client bundle sizes: one row per contender, or one row for the webrpc clients that share a bundle.
const sizeRow = (ids) => {
	const c = sizes.contenders[ids[0]];
	if (!c) throw new Error(`sizes.json has no contender ${ids[0]}`);
	return {
		label: groupLabel(ids),
		own: ids.some(isOwn),
		ids,
		minBytes: c.client.minBytes,
		gzipBytes: c.client.gzipBytes
	};
};
const sizeGroups = [
	WEBRPC_JSON,
	...contenders.filter((id) => !WEBRPC_JSON.includes(id)).map((id) => [id])
];
const sizeRows = sizeGroups.map(sizeRow);

// Throughput and latency: one row per contender, both transports; browser phase first, Go track beside it.
const goCells = new Map(summary.results.map((r) => [`${r.contender}|${r.transport}`, r]));
const browserCells = new Map(
	(summary.browser?.results ?? []).map((r) => [`${r.contender}|${r.transport}`, r])
);
const cell = (id, transport) => {
	const go = goCells.get(`${id}|${transport}`);
	if (!go) throw new Error(`summary.json has no ${id} ${transport} row`);
	const b = browserCells.get(`${id}|${transport}`);
	const result = {
		go: {
			rps: round(go.e2e_rps.median, 0),
			rpsFlagged: isFlagged(go.e2e_rps),
			p50Ms: round(go.p50_ms.median, 3),
			p50Flagged: isFlagged(go.p50_ms),
			p90Ms: round(go.p90_ms.median, 3),
			p99Ms: round(go.p99_ms.median, 3),
			p99Flagged: isFlagged(go.p99_ms),
			utilization: round(go.utilization, 3)
		}
	};
	if (b) {
		result.browser = {
			rps: round(b.max_rps.median, 0),
			rpsFlagged: isFlagged(b.max_rps),
			p50Ms: round(b.p50_ms.median, 3),
			p50Flagged: isFlagged(b.p50_ms),
			p90Ms: round(b.p90_ms.median, 3),
			p99Ms: round(b.p99_ms.median, 3),
			p99Flagged: isFlagged(b.p99_ms),
			utilization: round(b.utilization, 3)
		};
	}
	return result;
};
const latency = contenders.map((id) => ({
	id,
	label: LABELS[id],
	own: isOwn(id),
	http1: cell(id, 'http1'),
	h2tls: cell(id, 'h2tls')
}));

const webrpcPayload = summary.results.find(
	(r) => r.contender === 'webrpc-jsonv1' && r.transport === 'http1'
);

const data = {
	run: {
		id: basename(runDir),
		date: summary.date,
		rounds: summary.rounds,
		durationS: summary.duration_s,
		warmupS: meta.warmup_s,
		preliminary: summary.preliminary === true
	},
	machine: {
		cpu: summary.machine,
		cores: meta.cores,
		os: meta.os,
		arch: summary.arch,
		goVersion: meta.go_version,
		webrpcGenVersion: meta.webrpc_gen_version,
		chromium: summary.browser?.chromium ?? meta.chromium_version ?? null
	},
	payload: {
		responseBytes: webrpcPayload.resp_bytes,
		gzipBytes: webrpcPayload.gzip_bytes
	},
	rates: {
		browser: summary.browser
			? { rps: summary.browser.rate_rps, concurrency: summary.browser.concurrency }
			: null,
		go: { rps: summary.rate_rps, concurrency: summary.concurrency }
	},
	conns: summary.conns,
	latency,
	codec: { browser: browserCodecRows, go: goCodecRows },
	size: sizeRows
};

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(data, null, 1) + '\n');
console.log(
	`wrote ${out}: ${latency.length} contenders, ${browserCodecRows.length}+${goCodecRows.length} codec rows, ${sizeRows.length} size rows`
);
