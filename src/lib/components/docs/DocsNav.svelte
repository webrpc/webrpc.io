<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type { DocGroup } from '#lib/docs/types.ts';
	import DocsSearch from '#lib/components/docs/DocsSearch.svelte';

	let { groups }: { groups: DocGroup[] } = $props();
</script>

<!-- On desktop the search stays pinned at the top of the sticky sidebar. -->
<div class="pb-7 lg:sticky lg:top-0 lg:z-10 lg:bg-page lg:pt-14">
	<DocsSearch />
</div>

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
