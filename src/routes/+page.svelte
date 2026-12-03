<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import Agents from '#lib/components/landing/Agents.svelte';
	import CallToAction from '#lib/components/landing/CallToAction.svelte';
	import Benchmarks from '#lib/components/landing/Benchmarks.svelte';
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
	import Rest from '#lib/components/landing/Rest.svelte';
	import Ridl from '#lib/components/landing/Ridl.svelte';
	import SchemaTree from '#lib/components/landing/SchemaTree.svelte';
	import Streaming from '#lib/components/landing/Streaming.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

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
<Benchmarks />
<Credits />
<CallToAction />
<BackToTop />
