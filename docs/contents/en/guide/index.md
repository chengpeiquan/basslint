---
title: "Quick start"
description: "Check and format JavaScript and TypeScript with Oxlint and Oxfmt, sort JSON and JSONC keys, and fix Chinese typography in Markdown."
---

Already running `vp check`? Follow the [Vite+ guide](/guide/vite-plus/) to reuse your toolchain. Choose the standalone CLI when you also want JSON key checks and Markdown typography.

## Install

Requires Node.js `^20.19.0 || >=22.12.0`. Basslint includes Oxlint, Oxfmt, `tsrs` (which provides `tsrs-lint`), and the native Rust binary with AutoCorrect. No additional installation is required.

```sh
npm install -D @bassist/lint
```

## Run across the project

Run from the project root. The first command reports issues without writing; the second applies all available fixes.

```sh
npx basslint
npx basslint --fix
```

In a single pass, `basslint`:

1. Lints JS/TS with Oxlint (automatically enabling type-aware checks when `tsconfig.json` is present) and formats with Oxfmt.
2. Detects duplicate keys and sorts JSON/JSONC object keys recursively in natural order (`item2` before `item10`).
3. Fixes spacing between Chinese characters, Latin words, and numbers in Markdown.

## Check selected paths

Pass file or directory paths to narrow a run, or add `--content-only` to check only JSON/JSONC and Markdown:

```sh
npx basslint src README.md
npx basslint --fix src locales/ README.md
npx basslint --content-only --fix README.md
```

Without a project config, the CLI runs the base presets. Next, configure [editor save fixes](/guide/editor/), combine [presets](/guide/presets/), or enable [project structure and readability rules](/rules/).
