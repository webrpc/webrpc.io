<script lang="ts">
	import { docsHref, languagesBoth, languagesClient } from './data';
	import { languageIcons } from './icons';

	// Each language chip opens its own generator page, e.g. C# -> generators/csharp.
	const generatorHref = (name: string) =>
		docsHref(`generators/${name.toLowerCase().replace('#', 'sharp')}`);

	const chip =
		'inline-flex min-h-11 items-center gap-2.5 rounded-[10px] border border-line-strong bg-surface px-4 text-[18px] font-medium text-fg hover:border-accent-strong';
</script>

<section class="mx-auto max-w-[1120px] px-6 pb-18">
	<div class="flex flex-col gap-4.5 border-y border-line py-7">
		<p class="m-0 text-[22px] font-medium text-fg">
			Servers and clients for the languages you ship
		</p>
		<div class="flex flex-wrap gap-x-10 gap-y-5">
			<div class="flex flex-col gap-2.5">
				<p class="m-0 text-[15px] text-muted">Server and client</p>
				<div class="flex flex-wrap gap-2.5">
					{#each languagesBoth as name (name)}
						<a href={generatorHref(name)} class={chip}>
							<svg
								aria-hidden="true"
								viewBox="0 0 24 24"
								width="22"
								height="22"
								fill="currentColor"
								class="shrink-0"
							>
								<path d={languageIcons[name]}></path>
							</svg>
							{name}
						</a>
					{/each}
				</div>
			</div>
			<div class="flex flex-col gap-2.5">
				<p class="m-0 text-[15px] text-muted">Client</p>
				<div class="flex flex-wrap gap-2.5">
					{#each languagesClient as name (name)}
						<a href={generatorHref(name)} class={chip}>
							<svg
								aria-hidden="true"
								viewBox="0 0 24 24"
								width="22"
								height="22"
								fill="currentColor"
								class="shrink-0"
							>
								<path d={languageIcons[name]}></path>
							</svg>
							{name}
						</a>
					{/each}
				</div>
			</div>
		</div>
		<div class="flex flex-wrap items-center gap-2.5">
			<a
				href={docsHref('generators/openapi')}
				class="inline-flex min-h-11 items-center rounded-[10px] border border-dashed border-muted px-4.5 text-[18px] font-medium text-fg hover:border-accent-strong"
			>
				OpenAPI
			</a>
			<span class="text-[16px] text-muted">
				for everything else. Or write your own generator: it is just a Go template, like a Helm
				chart.
			</span>
		</div>
		<p class="m-0 text-[16px] text-muted">In production since 2019 and growing every year.</p>
	</div>
</section>
