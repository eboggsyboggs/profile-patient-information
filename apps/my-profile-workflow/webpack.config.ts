import webpackBaseConfig, { Environment, Argv } from '@athena/pex-webpack';
import { merge } from 'webpack-merge';

export default function webpackConfig(env: Environment, argv: Argv) {
	const defaultConfig = webpackBaseConfig(env, argv, {});

	const mergedConfig = merge(defaultConfig, {
		// Add your custom webpack configuration here.
		// See https://github.com/survivejs/webpack-merge for more merge examples
	});

	return mergedConfig;
}
