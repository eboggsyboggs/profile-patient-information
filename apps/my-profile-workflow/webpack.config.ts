import webpackBaseConfig, { Argv, Environment } from '@athena/pex-webpack';
import { merge } from 'webpack-merge';
/* eslint-disable @typescript-eslint/no-var-requires */
const path = require('path');

export default function webpackConfig(env: Environment, argv: Argv) {
	const defaultConfig = webpackBaseConfig(env, argv, {});
	const mergedConfig = merge(defaultConfig, {
		resolve: {
			alias: {
				'~i18n': path.resolve(__dirname, 'src/lang/i18n.ts'),
				'~lib': path.resolve(__dirname, 'src/lib'),
				'~mocks': path.resolve(__dirname, '__mocks__'),
				'~mutations': path.resolve(__dirname, 'graphql/mutations'),
				'~providers': path.resolve(__dirname, 'src/components/providers'),
				'~queries': path.resolve(__dirname, 'graphql/queries'),
				'~routes': path.resolve(__dirname, 'src/Routes.ts'),
				'~schema': path.resolve(__dirname, 'src/codegen/graphql-schema'),
				'~shared': path.resolve(__dirname, 'src/components/shared'),
				'~types': path.resolve(__dirname, 'src/types'),
				'~workflows': path.resolve(__dirname, 'src/components/workflows'),
			},
		},
		devServer: {
			port: 8080,
		},
	});

	return mergedConfig;
}
