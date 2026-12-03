<script lang="ts">
	import mark from '#lib/assets/webrpc-mark.svg';
	import BraceText from '#lib/components/BraceText.svelte';
	import { docsHref } from './data';
	import { languageIcons } from './icons';

	// Each language chip opens its own generator page, e.g. C# -> generators/csharp.
	const generatorHref = (name: string) =>
		docsHref(`generators/${name.toLowerCase().replace('#', 'sharp')}`);

	const clients = ['Go', 'Python', 'TypeScript', 'JavaScript', 'Kotlin', 'Swift', 'Dart', 'C#'];
	const servers = ['Go', 'Python', 'TypeScript', 'JavaScript'];

	const chip =
		'flex min-h-11 box-border items-center gap-2.5 rounded-[10px] border border-line-strong bg-surface pr-3.5 pl-3 text-[17px] font-medium whitespace-nowrap text-fg hover:border-accent-strong';
	const chipSmall =
		'flex min-h-9 items-center rounded-[10px] border border-line-strong bg-surface px-3.5 text-[15px] whitespace-nowrap text-fg';
</script>

<section class="mx-auto max-w-[1120px] px-6 pb-4">
	<p class="m-0 mb-3.5 flex items-center gap-[0.3em] text-[17px] font-medium text-muted">
		In production since <BraceText class="font-semibold text-fg">2019</BraceText>
	</p>
	<div class="flex flex-col gap-4.5 border-y border-line py-7">
		<h2
			class="m-0 text-[clamp(30px,4vw,40px)] leading-[1.1] font-semibold tracking-[-0.01em] text-fg"
		>
			One schema, every language you ship
		</h2>

		<div class="flow">
			<div class="col-span-full flex flex-col items-center">
				<div class="relative flex text-[15px] whitespace-nowrap text-muted">
					<span class="absolute top-1/2 right-full mr-3 -translate-y-1/2 max-sm:hidden">
						One schema
					</span>
					<a
						href="#schema"
						class="flex min-h-11 items-center rounded-[10px] border border-line-strong bg-surface px-3.5 font-mono text-[15px] text-fg hover:border-accent-strong"
					>
						api.ridl
					</a>
					<span
						class="absolute top-1/2 left-full ml-3 -translate-y-1/2 text-[13px] text-muted max-sm:hidden"
					>
						or the same schema as JSON
					</span>
				</div>
				<div class="flow-stem"></div>
				<span
					class="inline-flex min-h-9 items-center rounded-full border border-accent px-4 font-mono text-[15px] text-accent-strong"
				>
					webrpc-gen
				</span>
				<div class="flow-stem"></div>
			</div>

			<div class="fan" aria-hidden="true">
				<b class="fan-l"></b>
				<b class="fan-r"></b>
			</div>

			<div class="flow-box">
				<p class="m-0 text-[15px] text-muted">
					<strong class="text-[17px] font-semibold text-fg">Clients</strong> &nbsp;browsers, mobile apps,
					other services
				</p>
				<div class="flow-grid">
					{#each clients as name (name)}
						<a href={generatorHref(name)} class={chip}>
							<svg
								aria-hidden="true"
								viewBox="0 0 24 24"
								width="20"
								height="20"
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

			<div class="flex flex-col items-center justify-center gap-[7px] text-[14px] text-muted">
				<span class="font-mono font-bold text-fg">GetPet()</span>
				<span class="font-mono">{'{ "id": 1 }'}</span>
				<div class="wire-line"><i></i></div>
				<span class="my-3 inline-flex items-center gap-2.5 font-mono whitespace-nowrap text-fg">
					<img src={mark} alt="" width="28" height="28" />
					JSON over HTTP
				</span>
				<div class="wire-line wire-in"><i></i></div>
				<span class="font-mono">{'{ "pet": {...} }'}</span>
			</div>

			<div class="flow-box">
				<p class="m-0 text-[15px] text-muted">
					<strong class="text-[17px] font-semibold text-fg">Servers</strong> &nbsp;on the HTTP router
					you already run
				</p>
				<div class="flow-grid">
					{#each servers as name (name)}
						<a href={generatorHref(name)} class={chip}>
							<svg
								aria-hidden="true"
								viewBox="0 0 24 24"
								width="20"
								height="20"
								fill="currentColor"
								class="shrink-0"
							>
								<path d={languageIcons[name]}></path>
							</svg>
							{name}
						</a>
					{/each}
				</div>
				<p class="m-0 mt-auto flex items-start gap-2.5 text-[15px] text-body">
					<svg
						aria-hidden="true"
						viewBox="0 0 24 24"
						width="18"
						height="18"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						class="mt-0.75 shrink-0 text-accent"
					>
						<path d="M17 2l4 4-4 4" />
						<path d="M3 11V9a3 3 0 0 1 3-3h15" />
						<path d="M7 22l-4-4 4-4" />
						<path d="M21 13v2a3 3 0 0 1-3 3H3" />
					</svg>
					<span>
						<strong class="font-semibold text-fg">Service to service too.</strong> A server calls the
						next one with the same generated client.
					</span>
				</p>
			</div>

			<div class="flow-box flow-docs">
				<p class="m-0 text-[15px] text-muted">
					<a
						href={docsHref('generators/openapi')}
						class="text-[17px] font-semibold text-fg hover:text-accent-strong"
					>
						OpenAPI docs
					</a> &nbsp;generated from the same schema
				</p>
				<div class="flex flex-wrap gap-2.5 sm:ml-auto">
					<span class={chipSmall}>Swagger UI</span>
					<span class={chipSmall}>Redoc</span>
					<span class={chipSmall}>API gateways</span>
					<span class={chipSmall}>Any other language</span>
				</div>
			</div>
		</div>

		<p class="m-0 text-[16px] text-muted">
			Need another target? Write your own generator: it is just a Go template, like a Helm chart.
		</p>
	</div>
</section>

<style>
	.flow {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 210px minmax(0, 1fr);
		column-gap: 24px;
	}

	.flow-stem {
		width: 1px;
		height: 28px;
		background: var(--color-line-strong);
	}

	/* Fan from api.ridl down to both boxes; the 258px is the middle column plus its gaps. */
	.fan {
		grid-column: 1 / -1;
		position: relative;
		height: 36px;
		margin: 0 calc((100% - 258px) / 4) 12px;
		border: 1px solid var(--color-line-strong);
		border-bottom: 0;
		border-radius: 10px 10px 0 0;
	}

	.fan b {
		position: absolute;
		bottom: -7px;
		border-top: 7px solid var(--color-muted);
		border-left: 5px solid transparent;
		border-right: 5px solid transparent;
	}

	.fan-l {
		left: -5.5px;
	}

	.fan-r {
		right: -5.5px;
	}

	.flow-box {
		display: flex;
		flex-direction: column;
		gap: 14px;
		min-width: 0;
		box-sizing: border-box;
		border: 1px solid var(--color-line);
		border-radius: 16px;
		padding: 18px 20px;
	}

	.flow-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(9.5rem, 1fr));
		gap: 10px;
	}

	.flow-docs {
		grid-column: 1 / -1;
		margin-top: 16px;
		flex-direction: row;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px 20px;
		padding: 14px 20px;
		border-style: dashed;
		border-color: var(--color-line-strong);
	}

	.wire-line {
		position: relative;
		width: 100%;
		height: 10px;
	}

	.wire-line::before {
		content: '';
		position: absolute;
		left: 0;
		right: 8px;
		top: 4.5px;
		height: 1px;
		background: var(--color-line-strong);
	}

	.wire-line::after {
		content: '';
		position: absolute;
		right: 0;
		top: 0;
		border-left: 8px solid var(--color-muted);
		border-top: 5px solid transparent;
		border-bottom: 5px solid transparent;
	}

	.wire-in {
		transform: scaleX(-1);
	}

	/* One honest round trip: the request crosses, then the response comes back, never both at once. */
	.wire-line i {
		position: absolute;
		top: 2px;
		left: 0;
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--color-accent);
		opacity: 0;
		animation: wire-request 4s linear infinite;
	}

	.wire-in i {
		animation-name: wire-response;
	}

	@keyframes wire-request {
		0% {
			left: 0;
			opacity: 0;
		}
		3%,
		42% {
			opacity: 1;
		}
		45%,
		100% {
			left: calc(100% - 16px);
			opacity: 0;
		}
	}

	/* Starts the moment the request lands: the server answers at once. */
	@keyframes wire-response {
		0%,
		45% {
			left: 0;
			opacity: 0;
		}
		48%,
		87% {
			opacity: 1;
		}
		90%,
		100% {
			left: calc(100% - 16px);
			opacity: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.wire-line i {
			animation: none;
			opacity: 0;
		}
	}

	@media (max-width: 820px) {
		.flow {
			grid-template-columns: minmax(0, 1fr);
			row-gap: 20px;
		}

		.fan {
			display: none;
		}
	}
</style>
