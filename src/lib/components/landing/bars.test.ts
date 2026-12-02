import { describe, expect, it } from 'vitest';
import type { Chart } from './data';
import { barWidth } from './bars';

const chart: Chart = {
	title: 'Response size on the wire',
	sub: 'Lower is better',
	bars: [
		{ label: 'webrpc', value: '2.6 kB', amount: 2.6, own: true },
		{ label: 'gRPC', value: '1.8 kB', amount: 1.8 },
		{ label: 'gRPC + JSON gateway', value: '2.7 kB', amount: 2.7 }
	]
};

describe('barWidth', () => {
	it('scales each bar to its value over the largest value in the chart', () => {
		const [own, grpc, gateway] = chart.bars.map((bar) => barWidth(chart, bar));
		expect(gateway).toBe(100);
		expect(own).toBeCloseTo((2.6 / 2.7) * 100);
		expect(grpc).toBeCloseTo((1.8 / 2.7) * 100);
	});

	it('does not give two different values the same full length', () => {
		expect(barWidth(chart, chart.bars[0])).not.toBe(barWidth(chart, chart.bars[2]));
	});

	it('returns 0 when every value is zero', () => {
		const zero: Chart = { ...chart, bars: [{ label: 'a', value: '0', amount: 0 }] };
		expect(barWidth(zero, zero.bars[0])).toBe(0);
	});
});
