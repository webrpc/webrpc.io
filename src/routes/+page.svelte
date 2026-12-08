<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import Agents from '#lib/components/landing/Agents.svelte';
	import CallToAction from '#lib/components/landing/CallToAction.svelte';
	import Compare from '#lib/components/landing/Compare.svelte';
	import Credits from '#lib/components/landing/Credits.svelte';
	import Errors from '#lib/components/landing/Errors.svelte';
	import Files from '#lib/components/landing/Files.svelte';
	import Generators from '#lib/components/landing/Generators.svelte';
	import Hero from '#lib/components/landing/Hero.svelte';
	import Languages from '#lib/components/landing/Languages.svelte';
	import Mount from '#lib/components/landing/Mount.svelte';
	import OpenApi from '#lib/components/landing/OpenApi.svelte';
	import Production from '#lib/components/landing/Production.svelte';
	import BackToTop from '#lib/components/landing/BackToTop.svelte';
	import Benchmarks from '#lib/components/landing/Benchmarks.svelte';
	import LanguageMatrix from '#lib/components/landing/LanguageMatrix.svelte';
	import Rest from '#lib/components/landing/Rest.svelte';
	import Ridl from '#lib/components/landing/Ridl.svelte';
	import SchemaTree from '#lib/components/landing/SchemaTree.svelte';
	import Streaming from '#lib/components/landing/Streaming.svelte';
	import { SITE_URL } from '#lib/site.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const organization = {
		'@context': 'https://schema.org',
		'@type': 'Organization',
		name: 'webrpc',
		url: SITE_URL,
		logo: `${SITE_URL}/icon-512.png`,
		description:
			'webrpc is an open-source, schema-first toolchain for web APIs. One schema file generates typed servers, typed clients and OpenAPI docs, all speaking plain JSON over HTTP. In production since 2019.',
		foundingDate: '2019',
		sameAs: ['https://github.com/webrpc', 'https://github.com/webrpc/webrpc'],
		member: {
			'@type': 'Person',
			name: 'Peter Kieltyka',
			url: 'https://github.com/pkieltyka'
		}
	};
	// Escape `<` so the JSON can never close the script tag early; the closing tag is split so
	// Svelte doesn't read it as the end of this block.
	const organizationJsonLd =
		'<script type="application/ld+json">' +
		JSON.stringify(organization).replace(/</g, '\\u003c') +
		'</' +
		'script>';
</script>

<svelte:head>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html organizationJsonLd}
</svelte:head>

<Seo
	title="webrpc"
	description="Write the schema. Generate the rest. Typed servers, typed clients, docs and OpenAPI from one schema, over plain JSON on HTTP."
/>

<Hero samples={data.samples} />
<Languages />
<Agents samples={data.samples} />
<Ridl samples={data.samples} />
<Streaming samples={data.samples} />
<Rest samples={data.samples} />
<Errors samples={data.samples} />
<Files samples={data.samples} />
<SchemaTree samples={data.samples} />
<OpenApi samples={data.samples} />
<Mount samples={data.samples} />
<Production samples={data.samples} />
<Generators samples={data.samples} />
<Compare />
<LanguageMatrix />
<Benchmarks />
<Credits />
<CallToAction />
<BackToTop />
