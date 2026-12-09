/** Site base path without a trailing slash, e.g. `/youtube`. */
const BASE = import.meta.env.BASE_URL.replace(/\/$/u, '');

/** Prefix a site-relative path with the configured `base`. */
export function withBase(path = '/'): string {
	return `${BASE}/${path.replace(/^\/+/u, '')}`;
}

/** Public href of a docs collection entry, e.g. `blog/foo/index` → `/youtube/blog/foo/`. */
export function getDocsEntryHref(entryId: string): string {
	const slug = entryId.replace(/\.(md|mdx)$/u, '').replace(/(^|\/)index$/u, '');
	return slug ? withBase(`${slug}/`) : withBase();
}

export function groupBy<T, K extends keyof T>(items: T[], key: K): Record<string, T[]> {
	return items.reduce<Record<string, T[]>>((result, item) => {
		const groupKey = String(item[key] ?? '');
		(result[groupKey] ??= []).push(item);
		return result;
	}, {});
}

const WORDS_PER_MINUTE = 200;

/** Estimated reading time in whole minutes. */
export function readingTime(text: string): number {
	const words = text.trim().split(/\s+/u).filter(Boolean).length;
	return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

/** Category tones from global.css, in display order. */
const TONES = ['green', 'teal', 'amber', 'plum', 'blue', 'red'] as const;

/** Tone classes for the n-th item; neighbours never share a colour. */
export function getToneClasses(index: number): string {
	return `tone-${TONES[index % TONES.length]} bg-(--tone-bg) text-(--tone-fg)`;
}
