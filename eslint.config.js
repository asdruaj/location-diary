// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config')
const expoConfig = require('eslint-config-expo/flat')
const { neostandard } = require('neostandard/lib/main')

module.exports = defineConfig([
  ...neostandard(),
  expoConfig,
  {
    ignores: ['dist/*'],
  },
])
