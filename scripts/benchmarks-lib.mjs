// Pure helpers for import-benchmarks.mjs; kept separate so vitest can import them.

// Go reports ns/op; the site shows µs.
export const nsToUs = (ns) => Number((ns / 1000).toFixed(2));

// Flags are per metric: a run can flag a p50 without flagging the req/s it came from.
export const isFlagged = (metric) => metric?.flagged === true;
