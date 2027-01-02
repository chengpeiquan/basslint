---
title: "CLI reference"
description: "Select files, apply fixes and control type-aware linting."
---

## CLI Options

```text
basslint [--fix] [--content-only | --type-aware | --type-check | --no-type-aware] [file or directory ...]
```

| Option | Description |
| --- | --- |
| `--fix` | Apply fixes in place (runs Oxlint `--fix`, then Oxfmt `--write`, then the native JSON/Markdown fixer). |
| `--content-only` | Check only JSON, JSONC, and Markdown. Skip JS/TS and type checking. Accepts paths, e.g. `npx basslint --content-only --fix README.md locales/`. |
| `--type-aware` | Force-enable Oxlint type-aware linting for this run, overriding project config. |
| `--type-check` | Add TypeScript compiler diagnostics to the usual checks and enable type-aware linting. Cannot be combined with `--content-only` or `--no-type-aware`. |
| `--no-type-aware` | Disable both type-aware linting and TypeScript compiler diagnostics for this run, overriding project config. |
| `-h`, `--help` | Show CLI usage. |

Exit codes: `0` when all checks pass, `1` when lint or format issues are reported, and `2` on invalid arguments or runtime errors.

## npm scripts

The preset leaves `package.json` unchanged. Optionally add lint scripts under available names:

```json
{
  "scripts": {
    "lint": "basslint",
    "lint:fix": "basslint --fix"
  }
}
```

```sh
npm run lint                         # Check the current directory
npm run lint -- src README.md        # Check selected paths
npm run lint:fix                     # Fix all supported files
npm run lint -- --fix messages.jsonc # Fix selected files
npm run lint -- --no-type-aware src  # Skip type-aware rules for this run
npm run lint -- --type-check src     # Include TypeScript diagnostics
```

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
