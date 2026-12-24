/* eslint-disable @typescript-eslint/naming-convention */
import { defineConfig, type OxlintConfig } from 'oxlint'

declare const process: { env: { TSRS_LINT_RUN_EXTERNAL_CODE?: string } }

// tsrs only runs the tsconfig's content mappers when this is set, and oxlint has
// no option for it. Its own `env` key declares globals, not process variables.
process.env.TSRS_LINT_RUN_EXTERNAL_CODE = '1'

// typeAware and typeCheck run on tsrs, picked up because it's installed:
// https://oxc.rs/blog/2026-11-17-faster-type-aware-linting-with-tsrs.html
const config: OxlintConfig = defineConfig({
  ignorePatterns: ['/node_modules', '/dist'],
  plugins: ['eslint', 'oxc', 'typescript', 'import', 'promise', 'unicorn'],
  categories: {
    correctness: 'error',
    nursery: 'error',
    pedantic: 'error',
    perf: 'error',
    restriction: 'error',
    style: 'error',
    suspicious: 'error',
  },
  options: {
    typeAware: true,
    typeCheck: true,
  },
  env: {
    builtin: true,
    browser: true,
  },

  rules: {
    'eslint/capitalized-comments': 'off',
    'eslint/curly': 'off',
    'eslint/func-style': ['error', 'declaration'],
    'eslint/id-length': 'off',
    'eslint/max-lines': 'off',
    'eslint/max-lines-per-function': 'off',
    'eslint/max-statements': 'off',
    'eslint/no-console': 'off',
    'eslint/no-continue': 'off',
    'eslint/no-inline-comments': 'off',
    'eslint/no-magic-numbers': 'off',
    'eslint/no-restricted-imports': ['error', { patterns: ['~/*', '@/*'] }],
    'eslint/no-ternary': 'off',
    'eslint/no-undefined': 'off',
    'eslint/no-void': 'off',
    'eslint/one-var': 'off',
    'eslint/sort-imports': 'off',
    'eslint/sort-keys': 'off',

    'import/consistent-type-specifier-style': 'off', // Conflicts with eslint/no-duplicate-imports
    'import/exports-last': 'off',
    'import/group-exports': 'off',
    'import/max-dependencies': 'off',
    'import/no-mutable-exports': 'off',
    'import/no-named-export': 'off',
    'import/no-relative-parent-imports': 'off',
    'import/no-unassigned-import': [
      'error',
      { allow: ['**/*.css', '**/fake-indexeddb/auto'] },
    ],
    'import/prefer-default-export': 'off', // Conflicts with import/no-default-export
    'import/unambiguous': 'off',

    'oxc/no-async-await': 'off', // Conflicts with eslint/require-await
    'oxc/no-optional-chaining': 'off',
    'oxc/no-rest-spread-properties': 'off',

    'typescript/array-type': ['error', { default: 'array-simple' }],
    'typescript/no-unsafe-type-assertion': 'off',
    'typescript/no-use-before-define': 'off',
    'typescript/prefer-readonly-parameter-types': 'off',

    'unicorn/filename-case': 'off',
    'unicorn/no-abusive-eslint-disable': 'off',
    'unicorn/no-array-for-each': 'off',
    'unicorn/no-array-reduce': 'off',
    'unicorn/no-null': 'off',
    'unicorn/no-useless-undefined': 'off',
  },

  overrides: [
    {
      files: ['*.config.ts'],
      rules: {
        'import/no-default-export': 'off',
      },
    },
    {
      files: ['**/*.svelte', '**/*.svelte.ts'],
      globals: {
        $derived: 'readonly',
        $state: 'readonly',
      },
    },
    {
      files: ['**/*.svelte'],
      globals: {
        $effect: 'readonly',
        $props: 'readonly',
      },
      rules: {
        // OxLint doesn't evaluate the HTML portion of Svelte files (yet).
        // As a result, a couple of linting rules won't work.

        // Variables defined in the TS portion but set in the HTML portion
        // (using bind:this) are seen as unassigned.
        'eslint/no-unassigned-vars': 'off',

        // OxLint wants to change "let" to "const", even though the variable
        // is being reassigned by Svelte's bind:value.
        'eslint/prefer-const': 'off',

        // A component imported for use as a type specifier in the TS portion
        // trips: "All imports in the declaration are only used as types."
        'typescript/consistent-type-imports': 'off',
      },
    },
  ],
})

export default config
