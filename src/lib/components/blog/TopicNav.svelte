<script lang="ts">
	import { resolve } from '$app/paths';

	let { tags, activeSlug }: { tags: { tag: string; slug: string }[]; activeSlug?: string } =
		$props();

	const chip = (active: boolean) => [
		'rounded-full border px-[18px] py-2.5 text-base',
		active ? 'border-fg bg-fg font-medium text-page' : 'border-line-strong text-fg'
	];
</script>

<nav aria-label="Topics" class="mb-12 flex flex-wrap gap-2">
	<a
		href={resolve('/blog')}
		aria-current={activeSlug ? undefined : 'page'}
		class={chip(!activeSlug)}
	>
		All
	</a>
	{#each tags as topic (topic.slug)}
		<a
			href={resolve('/blog/tag/[tag]', { tag: topic.slug })}
			aria-current={topic.slug === activeSlug ? 'page' : undefined}
			class={chip(topic.slug === activeSlug)}
		>
			{topic.tag}
		</a>
	{/each}
</nav>
