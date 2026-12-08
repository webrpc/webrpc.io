<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import wordmark from '#lib/assets/webrpc-wordmark.svg';
	import { BLOG_ENABLED } from '#lib/site.ts';

	let { stars }: { stars: number } = $props();
	const starCount = $derived(stars.toLocaleString('en-US'));

	// `route` is the path the link owns; hash-only links have none and are never "current".
	// Landing sections hide on phones; the docs header keeps only Docs and GitHub.
	const links = [
		{ href: resolve('/docs'), label: 'Docs', route: '/docs' },
		{ href: resolve('/#agents'), label: 'Agents', phoneHidden: true },
		{ href: resolve('/#generators'), label: 'Generators', phoneHidden: true },
		{ href: resolve('/#compare'), label: 'Compare', phoneHidden: true },
		{ href: resolve('/#benchmarks'), label: 'Benchmarks in the browser', phoneHidden: true },
		...(BLOG_ENABLED ? [{ href: resolve('/blog'), label: 'Blog', route: '/blog' }] : [])
	];

	const isCurrent = (route: string | undefined) =>
		route !== undefined &&
		(page.url.pathname === route || page.url.pathname.startsWith(`${route}/`));
</script>

<header class="on-dark bg-ink text-mist">
	<div class="mx-auto flex max-w-[1120px] flex-wrap items-center gap-x-6 gap-y-2 px-6 py-6">
		<a
			href={resolve('/')}
			aria-label="webrpc home"
			class="flex min-h-11 shrink-0 items-center rounded-md"
		>
			<img src={wordmark} alt="webrpc" height="26" class="h-[26px] w-auto" />
		</a>
		<nav aria-label="Main" class="ml-auto flex flex-wrap items-center gap-x-7 gap-y-1 text-base">
			{#each links as link (link.label)}
				<a
					href={link.href}
					aria-current={isCurrent(link.route) ? 'page' : undefined}
					class="group inline-flex min-h-11 items-center rounded-md px-2 text-mist {link.phoneHidden
						? 'max-sm:hidden'
						: ''}"
				>
					<span class="relative">
						<span aria-hidden="true" class="nav-brace right-full mr-[0.1em]">
							{'{'}
						</span>{link.label}<span aria-hidden="true" class="nav-brace left-full ml-[0.1em]">
							}<i class="nav-dot"></i>
						</span>
					</span>
				</a>
			{/each}
			<a
				href="https://github.com/webrpc/webrpc"
				aria-label="GitHub, {starCount} stars"
				class="group inline-flex min-h-11 items-center gap-2.5 rounded-[10px] border border-ghost-line px-4 py-2 text-mist transition-[border-color,color] duration-[120ms] ease-out hover:border-accent focus-visible:border-accent motion-reduce:transition-none"
			>
				GitHub
				<span
					aria-hidden="true"
					class="inline-flex items-center gap-1.5 border-l border-ghost-line pl-2.5 text-[15px] text-on-dark-body transition-colors duration-[120ms] ease-out group-hover:text-mist group-focus-visible:text-mist motion-reduce:transition-none"
				>
					<svg viewBox="0 0 24 24" width="15" height="15" class="fill-accent">
						<path
							d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z"
						/>
					</svg>
					{starCount}
				</span>
			</a>
		</nav>
	</div>
</header>

<style>
	/* Braces always exist outside the text box, so showing them never moves a nav item. */
	.nav-brace {
		position: absolute;
		bottom: 0;
		font-family: var(--font-mono);
		font-weight: 700;
		white-space: nowrap;
		color: var(--color-mist);
		opacity: 0;
		transition: opacity 120ms ease-out;
		pointer-events: none;
	}

	.nav-dot {
		display: inline-block;
		width: 0.22em;
		height: 0.22em;
		margin-left: 0.03em;
		/* JetBrains Mono Bold's } reaches 0.11em below the baseline; the dot's bottom matches it. */
		vertical-align: -0.11em;
		border-radius: 50%;
		background: var(--color-accent);
	}

	a[aria-current='page'] .nav-brace,
	a:focus-visible .nav-brace {
		opacity: 1;
	}

	/* Touch devices: no hover braces, so a tap never flashes them. */
	@media (hover: hover) {
		a:hover .nav-brace {
			opacity: 1;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.nav-brace {
			transition: none;
		}
	}
</style>
