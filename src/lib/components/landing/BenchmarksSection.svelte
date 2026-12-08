<script lang="ts">
	import Benchmarks from './Benchmarks.svelte';
	import LanguageMatrix from './LanguageMatrix.svelte';
</script>

<section id="benchmarks" class="mx-auto flex max-w-[1120px] flex-col gap-14 px-6 py-14">
	<div class="flex max-w-[760px] flex-col gap-4">
		<h2
			class="m-0 text-[clamp(30px,4vw,40px)] leading-[1.1] font-semibold tracking-[-0.01em] text-fg"
		>
			Benchmarks
		</h2>
		<p class="m-0 text-pretty text-body">
			Every test makes the same API call, GetTimeline. It sends 1.2&nbsp;KB of JSON and gets back a
			social feed of 20 posts: 13.9&nbsp;KB&nbsp;of&nbsp;JSON.
		</p>
	</div>
	<LanguageMatrix />
	<Benchmarks />
</section>
