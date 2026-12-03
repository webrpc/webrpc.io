<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { docsHref } from '#lib/components/landing/data.ts';

	const notFound = $derived(page.status === 404);
	// The exact error a generated webrpc Go server sends in the same situation.
	const wire = $derived(
		notFound
			? {
					status: '404 Not Found',
					name: 'WebrpcBadRoute',
					code: -2,
					msg: 'bad route',
					cause: `no webrpc method defined for path ${page.url.pathname}`,
					http: 404
				}
			: page.status >= 500
				? {
						status: '500 Internal Server Error',
						name: 'WebrpcInternalError',
						code: -7,
						msg: 'internal error',
						cause: '',
						http: 500
					}
				: undefined
	);

	const escape = (text: string) =>
		text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
	const str = (text: string) => `<span class="text-code-string">"${escape(text)}"</span>`;
	// Built as HTML because formatters reflow template markup inside <pre>; the path is escaped.
	const wireHtml = $derived.by(() => {
		if (!wire) return '';
		const fields = [
			[str('error'), str(wire.name)],
			[str('code'), String(wire.code)],
			[str('msg'), str(wire.msg)],
			...(wire.cause ? [[str('cause'), str(wire.cause)]] : []),
			[str('status'), String(wire.http)]
		];
		const body = fields.map(([k, v]) => `  ${k}: ${v}`).join(',\n');
		return `HTTP/1.1 ${wire.status}\nContent-Type: application/json\n\n{\n${body}\n}`;
	});
</script>

<svelte:head>
	<title>{page.status} — webrpc</title>
</svelte:head>

<section
	class="mx-auto flex max-w-[1120px] flex-wrap items-center gap-x-16 gap-y-12 px-6 pt-22 pb-24"
>
	<div class="flex min-w-0 flex-[1_1_420px] flex-col items-start gap-5">
		<h1
			class="m-0 font-mono text-[clamp(72px,10vw,128px)] leading-none font-bold tracking-[-0.04em] whitespace-nowrap text-fg"
			aria-label={String(page.status)}
		>
			{'{'}<span class="px-[0.04em] font-medium text-body">{page.status}</span>}<span
				class="ml-[0.03em] inline-block size-[0.17em] rounded-full bg-accent"
			></span>
		</h1>
		<p class="m-0 text-[26px] font-medium text-fg">
			{notFound ? 'Not found' : (page.error?.message ?? 'Something went wrong')}
		</p>
		<p class="m-0 max-w-[440px] text-body">
			{notFound
				? 'No page is defined for this path. It may have moved when the docs were reorganised.'
				: 'Something broke on our side. Try again in a moment.'}
		</p>
		<div class="mt-2 flex flex-wrap items-center gap-x-6 gap-y-3">
			<a
				href={resolve('/')}
				class="inline-flex min-h-11 items-center rounded-[10px] bg-accent px-5.5 font-semibold text-ink hover:bg-accent-hover"
			>
				Back to home
			</a>
			<a href={resolve('/docs')} class="py-2.5 font-medium text-accent-strong hover:underline">
				Read the docs →
			</a>
		</div>
	</div>

	{#if wire}
		<div
			class="min-w-0 flex-[1_1_400px] overflow-hidden rounded-2xl border border-panel-line bg-panel sm:max-w-[520px]"
		>
			<p class="m-0 border-b border-panel-line px-4.5 py-2.5 text-[13px] text-on-dark-muted">
				What a webrpc server says {notFound ? 'to an unknown path' : 'when it fails'}
			</p>
			<!-- eslint-disable svelte/no-at-html-tags -- every value is escaped by str() -->
			<pre
				class="m-0 overflow-x-auto px-5 py-4.5 font-mono text-[14px] leading-[1.7] whitespace-pre text-code-fg">{@html wireHtml}</pre>
			<!-- eslint-enable svelte/no-at-html-tags -->
			<p class="m-0 border-t border-panel-line px-5 py-3 text-[15px] text-on-dark-muted">
				Every error is typed, this one included.
				<a href={docsHref('schema/errors')} class="text-accent hover:underline">Errors →</a>
			</p>
		</div>
	{/if}
</section>
