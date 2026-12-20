import { sveltekit } from '@sveltejs/kit/vite';
import { content } from '@ogygia/content/vite';
import { ogygia } from 'ogygia/vite';
import { defineConfig } from 'vite';
import { themes } from './code-themes.js';
import { pairs } from './pairs.js';

export default defineConfig({
	// the bench charts and the version badge import JSON from packages/neosanitize
	server: { fs: { allow: ['..'] } },
	plugins: [
		pairs(),
		// page changes swap at once: the animated swap drew the old page shifted and a stray
		// sidebar marker in some browsers
		ogygia({ router: { viewTransitions: false } }),
		content({ markdown: { themes } }),
		sveltekit(),
	],
});
