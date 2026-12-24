import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	plugins: [
		sveltekit({
			// Every page has `ssr = false`, so the site is a static single-page app.
			// This is the output directory that Cloudflare Pages expects.
			adapter: adapter({ pages: '.svelte-kit/cloudflare', fallback: 'index.html' }),
			preprocess: vitePreprocess()
		})
	],
	// Vitest would otherwise load the server build of Svelte.
	resolve: process.env.VITEST ? { conditions: ['browser'] } : undefined,
	test: {
		environment: 'jsdom',
		include: ['tests/**/*.test.js'],
		setupFiles: ['tests/setup.js'],
		restoreMocks: true,
		unstubGlobals: true
	}
});
