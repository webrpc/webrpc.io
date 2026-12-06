import { transformerMetaHighlight, transformerNotationHighlight } from '@shikijs/transformers';
import { createHighlighter, type Highlighter, type LanguageRegistration } from 'shiki';
import ridlGrammar from '#lib/ridl/ridl.tmLanguage.json';

export const THEME = 'github-dark-default';

// Every fence language used in docs/blog and landing samples. Without these shiki falls back to plaintext.
const LANGS = [
	'go',
	'typescript',
	'javascript',
	'bash',
	'json',
	'http',
	'yaml',
	'diff',
	'csharp',
	'rust',
	'toml',
	'make',
	'lua',
	'markdown'
];

const transformers = [transformerNotationHighlight(), transformerMetaHighlight()];

let highlighter: Promise<Highlighter> | undefined;

/** The one shiki instance for the build. Vendored RIDL grammar: see src/lib/ridl/README.md. */
export const getHighlighter = (): Promise<Highlighter> => {
	highlighter ??= createHighlighter({
		themes: [THEME],
		langs: [{ ...ridlGrammar, name: 'ridl' } as LanguageRegistration, ...LANGS]
	});
	return highlighter;
};

/** Options for the rehype plugin that highlights markdown fences. */
export const rehypeShikiOptions = {
	theme: THEME,
	fallbackLanguage: 'plaintext',
	transformers
};

/** Highlights a whole file to a `<pre>` block. The pre keeps its colours via spans only. */
export const highlightCode = async (code: string, lang: string): Promise<string> => {
	const hl = await getHighlighter();
	return hl.codeToHtml(code, {
		lang,
		theme: THEME,
		transformers: [
			...transformers,
			{
				pre(node) {
					// The page panel supplies the background; keep the token colours only.
					delete node.properties.style;
				}
			}
		]
	});
};
