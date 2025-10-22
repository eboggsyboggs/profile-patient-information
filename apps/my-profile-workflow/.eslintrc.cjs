/* eslint-env node */
module.exports = {
	root: true,
	extends: ['@athena/eslint-config-spark', 'plugin:vitest-globals/recommended'],
	env: {
		'vitest-globals/env': true,
	},
	ignorePatterns: ['dist'],
	overrides: [],
	rules: {
		'import/order': 'off',
		noImplicitAny: 'off',
		noExplicitAny: 'off',
		'@typescript-eslint/no-explicit-any': 'off',
		'@typescript-eslint/no-implicit-any': 'off',
	},
};
