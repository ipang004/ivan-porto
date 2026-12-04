export interface StickerColor {
	bg: string;
	fg: string;
}

const DEFAULT_COLOR: StickerColor = {
	bg: '#111114',
	fg: '#ffffff'
};

export const TECH_COLORS: Record<string, StickerColor> = {
	sveltekit: { bg: '#ff3e00', fg: '#ffffff' },
	svelte: { bg: '#ff3e00', fg: '#ffffff' },
	typescript: { bg: '#3178c6', fg: '#ffffff' },
	ts: { bg: '#3178c6', fg: '#ffffff' },
	'tailwind css': { bg: '#06b6d4', fg: '#07242b' },
	tailwind: { bg: '#06b6d4', fg: '#07242b' },
	vite: { bg: '#111114', fg: '#ffffff' },
	html5: { bg: '#e34f26', fg: '#ffffff' },
	html: { bg: '#e34f26', fg: '#ffffff' },
	css3: { bg: '#1572b6', fg: '#ffffff' },
	css: { bg: '#1572b6', fg: '#ffffff' },
	javascript: { bg: '#f7df1e', fg: '#111114' },
	js: { bg: '#f7df1e', fg: '#111114' },
	php: { bg: '#777bb4', fg: '#ffffff' },
	laravel: { bg: '#ff2d20', fg: '#ffffff' },
	'node.js': { bg: '#339933', fg: '#ffffff' },
	nodejs: { bg: '#339933', fg: '#ffffff' },
	mysql: { bg: '#00758f', fg: '#ffffff' },
	git: { bg: '#f05032', fg: '#ffffff' },
	github: { bg: '#111114', fg: '#ffffff' },
	pnpm: { bg: '#f69220', fg: '#111114' },
	'vs code': { bg: '#007acc', fg: '#ffffff' },
	vscode: { bg: '#007acc', fg: '#ffffff' },
	postman: { bg: '#ff6c37', fg: '#ffffff' },
	vercel: { bg: '#111114', fg: '#ffffff' },
	wordpress: { bg: '#21759b', fg: '#ffffff' },
	lime: { bg: '#d7ff3f', fg: '#111114' },
	white: { bg: '#ffffff', fg: '#111114' },
	accent: { bg: '#4f3cf0', fg: '#ffffff' }
};

export function getTechColor(nameOrSlug: string): StickerColor {
	const key = nameOrSlug.trim().toLowerCase();
	return TECH_COLORS[key] ?? DEFAULT_COLOR;
}
