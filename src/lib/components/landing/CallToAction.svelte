<script lang="ts">
	import { docsHref } from './data';
</script>

<section class="mx-auto max-w-[1120px] px-6 pt-18 pb-14">
	<div
		class="flex flex-wrap items-center justify-between gap-8 rounded-[20px] border border-line bg-surface px-6 py-14 sm:px-10"
	>
		<div class="min-w-0 flex-[1_1_380px]">
			<h2
				class="mt-0 mb-2.5 text-[clamp(30px,4vw,40px)] leading-[1.1] font-semibold tracking-[-0.01em] text-fg"
			>
				Never write an API client again<span class="text-accent">.</span>
			</h2>
			<p class="m-0 text-body">
				Five minutes from install to a typed call between a Go server and a browser.
			</p>
		</div>
		<div class="flex flex-wrap gap-3">
			<a
				href={docsHref('getting-started/quick-start')}
				class="inline-flex min-h-11 items-center rounded-[10px] bg-accent px-5.5 font-semibold text-ink hover:bg-accent-hover"
			>
				Get started
			</a>
			<a
				href="https://github.com/webrpc/webrpc"
				class="inline-flex min-h-11 items-center rounded-[10px] border border-line-strong px-5.5 text-fg hover:border-accent-strong"
			>
				Star on GitHub
			</a>
		</div>
	</div>
</section>
