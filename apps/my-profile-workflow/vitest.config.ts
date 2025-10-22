import { defineConfig } from 'vitest/config';

export default defineConfig({
	test: {
		alias: {
			'@/': new URL('./src/', import.meta.url).pathname,
			'~i18n': new URL('./src/lang/i18n.ts', import.meta.url).pathname,
			'~lib': new URL('./src/lib', import.meta.url).pathname,
			'~mocks': new URL('./__mocks__', import.meta.url).pathname,
			'~mutations': new URL('./graphql/mutations', import.meta.url).pathname,
			'~providers': new URL('./src/components/providers', import.meta.url)
				.pathname,
			'~queries': new URL('./graphql/queries', import.meta.url).pathname,
			'~routes': new URL('./src/Routes.ts', import.meta.url).pathname,
			'~schema': new URL('./src/codegen/graphql-schema', import.meta.url)
				.pathname,
			'~shared': new URL('./src/components/shared', import.meta.url).pathname,
			'~types': new URL('./src/types', import.meta.url).pathname,
			'~workflows': new URL('./src/components/workflows', import.meta.url)
				.pathname,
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
