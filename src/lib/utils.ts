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

/** Tailwind colour pairs for the project initials; full class names so Tailwind can detect them. */
const COLOR_CLASSES = [
	'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200',
	'bg-sky-100 text-sky-800 dark:bg-sky-900/60 dark:text-sky-200',
	'bg-orange-100 text-orange-800 dark:bg-orange-900/60 dark:text-orange-200',
	'bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-900/60 dark:text-fuchsia-200',
	'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200',
	'bg-teal-100 text-teal-800 dark:bg-teal-900/60 dark:text-teal-200',
] as const;

/** Colour classes for the n-th item; neighbours never share a colour. */
export function getColorClasses(index: number): string {
	return COLOR_CLASSES[index % COLOR_CLASSES.length];
}
