import { toString } from 'hast-util-to-string';
import type { Element, Root as HastRoot } from 'hast';
import type { Root as MdastRoot } from 'mdast';
import rehypeShikiFromHighlighter from '@shikijs/rehype/core';
import type { Highlighter } from 'shiki';
import rehypeSlug from 'rehype-slug';
import rehypeStringify from 'rehype-stringify';
import remarkFrontmatter from 'remark-frontmatter';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified, type Plugin } from 'unified';
import { SKIP, visit } from 'unist-util-visit';
import type { Frontmatter, TocItem } from '#lib/blog/types.ts';
import { parseFrontmatter } from './frontmatter.ts';
import { getHighlighter, rehypeShikiOptions } from './highlight.ts';

declare module 'unified' {
	interface Data {
		yaml?: string;
		words?: number;
		toc?: TocItem[];
	}
}

type ProcessedData = { yaml?: string; words?: number; toc?: TocItem[] };

// Same icons as the landing page's copy button; CSS swaps them via the button's data-state.
type Shape = { tag: string; props: Record<string, string> };
const COPY_ICON: Shape[] = [
	{ tag: 'rect', props: { x: '9', y: '9', width: '13', height: '13', rx: '2' } },
	{ tag: 'path', props: { d: 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' } }
];
const COPIED_ICON: Shape[] = [{ tag: 'path', props: { d: 'M20 6 9 17l-5-5' } }];

function copyIcon(className: string, shapes: Shape[]) {
	return {
		type: 'element' as const,
		tagName: 'svg',
		properties: {
			className: [className],
			ariaHidden: 'true',
			viewBox: '0 0 24 24',
			width: '18',
			height: '18',
			fill: 'none',
			stroke: 'currentColor',
			strokeWidth: '2',
			strokeLinecap: 'round',
			strokeLinejoin: 'round'
		},
		children: shapes.map((shape) => ({
			type: 'element' as const,
			tagName: shape.tag,
			properties: shape.props,
			children: []
		}))
	};
}

export interface RenderedBody {
	/** Raw YAML between the `---` fences, for the caller's own schema. */
	yaml: string;
	html: string;
	toc: TocItem[];
	words: number;
}

export interface RenderedPost extends Omit<RenderedBody, 'yaml'> {
	frontmatter: Frontmatter;
}

export interface RenderOptions {
	/** Repo path used in error messages and to resolve co-located images. */
	file: string;
	/** Maps `/blog/<slug>/<name>` to the built asset URL. */
	images?: Record<string, string>;
}

const ALERT = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i;
const ALERT_LABELS: Record<string, string> = {
	note: 'Note',
	tip: 'Tip',
	important: 'Important',
	warning: 'Warning',
	caution: 'Caution'
};
const TITLE_META = /title="([^"]*)"/;
// Checked after stripping control characters, so `java\tscript:` cannot slip past.
const SAFE_URL = /^(https?:|mailto:|#|\/(?!\/))/i;

const remarkFrontmatterData: Plugin<[], MdastRoot> = () => (tree, file) => {
	const node = tree.children[0] as { type: string; value?: string } | undefined;
	if (node?.type !== 'yaml') throw new Error(`${file.path}: missing YAML frontmatter`);
	file.data.yaml = node.value ?? '';
	tree.children.shift();
};

const rehypeWordCount: Plugin<[], HastRoot> = () => (tree, file) => {
	file.data.words = toString(tree).split(/\s+/).filter(Boolean).length;
};

// Runs before Shiki, which rebuilds <pre> and drops its properties and fence meta.
const rehypeCodeFigure: Plugin<[], HastRoot> = () => (tree) => {
	visit(tree, 'element', (node: Element, index, parent) => {
		if (node.tagName !== 'pre' || !parent || index === undefined) return;
		const code = node.children.find(
			(c): c is Element => c.type === 'element' && c.tagName === 'code'
		);
		const meta = (code?.data as { meta?: string } | undefined)?.meta ?? '';
		const title = TITLE_META.exec(meta)?.[1];
		const caption: Element = {
			type: 'element',
			tagName: 'figcaption',
			properties: {},
			children: [
				...(title
					? [
							{
								type: 'element' as const,
								tagName: 'span',
								properties: {},
								children: [{ type: 'text' as const, value: title }]
							}
						]
					: []),
				{
					type: 'element',
					tagName: 'button',
					properties: {
						type: 'button',
						className: ['copy'],
						dataCopy: '',
						ariaLabel: 'Copy code',
						title: 'Copy'
					},
					children: [copyIcon('icon-copy', COPY_ICON), copyIcon('icon-copied', COPIED_ICON)]
				}
			]
		};
		parent.children[index] = {
			type: 'element',
			tagName: 'figure',
			properties: { className: ['code'] },
			children: [caption, node]
		};
		return SKIP;
	});
};

const rehypeImages =
	(images: Record<string, string>): Plugin<[], HastRoot> =>
	() =>
	(tree, file) => {
		// Images sit next to the Markdown file that references them.
		const dir = `/${String(file.path).replace(/\/[^/]*$/, '')}`;
		visit(tree, 'element', (node: Element) => {
			if (node.tagName !== 'img') return;
			node.properties.loading = 'lazy';
			node.properties.decoding = 'async';
			const src = String(node.properties.src ?? '');
			if (/^([a-z][a-z0-9+.-]*:|\/|#)/i.test(src)) return;
			const name = src.replace(/^\.\//, '');
			const url = name.includes('/') ? undefined : images[`${dir}/${name}`];
			if (!url) throw new Error(`${file.path}: image "${src}" not found next to the post`);
			node.properties.src = url;
		});
	};

const rehypeCallouts: Plugin<[], HastRoot> = () => (tree) => {
	visit(tree, 'element', (node: Element) => {
		if (node.tagName !== 'blockquote') return;
		const first = node.children.find((c): c is Element => c.type === 'element');
		const text = first?.tagName === 'p' ? first.children[0] : undefined;
		if (!first || text?.type !== 'text') return;
		const match = ALERT.exec(text.value);
		if (!match) return;
		const kind = match[1].toLowerCase();
		text.value = text.value.slice(match[0].length);
		if (text.value === '') first.children.shift();
		if (first.children.length === 0) node.children.splice(node.children.indexOf(first), 1);
		// A real text label, so the kind survives without CSS and for screen readers.
		node.children.unshift({
			type: 'element',
			tagName: 'p',
			properties: { className: ['callout-label'] },
			children: [{ type: 'text', value: ALERT_LABELS[kind] }]
		});
		node.tagName = 'div';
		node.properties = { className: ['callout', `callout-${kind}`], role: 'note' };
	});
};

// Drops any link or image target outside the allowlist, e.g. javascript: URLs.
const rehypeSafeUrls: Plugin<[], HastRoot> = () => (tree) => {
	visit(tree, 'element', (node: Element) => {
		const prop = node.tagName === 'a' ? 'href' : node.tagName === 'img' ? 'src' : undefined;
		if (!prop) return;
		const url = node.properties[prop];
		if (typeof url !== 'string') return;
		const normalized = [...url].filter((c) => c.charCodeAt(0) > 0x20 && c !== '\x7f').join('');
		if (!SAFE_URL.test(normalized) || normalized.includes('\\')) {
			delete node.properties[prop];
			return;
		}
		if (prop === 'href' && /^https?:/i.test(normalized)) node.properties.rel = ['noopener'];
	});
};

// Wraps each table so a wide table scrolls inside its own box, not the page.
const rehypeTables: Plugin<[], HastRoot> = () => (tree) => {
	visit(tree, 'element', (node: Element, index, parent) => {
		if (node.tagName !== 'table' || !parent || index === undefined) return;
		parent.children[index] = {
			type: 'element',
			tagName: 'div',
			properties: {
				className: ['table-scroll'],
				tabIndex: 0,
				role: 'region',
				'aria-label': 'Table'
			},
			children: [node]
		};
		return SKIP;
	});
};

const rehypeToc: Plugin<[], HastRoot> = () => (tree, file) => {
	const toc: TocItem[] = [];
	visit(tree, 'element', (node: Element) => {
		if (node.tagName !== 'h2' || typeof node.properties.id !== 'string') return;
		toc.push({ id: node.properties.id, text: toString(node).trim() });
	});
	file.data.toc = toc;
};

const makeProcessor = (images: Record<string, string>, highlighter: Highlighter) =>
	unified()
		.use(remarkParse)
		.use(remarkFrontmatter, ['yaml'])
		.use(remarkFrontmatterData)
		.use(remarkGfm)
		.use(remarkRehype)
		.use(rehypeWordCount)
		.use(rehypeSlug)
		.use(rehypeCodeFigure)
		.use(rehypeShikiFromHighlighter, highlighter, rehypeShikiOptions)
		.use(rehypeCallouts)
		.use(rehypeImages(images))
		.use(rehypeSafeUrls)
		.use(rehypeTables)
		.use(rehypeToc)
		.use(rehypeStringify);

const processors = new WeakMap<Record<string, string>, ReturnType<typeof makeProcessor>>();

/** Renders the body and returns the raw frontmatter, for loaders with their own schema. */
const NO_IMAGES: Record<string, string> = {};

export async function renderMarkdownBody(
	source: string,
	options: RenderOptions
): Promise<RenderedBody> {
	// A shared object keeps the per-images processor cache hit for image-less documents.
	const images = options.images ?? NO_IMAGES;
	let processor = processors.get(images);
	if (!processor) {
		processor = makeProcessor(images, await getHighlighter());
		processors.set(images, processor);
	}
	const result = await processor.process({ path: options.file, value: source });
	const data = result.data as ProcessedData;
	if (data.yaml === undefined) throw new Error(`${options.file}: missing frontmatter`);
	return {
		yaml: data.yaml,
		html: String(result),
		toc: data.toc ?? [],
		words: data.words ?? 0
	};
}

export async function renderMarkdown(
	source: string,
	options: RenderOptions
): Promise<RenderedPost> {
	const body = await renderMarkdownBody(source, options);
	return {
		frontmatter: parseFrontmatter(body.yaml, options.file),
		html: body.html,
		toc: body.toc,
		words: body.words
	};
}
