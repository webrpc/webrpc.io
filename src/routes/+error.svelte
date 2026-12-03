<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import mark from '#lib/assets/webrpc-mark.svg';
</script>

<svelte:head>
	<title>{page.status} — webrpc</title>
</svelte:head>

<section class="mx-auto flex max-w-[1200px] flex-col items-start gap-5 px-6 pt-26 pb-26">
	<img src={mark} alt="" width="44" height="44" />
	<p class="font-mono text-sm text-accent-strong">{page.status}</p>
	<h1 class="text-[clamp(36px,5vw,60px)] leading-[1.05] font-bold tracking-[-0.03em]">
		{page.error?.message ?? 'Something went wrong'}
	</h1>
	<p class="max-w-[560px] text-body">
		{page.status === 404
			? 'The page you are looking for does not exist or has moved.'
			: 'Try again in a moment, or go back to the home page.'}
	</p>
	<a
		href={resolve('/')}
		class="mt-2 inline-flex min-h-11 items-center rounded-xl bg-accent px-6 py-3.5 font-semibold text-ink"
	>
		Back to home
	</a>
</section>
