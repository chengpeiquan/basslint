# @bassist/lint-vite-plus

English | [简体中文](./README.zh-CN.md)

Use Basslint presets and project structure rules in Vite+ 1.11.1 or later in the 1.x series. Install at the workspace root:

```sh
npm install -D @bassist/lint-vite-plus
```

In the root `vite.config.ts`, wrap your existing `lint` object in `createLintConfig()`. Keep your `fmt` as is or use `createFmtConfig()` independently.

```ts
import { defineConfig } from 'vite-plus'
import { createFmtConfig, createLintConfig } from '@bassist/lint-vite-plus'

export default defineConfig({
  lint: createLintConfig({
    strict: true,
    rules: { 'typescript/no-floating-promises': 'error' },
  }),
  fmt: createFmtConfig({ printWidth: 100, semi: true }),
})
```

```sh
vp check
vp check --fix
```

- `base` and `structure` default to `true`. Structure checks are errors. `strict: true` requires `structure` and adds `bassist/layer-directory`. For scoped layering, enable that rule in an override with `excludeFiles: testFiles` (import `testFiles` from this package).
- `react` and `vitest` enable the corresponding built-in plugins on request. `options.typeAware` and `options.typeCheck` default to `true`. Setting `typeAware: false` also defaults `typeCheck` to `false`.
- Precedence: base, structure, readability, strict layering, project. `rules`, `categories`, `env` and `options` merge by key. Rule tuples replace earlier values. Plugins keep the first occurrence by name (JS plugins: name and specifier). Project overrides follow test exemptions. Other options pass through. Formatting options replace preset values by key.

## Readability

Set `readability: true` in `createLintConfig()` to expand long single-line `if` returns with `vp check --fix`. It defaults to `false` and works with or without structure checks. Both groups share one plugin. For example, to use only this preset:

```ts
createLintConfig({
  base: false,
  structure: false,
  readability: true,
  rules: { 'bassist/guard-clause-braces': ['error', { maxWidth: 72 }] },
})
```

`maxWidth` defaults to 60 columns including indentation. Only wider guards expand. Existing blocks stay intact. Native `curly: ['error', 'multi-line']` handles multiline statements. [Width and fix examples](https://github.com/chengpeiquan/basslint/tree/main/packages/lint#readability).

## Editor integration

Use the [official VS Code settings](https://viteplus.dev/guide/ide-integration) with Oxc as the only formatter and save fixer for each language. This package adds no CLI or native binaries. `vp check` uses Vite+ formatting and linting; Basslint's native duplicate-key checks, natural sorting and Markdown typography are exclusive to `@bassist/lint`.
