<script lang="ts">
	import { charts } from './data';
	import { barWidth } from './bars';
</script>

<section id="benchmarks" class="mx-auto flex max-w-[1120px] flex-col gap-7 px-6 py-14">
	<div class="flex max-w-[760px] flex-col gap-4">
		<h2
			class="m-0 flex flex-wrap items-center gap-x-3 gap-y-2 text-[clamp(30px,4vw,40px)] leading-[1.1] font-semibold tracking-[-0.01em] text-fg"
		>
			Benchmarks
			<span
				class="rounded-full border border-dashed border-muted px-2.5 py-0.5 text-[13px] font-medium whitespace-nowrap text-fg"
			>
				Placeholder data
			</span>
		</h2>
		<p class="m-0 text-body">
			Same service, same machine, same payload: a list of 50 users. We publish where webrpc wins and
			where it does not.
		</p>
	</div>
	<div class="grid grid-cols-[repeat(auto-fit,minmax(min(320px,100%),1fr))] gap-5">
		{#each charts as chart (chart.title)}
			<figure
				class="m-0 flex min-w-0 flex-col gap-3.5 rounded-2xl border border-line bg-surface p-5.5"
			>
				<figcaption class="flex flex-col gap-0.5">
					<strong class="text-[18px] font-semibold">{chart.title}</strong>
					<span class="text-[14px] text-muted">{chart.sub}</span>
				</figcaption>
				{#each chart.bars as bar (bar.label)}
					<div class="flex flex-col gap-1.5">
						<div class="flex justify-between gap-3 text-[14px]">
							<span class="text-body">{bar.label}</span>
							<span class="font-mono">{bar.value}</span>
						</div>
						<div class="h-2.5 rounded-[3px] bg-line">
							<div
								class="h-2.5 rounded-[3px] {bar.own ? 'bg-accent' : 'bg-[#8c8173]'}"
								style="width: {barWidth(chart, bar)}%"
							></div>
						</div>
					</div>
				{/each}
			</figure>
		{/each}
	</div>
	<p class="m-0 text-[15px] text-muted">Method, hardware and harness: [LINK TO BENCHMARK REPO]</p>
</section>
