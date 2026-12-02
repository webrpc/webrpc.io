import type { Bar, Chart } from './data';

/** Bar length as a percentage of the chart's largest value, so the longest bar fills the track. */
export function barWidth(chart: Chart, bar: Bar): number {
	const max = Math.max(...chart.bars.map((b) => b.amount));
	return max > 0 ? (bar.amount / max) * 100 : 0;
}
