<script lang="ts" module>
	export type BarRow = {
		label: string;
		/** Full label for the SVG tooltip, when the visible label is shortened. */
		title?: string;
		own: boolean;
		segments: { value: number }[];
		flagged: boolean;
		valueText: string;
	};
</script>

<script lang="ts">
	let { rows, summary }: { rows: BarRow[]; summary: string } = $props();

	// The viewBox tracks the real width, so 1 unit is 1 CSS px and text never shrinks.
	let width = $state(520);

	const ROW = 62;
	const BAR_Y = 22;
	const BAR_H = 14;
	const VALUE_Y = 54;

	// Per-instance id: two charts on the page must not share a pattern id.
	const uid = $props.id();
	const total = (row: BarRow) => row.segments.reduce((sum, s) => sum + s.value, 0);
	const max = $derived(Math.max(1e-9, ...rows.map(total)));
	const x = (value: number) => (value / max) * width;
	const height = $derived(rows.length * ROW);
</script>

<div class="min-w-0" bind:clientWidth={width}>
	<svg
		viewBox="0 0 {width} {height}"
		class="block h-auto w-full overflow-visible"
		role="img"
		aria-label={summary}
	>
		{#each rows as row, i (row.label)}
			{@const y = i * ROW}
			<g class={row.own ? 'text-accent' : 'text-muted'}>
				{#if row.title}
					<title>{row.title}</title>
				{/if}
				{#if row.flagged}
					<!-- Hatch marks a flagged round; the valueText says so too, so color is not the only cue. -->
					<defs>
						<pattern
							id="{uid}-{i}"
							width="6"
							height="6"
							patternUnits="userSpaceOnUse"
							patternTransform="rotate(45)"
						>
							<rect width="3" height="6" fill="currentColor" />
						</pattern>
					</defs>
				{/if}
				<text x="0" y={y + 14} class="fill-fg text-[14px] {row.own ? 'font-semibold' : ''}">
					{row.label}
				</text>
				<rect x="0" y={y + BAR_Y} {width} height={BAR_H} rx="3" class="fill-line" />
				{#each row.segments as segment, s (s)}
					{@const start = row.segments.slice(0, s).reduce((acc, p) => acc + p.value, 0)}
					<rect
						x={x(start)}
						y={y + BAR_Y}
						width={Math.max(0, x(start + segment.value) - x(start))}
						height={BAR_H}
						rx="3"
						fill={row.flagged ? `url(#${uid}-${i})` : 'currentColor'}
						opacity={s ? 0.45 : 1}
					/>
				{/each}
				<text x="0" y={y + VALUE_Y} class="fill-body font-mono text-[13px] tabular-nums">
					{row.valueText}
				</text>
			</g>
		{/each}
	</svg>
</div>
