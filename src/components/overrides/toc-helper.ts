import type { MarkdownHeading } from 'astro';

export type TOCItem = MarkdownHeading & { subheadings: TOCItem[] };

/** Top-level depth of the table of contents; the page `<h1>` is the title, so start at `<h2>`. */
const ROOT_DEPTH = 2;

/** Turn Starlight's flat heading list into a nested tree. */
export function buildToc(headings: MarkdownHeading[]): TOCItem[] {
	const toc: TOCItem[] = [];
	const lastAtDepth = new Map<number, TOCItem>();

	for (const heading of headings) {
		const item: TOCItem = { ...heading, subheadings: [] };
		lastAtDepth.set(item.depth, item);
		if (item.depth === ROOT_DEPTH) toc.push(item);
		else lastAtDepth.get(item.depth - 1)?.subheadings.push(item);
	}
	return toc;
}
