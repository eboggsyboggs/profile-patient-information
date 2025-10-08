/* eslint-env node */
module.exports = {
  root: true,
  extends: ["@athena/eslint-config-spark", "plugin:vitest-globals/recommended"],
  env: {
    "vitest-globals/env": true,
  },
  ignorePatterns: ["dist"],
  overrides: [],
};
