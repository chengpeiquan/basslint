# @bassist/lint-vite-plus

English | [简体中文](./README.zh-CN.md)

[Documentation](https://lint.chengpeiquan.com/guide/vite-plus/) · [Rule reference](https://lint.chengpeiquan.com/rules/)

Use Basslint presets in Vite+ `^1.11.1`. Install at the workspace root:

```sh
npm install -D @bassist/lint-vite-plus
```

In `vite.config.ts`:

```ts
import { defineConfig } from 'vite-plus'
import { createFmtConfig, createLintConfig } from '@bassist/lint-vite-plus'

export default defineConfig({
  lint: createLintConfig(),
  fmt: createFmtConfig(),
})
```

Run `vp check` to check the project or `vp check --fix` to apply fixes. Set `readability: true` in `createLintConfig()` to expand long early returns.

`createLintConfig()` enables type-aware rules and TypeScript diagnostics by default. Set `options.typeAware` or `options.typeCheck` to change them.

For JSON key checks and Markdown typography, use the [@bassist/lint CLI](https://lint.chengpeiquan.com/guide/).

For [Tailwind CSS](https://lint.chengpeiquan.com/guide/tailwindcss/), import `tailwindcss` from `@bassist/lint-vite-plus/tailwindcss`. Pass `tailwindConfig` for v3 (3.3.0+) or `entryPoint` for v4 (4.1.17+):

```ts
import { defineConfig } from 'vite-plus'
import { createFmtConfig, createLintConfig } from '@bassist/lint-vite-plus'
import { tailwindcss } from '@bassist/lint-vite-plus/tailwindcss'

const tw = tailwindcss({
  cwd: import.meta.dirname,
  tailwindConfig: './tailwind.config.ts',
  whitelist: ['app-shell', /^icon-/],
})

export default defineConfig({
  lint: createLintConfig({ ...tw.oxlint, rules: { ...tw.oxlint.rules } }),
  fmt: createFmtConfig(tw.oxfmt),
})
```

For v4 use `entryPoint: './src/styles/globals.css'` instead. Conflicts are checked on both versions; v3 checks each static string without the legacy ESLint plugin.
