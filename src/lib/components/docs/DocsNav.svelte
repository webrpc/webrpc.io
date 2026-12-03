<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type { DocGroup } from '#lib/docs/types.ts';
	import DocsSearch from '#lib/components/docs/DocsSearch.svelte';

	let { groups }: { groups: DocGroup[] } = $props();
</script>

<!-- On desktop only the page list scrolls, so the scrollbar starts below the search. -->
<div class="pb-7 lg:shrink-0 lg:pt-14">
	<DocsSearch />
</div>

<div class="lg:-ml-4 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:pb-14 lg:pl-4">
	{#each groups as group (group.slug)}
		<div class="mb-7">
			<h2 class="m-0 mb-1.5 text-[18px] font-semibold text-fg">{group.title}</h2>
			<ul class="flex flex-col">
				{#each group.pages as item (item.route)}
					<li>
						<a
							href={resolve('/docs/[...path]', { path: item.route })}
							aria-current={page.params.path === item.route ? 'page' : undefined}
							class="-ml-3 flex min-h-11 items-center rounded-lg px-3 text-muted no-underline hover:text-fg aria-[current=page]:bg-line/40 aria-[current=page]:font-medium aria-[current=page]:text-fg"
						>
							{item.title}
						</a>
					</li>
				{/each}
			</ul>
		</div>
	{/each}
</div>
