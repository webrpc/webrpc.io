import { highlightCode } from './highlight.ts';

/** Sample id (as components use it) -> file in components/landing/samples and its shiki language. */
export const LANDING_SAMPLES: Record<string, { file: string; lang: string }> = {
	'hero.ridl': { file: 'hero-api.ridl', lang: 'ridl' },
	'hero.go': { file: 'hero-server.go', lang: 'go' },
	'hero.rs': { file: 'hero-server.rs', lang: 'rust' },
	'hero.tsServer': { file: 'hero-server.ts', lang: 'typescript' },
	'hero.ts': { file: 'hero-client.ts', lang: 'typescript' },
	'hero.curl': { file: 'hero-curl.sh', lang: 'bash' },
	'schema.ridl': { file: 'schema-pet.ridl', lang: 'ridl' },
	'agents.diff': { file: 'agents-change.diff', lang: 'diff' },
	'agents.generated': { file: 'agents-generate.sh', lang: 'bash' },
	'streaming.schema': { file: 'streaming-watch.ridl', lang: 'ridl' },
	'streaming.ts': { file: 'streaming-client.ts', lang: 'typescript' },
	'streaming.tsServer': { file: 'streaming-server.ts', lang: 'typescript' },
	'streaming.goServer': { file: 'streaming-server.go', lang: 'go' },
	'streaming.goClient': { file: 'streaming-client.go', lang: 'go' },
	'streaming.rustServer': { file: 'streaming-server.rs', lang: 'rust' },
	'streaming.rustClient': { file: 'streaming-client.rs', lang: 'rust' },
	'streaming.cs': { file: 'streaming-client.cs', lang: 'csharp' },
	'rest.schema': { file: 'rest-api.ridl', lang: 'ridl' },
	'rest.calls': { file: 'rest-calls.sh', lang: 'bash' },
	'errors.schema': { file: 'errors-api.ridl', lang: 'ridl' },
	'errors.go': { file: 'errors-server.go', lang: 'go' },
	'errors.ts': { file: 'errors-client.ts', lang: 'typescript' },
	'errors.rs': { file: 'errors-client.rs', lang: 'rust' },
	'errors.wire': { file: 'errors-wire.http', lang: 'http' },
	'files.schema': { file: 'files-api.ridl', lang: 'ridl' },
	'files.browser': { file: 'files-client.ts', lang: 'typescript' },
	'files.goServer': { file: 'files-server.go', lang: 'go' },
	tree: { file: 'schema-tree.txt', lang: 'bash' },
	petsRidl: { file: 'service-pets.ridl', lang: 'ridl' },
	'openapi.ridl': { file: 'openapi-pet.ridl', lang: 'ridl' },
	'openapi.yaml': { file: 'openapi-petstore.yaml', lang: 'yaml' },
	'mount.chi': { file: 'mount-chi.go', lang: 'go' },
	'mount.std': { file: 'mount-std.go', lang: 'go' },
	'mount.axum': { file: 'mount-axum.rs', lang: 'rust' },
	'production.annotations': { file: 'production-annotations.ridl', lang: 'ridl' },
	'production.header': { file: 'production-header.http', lang: 'http' },
	'production.hooks': { file: 'production-hooks.go', lang: 'go' },
	generatorTemplate: { file: 'generator-template.md.tmpl', lang: 'plaintext' },
	generatorOutput: { file: 'generator-output.md', lang: 'markdown' },
	generatorCli: { file: 'generator-cli.sh', lang: 'bash' },
	timing: { file: 'generator-timing.sh', lang: 'bash' }
};

const SOURCES: Record<string, string> = import.meta.glob('../components/landing/samples/*', {
	query: '?raw',
	import: 'default',
	eager: true
});

/** Highlights every landing sample at build time. Output is static HTML, no shiki on the client. */
export async function highlightLandingSamples(): Promise<Record<string, string>> {
	const out: Record<string, string> = {};
	for (const [id, { file, lang }] of Object.entries(LANDING_SAMPLES)) {
		const source = SOURCES[`../components/landing/samples/${file}`];
		if (source === undefined) throw new Error(`missing landing sample file: ${file}`);
		out[id] = await highlightCode(source, lang);
	}
	return out;
}
