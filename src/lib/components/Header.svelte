<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import wordmark from '#lib/assets/webrpc-wordmark.svg';
	import { BLOG_ENABLED } from '#lib/site.ts';

	let { stars }: { stars: number } = $props();
	const starCount = $derived(stars.toLocaleString('en-US'));

	let open = $state(false);
	let toggle: HTMLButtonElement | undefined = $state();
	let header: HTMLElement | undefined = $state();

	const close = () => {
		open = false;
	};

	const dismiss = () => {
		close();
		toggle?.focus();
	};

	const backToTop = () => {
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
		dismiss();
	};

	// Locks the page behind the open menu; restored on close, including link taps.
	$effect(() => {
		if (!open) return;
		const { overflow } = document.documentElement.style;
		document.documentElement.style.overflow = 'hidden';
		return () => {
			document.documentElement.style.overflow = overflow;
		};
	});

	// Closes the menu if the viewport grows past the phone breakpoint while it is open.
	$effect(() => {
		const wide = window.matchMedia('(min-width: 40rem)');
		const onChange = () => {
			if (wide.matches) close();
		};
		wide.addEventListener('change', onChange);
		return () => wide.removeEventListener('change', onChange);
	});

	const onKeydown = (e: KeyboardEvent) => {
		if (!open) return;
		if (e.key === 'Escape') {
			dismiss();
			return;
		}
		if (e.key !== 'Tab' || !header) return;
		const items = [
			...header.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
		].filter((el) => el.getClientRects().length > 0);
		const first = items[0];
		const last = items.at(-1);
		if (!first || !last) return;
		const active = document.activeElement;
		if (!header.contains(active)) {
			e.preventDefault();
			(e.shiftKey ? last : first).focus();
		} else if (e.shiftKey && active === first) {
			e.preventDefault();
			last.focus();
		} else if (!e.shiftKey && active === last) {
			e.preventDefault();
			first.focus();
		}
	};

	// `route` is the path the link owns; hash-only links have none and are never "current".
	// On phones every link lives in the menu, so no item is hidden.
	const links = [
		{ href: resolve('/docs'), label: 'Docs', route: '/docs' },
		{ href: resolve('/#agents'), label: 'Agents' },
		{ href: resolve('/#generators'), label: 'Generators' },
		{ href: resolve('/#compare'), label: 'Compare' },
		{ href: resolve('/#benchmarks'), label: 'Benchmarks' },
		...(BLOG_ENABLED ? [{ href: resolve('/blog'), label: 'Blog', route: '/blog' }] : [])
	];

	const isCurrent = (route: string | undefined) =>
		route !== undefined &&
		(page.url.pathname === route || page.url.pathname.startsWith(`${route}/`));
</script>

<svelte:window onkeydown={onKeydown} />

{#if open}
	<button
		type="button"
		tabindex="-1"
		aria-hidden="true"
		onclick={dismiss}
		class="menu-fade fixed inset-0 z-20 bg-ink/40 sm:hidden"
	></button>
{/if}

<header
	bind:this={header}
	class="on-dark relative bg-ink text-mist max-sm:sticky max-sm:top-0 max-sm:z-30"
>
	<div class="mx-auto flex max-w-[1120px] flex-wrap items-center gap-x-6 gap-y-2 px-6 py-6">
		<a
			href={resolve('/')}
			aria-label="webrpc home"
			class="flex min-h-11 shrink-0 items-center rounded-md"
		>
			<img src={wordmark} alt="webrpc" height="26" class="h-[26px] w-auto" />
		</a>
		<button
			bind:this={toggle}
			type="button"
			aria-label={open ? 'Close menu' : 'Menu'}
			aria-expanded={open}
			aria-controls="site-menu"
			onclick={() => (open = !open)}
			class="ml-auto inline-flex min-h-11 min-w-11 items-center justify-center rounded-[10px] border border-ghost-line text-mist transition-[border-color] duration-[120ms] ease-out hover:border-accent focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none sm:hidden"
		>
			<svg
				viewBox="0 0 24 24"
				width="22"
				height="22"
				aria-hidden="true"
				class="fill-none stroke-current stroke-2"
			>
				{#if open}
					<path d="M6 6l12 12M18 6L6 18" stroke-linecap="round" />
				{:else}
					<path d="M4 7h16M4 12h16M4 17h16" stroke-linecap="round" />
				{/if}
			</svg>
		</button>
		<nav
			id="site-menu"
			aria-label="Main"
			class="flex flex-wrap items-center gap-x-7 gap-y-1 text-base max-sm:absolute max-sm:inset-x-0 max-sm:top-full max-sm:z-10 max-sm:flex-col max-sm:items-stretch max-sm:gap-0 max-sm:border-y max-sm:border-ghost-line max-sm:bg-ink max-sm:px-6 max-sm:pt-2 max-sm:pb-4 max-sm:shadow-[0_12px_24px_rgb(0_0_0/0.35)] sm:ml-auto {open
				? 'menu-fade'
				: 'max-sm:hidden'}"
		>
			{#each links as link (link.label)}
				<a
					href={link.href}
					onclick={close}
					aria-current={isCurrent(link.route) ? 'page' : undefined}
					class="group inline-flex min-h-11 items-center rounded-md px-2 text-mist"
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
				onclick={close}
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
			<button
				type="button"
				onclick={backToTop}
				class="inline-flex min-h-11 items-center rounded-md px-2 text-left text-mist sm:hidden"
			>
				Back to top
			</button>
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

	@keyframes menu-fade {
		from {
			opacity: 0;
		}
	}

	@media (prefers-reduced-motion: no-preference) {
		.menu-fade {
			animation: menu-fade 120ms ease-out;
		}
	}
</style>
