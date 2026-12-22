import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	plugins: [sveltekit()],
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
