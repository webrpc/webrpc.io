<script lang="ts" module>
	export type BarRow = {
		label: string;
		own: boolean;
		segments: { value: number }[];
		marker?: number;
		valueText: string;
	};
</script>

<script lang="ts">
	let {
		rows,
		summary,
		cap,
		legend
	}: { rows: BarRow[]; summary: string; cap?: number; legend?: string[] } = $props();

	// Label sits on its own line so long contender names never collide with the value text.
	const W = 520;
	const ROW = 48;
	const BAR_Y = 22;
	const BAR_H = 14;

	const total = (row: BarRow) => row.segments.reduce((sum, s) => sum + s.value, 0);
	const max = $derived(
		cap ?? Math.max(1e-9, ...rows.flatMap((row) => [total(row), row.marker ?? 0]))
	);
	const x = (value: number) => (Math.min(value, max) / max) * W;
	const height = $derived(rows.length * ROW);
</script>

{#if legend?.length}
	<ul class="m-0 mb-3 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-[13px] text-muted">
		{#each legend as name, i (name)}
			<li class="flex items-center gap-1.5">
				<span class="inline-block size-2.5 rounded-sm bg-muted" style:opacity={i ? 0.45 : 1}></span>
				{name}
			</li>
		{/each}
	</ul>
{/if}

<svg
	viewBox="0 0 {W} {height}"
	class="block h-auto w-full overflow-visible"
	role="img"
	aria-label={summary}
>
	{#each rows as row, i (row.label)}
		{@const y = i * ROW}
		{@const sum = total(row)}
		<g class={row.own ? 'text-accent' : 'text-muted'}>
			<text x="0" y={y + 14} class="fill-fg text-[14px] {row.own ? 'font-semibold' : ''}">
				{row.label}
			</text>
			<text x={W} y={y + 14} text-anchor="end" class="fill-body font-mono text-[13px] tabular-nums">
				{row.valueText}
			</text>
			<rect x="0" y={y + BAR_Y} width={W} height={BAR_H} rx="3" class="fill-line" />
			{#each row.segments as segment, s (s)}
				{@const start = row.segments.slice(0, s).reduce((acc, p) => acc + p.value, 0)}
				<rect
					x={x(start)}
					y={y + BAR_Y}
					width={Math.max(0, x(start + segment.value) - x(start))}
					height={BAR_H}
					rx="3"
					fill="currentColor"
					opacity={s ? 0.45 : 1}
				/>
			{/each}
			{#if cap !== undefined && sum > cap}
				<!-- Break mark: the bar runs past the axis cap; valueText still shows the real value. -->
				<line
					x1={W - 14}
					y1={y + BAR_Y - 3}
					x2={W - 10}
					y2={y + BAR_Y + BAR_H + 3}
					stroke="var(--color-surface)"
					stroke-width="3"
				/>
				<line
					x1={W - 9}
					y1={y + BAR_Y - 3}
					x2={W - 5}
					y2={y + BAR_Y + BAR_H + 3}
					stroke="var(--color-surface)"
					stroke-width="3"
				/>
			{/if}
			{#if row.marker !== undefined}
				<line
					x1={x(row.marker)}
					x2={x(row.marker)}
					y1={y + BAR_Y - 5}
					y2={y + BAR_Y + BAR_H + 5}
					stroke="var(--color-fg)"
					stroke-width="2.5"
				/>
			{/if}
		</g>
	{/each}
</svg>
