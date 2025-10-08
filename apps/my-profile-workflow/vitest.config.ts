import { defineConfig } from 'vitest/config';

export default defineConfig({
	test: {
		alias: {
			'@/': new URL('./src/', import.meta.url).pathname,
		},
		environment: 'jsdom',
		globals: true,
		setupFiles: ['./vitest.setup.ts'],
		coverage: {
			provider: 'istanbul',
			reporter: [
				['text'],
				['html'],
				[
					'json',
					{ file: './../../../.nyc_output/app-my-profile-workflow.json' },
				],
				['cobertura'],
			],
		},
	},
});
