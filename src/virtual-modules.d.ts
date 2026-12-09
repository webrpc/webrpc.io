declare module 'virtual:git-lastmod' {
	/** Repo path -> ISO date of the last commit that touched it, read from git at build time. */
	const dates: Record<string, string>;
	export default dates;
}
