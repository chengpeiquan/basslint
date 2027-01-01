# @bassist/lint

[![npm version](https://img.shields.io/npm/v/@bassist/lint?color=f43f5e&label=npm)](https://www.npmjs.com/package/@bassist/lint)
[![npm downloads](https://img.shields.io/npm/dy/@bassist/lint?color=f43f5e&label=downloads)](https://www.npmjs.com/package/@bassist/lint)
[![Docs and demos](https://img.shields.io/static/v1?label=&message=docs%20%26%20demos&color=f43f5e)](https://github.com/chengpeiquan/basslint/tree/main/packages/lint)
[![GitHub stars](https://img.shields.io/github/stars/chengpeiquan/basslint?style=social)](https://github.com/chengpeiquan/basslint)

English | [简体中文](./README.zh-CN.md)

`basslint` checks JavaScript and TypeScript with Oxlint and Oxfmt, sorts JSON and JSONC keys in natural order, and checks Markdown typography with AutoCorrect. Run `basslint` to review findings or `basslint --fix` to apply fixes.

In Chinese blog posts or READMEs, `basslint --fix` adds spaces around English words and numbers and fixes punctuation:

| Before | After |
| --- | --- |
| `这个项目用Rust写了3个工具,其中一个叫basslint。` | `这个项目用 Rust 写了 3 个工具，其中一个叫 basslint。` |

## Choosing a Tool

| Use Case | Recommended Tool |
| --- | --- |
| TypeScript project with Chinese documentation and translation files | **Basslint** runs type-aware linting, checks CJK typography, and sorts nested translation keys (`item2` before `item10`) in one command. |
| Code quality and consistent formatting across JS/TS, CSS, JSON, and Markdown | **Biome** covers these formats, including Markdown lists and code fences. [Language support](https://biomejs.dev/internals/language-support/) |
| JS/TS project maintaining custom Oxlint and Oxfmt configs | Use **Oxlint and Oxfmt** directly. [Oxlint](https://oxc.rs/docs/guide/usage/linter) · [Oxfmt](https://oxc.rs/docs/guide/usage/formatter) |
| Documentation project with an existing code formatter needing CJK spacing and punctuation checks | Use **AutoCorrect** directly; Basslint uses the same engine for Markdown. [AutoCorrect](https://github.com/huacnlee/autocorrect) |

## Vite+

For presets and structure checks in `vp check`, install [@bassist/lint-vite-plus](https://github.com/chengpeiquan/basslint/tree/main/packages/lint-vite-plus) instead. It uses the project's Vite+ toolchain without adding a CLI.

## Standalone Install

Requires Node.js `^20.19.0 || >=22.12.0`. Oxlint, Oxfmt, `oxlint-tsgolint`, and the native Rust binary (with AutoCorrect built in) are all bundled, so no extra dependencies are needed.

```sh
npm install -D @bassist/lint
```

To add editable Oxlint and Oxfmt configs, run this from the project root. The template requires `@bassist/lint` 0.2.0 or later and enables [project structure rules](#project-structure-rules) as errors. On Node.js 20.19 or 22.12–22.17, rename both generated `.mts` files to `.mjs` before running `basslint`.

```sh
npm create preset@latest -- apply . --from https://raw.githubusercontent.com/chengpeiquan/basslint/main/packages/lint/preset.json
npx basslint
```

Install the [Oxc VS Code extension](https://marketplace.visualstudio.com/items?itemName=oxc.oxc-vscode). The template selects Oxfmt for whole-file formatting on save for JS, JSX, TS, TSX, JSON, JSONC, and Markdown and enables Oxlint save fixes. Other languages keep their formatter. Run `npx basslint --fix` for natural JSON key sorting and Markdown typography; these native checks run in the CLI.

**Already have workspace settings?** At the `apply` prompt, choose **Merge objects** to switch the listed languages to Oxc while keeping unrelated keys and comments, or **Keep existing file** to leave your settings alone. To install only the editor settings, append `--include .vscode/settings.json`. Use `--dry-run` to preview without writing.

The preset leaves `package.json` unchanged. Optionally add lint scripts under available names:

```json
{
  "scripts": {
    "lint": "basslint",
    "lint:fix": "basslint --fix"
  }
}
```

## Usage

```sh
npm run lint                         # Check the current directory
npm run lint -- src README.md        # Check selected paths
npm run lint:fix                     # Fix all supported files
npm run lint -- --fix messages.jsonc # Fix selected files
npm run lint -- --no-type-aware src  # Skip type-aware rules for this run
```

### CLI Options

```text
basslint [--fix] [--content-only | --type-aware | --no-type-aware] [file or directory ...]
```

| Option | Description |
| --- | --- |
| `--fix` | Apply fixes in place (runs Oxlint `--fix`, then Oxfmt `--write`, then the native JSON/Markdown fixer). |
| `--content-only` | Check only JSON, JSONC, and Markdown. Skip JS/TS and type checking. Accepts paths, e.g. `npx basslint --content-only --fix README.md locales/`. |
| `--type-aware` | Force-enable Oxlint type-aware linting for this run, overriding project config. |
| `--no-type-aware` | Disable Oxlint type-aware linting for this run, overriding project config. |
| `-h`, `--help` | Show CLI usage. |

Exit codes: `0` when all checks pass, `1` when lint or format issues are reported, and `2` on invalid arguments or runtime errors.

## What Gets Checked

| Files | Checks and Fixes |
| --- | --- |
| `.js`, `.jsx`, `.ts`, `.tsx`, `.mjs`, `.mts`, `.cjs`, `.cts` | [Oxlint](https://oxc.rs/docs/guide/usage/linter) checks code, then [Oxfmt](https://oxc.rs/docs/guide/usage/formatter) checks formatting. `--fix` applies fixes in the same order. |
| `.json`, `.jsonc` | The built-in Rust checker reports duplicate keys and sorts object keys recursively in natural order (`item2` before `item10`). Array order is preserved, and `package.json` is skipped. |
| `.md`, `.markdown` | [AutoCorrect](https://github.com/huacnlee/autocorrect) checks CJK typography, including spacing around Latin words and numbers. In Markdown mode, AutoCorrect may also edit strings inside JavaScript code fences. |

When sorting JSONC, standalone `//` comments immediately above a key move with the key. Files with duplicate keys or ambiguous comment placement are left unchanged by `--fix` for manual editing.

## Ignoring Files

`basslint` respects `.gitignore` and skips `.git`, `node_modules`, `dist`, `target`, `coverage`, `.turbo`, and `package-lock.json` by default.

For tracked files that should also be skipped (such as generated translation or fixture data), add a `.basslintignore` file in the project root:

```gitignore
public/generated/**/*.json
```

## Type-Aware Linting

When the project root contains `tsconfig.json` and the target files include TypeScript, `basslint` enables type-aware linting automatically via the bundled `oxlint-tsgolint` backend. For example, Oxlint can report an unhandled promise when `typescript/no-floating-promises` is enabled. A Markdown-only or JSON-only run skips Oxlint entirely.

To opt out for a project, set `options.typeAware` to `false` in the project's Oxlint config. Use `--type-aware` or `--no-type-aware` to override that setting for a single run. For full TypeScript compiler diagnostics, run `tsc --noEmit` separately.

## Configuration & Presets

When no project config is present, `basslint` uses the bundled presets:

- **Oxlint (`@bassist/lint/oxlint`)**: enables the `typescript` and `oxc` plugins in the `browser` environment, sets `correctness` and `suspicious` to `error`, `pedantic` to `warn`, and `style` to `off`, and relaxes a few noisy rules (such as `typescript/no-explicit-any` and `max-lines`).
- **Oxfmt (`@bassist/lint/oxfmt`)**: `printWidth: 80`, `semi: false`, `singleQuote: true`, `trailingComma: "all"`.

If the project root already has an Oxlint config (`.oxlintrc.json(c)` or `oxlint.config.{ts,mts,cts,js,mjs,cjs}`) or an Oxfmt config (`.oxfmtrc.json(c)` or `oxfmt.config.{ts,mts,cts,js,mjs,cjs}`), the corresponding tool picks up the project config automatically.

To add a project-specific rule to the generated Oxlint config:

```js
// oxlint.config.mts
import preset from '@bassist/lint/oxlint' with { type: 'json' }
import structure from '@bassist/lint/structure' with { type: 'json' }

export default {
  ...preset,
  ...structure,
  rules: {
    ...preset.rules,
    ...structure.rules,
    'typescript/no-floating-promises': 'error',
  },
}
```

To extend the bundled Oxfmt preset:

```js
// oxfmt.config.mts
import preset from '@bassist/lint/oxfmt' with { type: 'json' }

export default {
  ...preset,
  semi: true,
}
```

### Readability

Keep short early returns on one line and expand long ones. This preset is opt-in, including when using the `apply` template. To use it alone, export `readability` directly from `oxlint.config.mjs`. To combine it with the template, keep the shared `@bassist/lint/plugin` registration from `structure` and merge the rules:

```js
import base from '@bassist/lint/oxlint' with { type: 'json' }
import structure from '@bassist/lint/structure' with { type: 'json' }
import readability from '@bassist/lint/readability' with { type: 'json' }

export default {
  ...base,
  ...structure,
  rules: {
    ...base.rules,
    ...structure.rules,
    ...readability.rules,
    'bassist/guard-clause-braces': ['error', { maxWidth: 60 }],
  },
}
```

The last line in `rules` shows the default. Set `maxWidth` to a positive integer (type: `GuardClauseBracesOptions` from `@bassist/lint/readability`). With Tailwind CSS, append only its plugin to `structure.jsPlugins`. To use the guard rule without the preset, register `@bassist/lint/plugin` once in `jsPlugins` and set the rule directly.

```js
// Before
if (!value) return []
if (fragments.length === 1) return toKeywordParts(value, keyword)

// After npx basslint --fix
if (!value) return []
if (fragments.length === 1) {
  return toKeywordParts(value, keyword)
}
```

`bassist/guard-clause-braces` checks unbraced single-line `if` and `else if` returns. It counts from the start of the physical line through the return statement, including indentation and an explicit semicolon, excluding trailing comments and later statements. Exactly 60 columns is allowed by default. Tabs advance to the next two-column stop. Common CJK and emoji graphemes count as two columns, ordinary letters as one. Font rendering may vary.

Existing blocks stay intact. Line-sensitive directives such as `@ts-expect-error` can require a manual fix. The preset also enables native `curly: ['error', 'multi-line']` for general multiline control flow. Single-line `throw`, `break` and `continue` are outside the guard rule. Oxfmt handles final layout independently of `maxWidth`.

### Tailwind CSS Checks and Sorting (Opt-in)

For Tailwind CSS 4.x starting with 4.1.17, pass the CSS entry point that loads both `@import 'tailwindcss'` and your project theme to `tailwindcss()`. Passing only a component library's theme file can cause false positives for built-in classes like `text-sm`. `@bassist/lint` includes `eslint-plugin-better-tailwindcss`, so you don't need to install the plugin separately.

On Node.js 22.18 or later, create `tailwind.lint.mts` in the project root to share the settings between both tools:

```js
import { tailwindcss } from '@bassist/lint/tailwindcss'

export default tailwindcss({
  entryPoint: './src/styles/globals.css',
  whitelist: ['app-shell'],
})
```

The optional `whitelist` skips exact matches only for the unknown class check. Oxlint still checks for conflicting, duplicate, and deprecated classes. Oxfmt handles sorting, including classes in `cn`, `clsx`, and `cva` calls.

```js
// oxlint.config.mts
import preset from '@bassist/lint/oxlint' with { type: 'json' }
import structure from '@bassist/lint/structure' with { type: 'json' }
import tw from './tailwind.lint.mts'

export default {
  ...preset,
  ...structure,
  ...tw.oxlint,
  jsPlugins: [...structure.jsPlugins, ...tw.oxlint.jsPlugins],
  rules: { ...preset.rules, ...structure.rules, ...tw.oxlint.rules },
}
```

```js
// oxfmt.config.mts
import preset from '@bassist/lint/oxfmt' with { type: 'json' }
import tw from './tailwind.lint.mts'

export default { ...preset, ...tw.oxfmt }
```

If your project already defines `settings`, merge them with `tw.oxlint.settings`.

### Project Structure Rules

The `apply` template combines the base and structure presets. Running `basslint` without a project config still uses the base preset alone. To update an existing config, merge the presets as shown here:

```js
import preset from '@bassist/lint/oxlint' with { type: 'json' }
import structure from '@bassist/lint/structure' with { type: 'json' }

export default {
  ...preset,
  ...structure,
  rules: { ...preset.rules, ...structure.rules },
}
```

Both presets skip line limits and layering checks (including strict mode) for `*.test.*`, `*.spec.*`, and files under `test/`, `tests/`, `__test__/`, or `__tests__/`. Function style checks still apply. If your project defines `overrides`, put `...structure.overrides` first in that array.

On Node.js 20.19 or 22.12–22.17, Oxlint cannot load `.mts` directly. Use `.oxlintrc.json` in the project root instead:

```json
{
  "extends": [
    "./node_modules/@bassist/lint/presets/oxlint.json",
    "./node_modules/@bassist/lint/presets/structure.json"
  ]
}
```

The following rules default to `error`. To keep the same thresholds but report only warnings, import `@bassist/lint/structure/warn` instead (in JSON configs, replace `structure.json` with `structure-warn.json`).

- `bassist/no-unlayered-large-file` suggests what to split out and where to move it when a file exceeds `maxLines` (default: 300) and contains multiple components or a component alongside hooks or utility functions.
- `bassist/no-flat-directory` checks directories with more than `max` source files (default: 8) of mixed kinds. It reports a misplaced file when the file reaches `fileLines` (default: 100) or the directory reaches `directoryLines` (default: 400). Files below `minLines` (default: 60) always count toward both directory totals but never trigger this rule themselves. Line counts exclude blank and comment-only lines. The rule counts only direct children and skips `index.*`, tests, declarations, and files that only export types or constants. Set `ignore` to a list of exact filenames.
- `max-lines-per-function` is an Oxlint rule that limits each function to 150 lines. Both line limits exclude blank and comment-only lines.
- `func-style` requires function expressions, including for named exports. Prefer arrow functions such as `const double = (value) => value * 2`.
- `prefer-arrow-callback` prefers arrow functions for callbacks and allows regular functions that rely on a dynamic `this`.

Directory checks prefer the default export, then a named export or alias matching the filename, then components, hooks, and utility functions in that order. For example, `use-badge.tsx` exporting both `Badge` and `useBadge` counts as a hook. The plugin also recognizes compound components built from local components using object literals or `Object.assign`. It estimates sibling file types from filenames and source patterns.

Both directory rules use the closest recognized directory and accept a leading `-` in route folders such as `-components/` and `-hooks/`. Use `aliases` to extend these defaults:

- Components: `components`, `modals`, `dialogs`, `widgets`, `ui`.
- Hooks: `hooks`, `composables`.
- Utilities: `utils`, `helpers`.

`bassist/no-flat-directory` allows domain-specific grouping under `store`, `stores`, `query`, `queries`, `models`, `services`, `config`, and `i18n`. For example, `stores/global` skips the flat check, while `stores/components` follows the component rules. Use `ignoreDirectories` to skip entire subtrees by exact directory name. File size and function checks still apply.

Enable `bassist/layer-directory` separately to enforce layers even in small or domain-specific directories. In strict mode, `layers` replaces the default names for each specified type. This example adds `panels` as a component directory and skips `adapters` and two route files for the flat check. It also sets the strict utility directory to `lib`:

```json
{
  "bassist/layer-directory": ["warn", { "layers": { "util": "lib" } }],
  "bassist/no-flat-directory": [
    "error",
    {
      "aliases": { "component": ["panels"] },
      "ignoreDirectories": ["adapters"],
      "ignore": ["page.tsx", "layout.tsx"]
    }
  ]
}
```

Oxlint's `jsPlugins` support is still in alpha. Both the CLI and the Oxc VS Code extension display plugin errors and warnings. If the editor cannot find Oxlint, install `oxlint` in the project and restart the Oxlint server.

## License

[MIT](https://github.com/chengpeiquan/basslint/blob/main/LICENSE) © 2022-PRESENT [chengpeiquan](https://github.com/chengpeiquan)
