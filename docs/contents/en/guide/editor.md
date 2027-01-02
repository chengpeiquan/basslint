---
title: "Editor setup"
description: "Apply safe Oxlint fixes and format the whole file on save in VS Code."
---

Install the [Oxc VS Code extension](https://marketplace.visualstudio.com/items?itemName=oxc.oxc-vscode). The template selects Oxfmt for whole-file formatting on save for JS, JSX, TS, TSX, JSON, JSONC, and Markdown and enables Oxlint save fixes. Other languages keep their formatter. Run `npx basslint --fix` for natural JSON key sorting and Markdown typography; these native checks run in the CLI.

## Apply the template

To add editable Oxlint and Oxfmt configs, run this from the project root. The template requires `@bassist/lint` 0.2.0 or later and enables [project structure rules](/rules/) as errors. On Node.js 20.19 or 22.12–22.17, rename both generated `.mts` files to `.mjs` before running `basslint`.

```sh
npm create preset@latest -- apply . --from https://raw.githubusercontent.com/chengpeiquan/basslint/main/packages/lint/preset.json
npx basslint
```

**Already have workspace settings?** At the `apply` prompt, choose **Merge objects** to switch the listed languages to Oxc while keeping unrelated keys and comments, or **Keep existing file** to leave your settings alone. To install only the editor settings, append `--include .vscode/settings.json`. Use `--dry-run` to preview without writing.

## Check the workspace settings

For manual setup, merge these keys into `.vscode/settings.json`. This example targets TypeScript.

```json
{
  "editor.codeActionsOnSave": {
    "source.fixAll.oxc": "always"
  },
  "[typescript]": {
    "editor.defaultFormatter": "oxc.oxc-vscode",
    "editor.formatOnSave": true,
    "editor.formatOnSaveMode": "file"
  }
}
```

Oxlint's `jsPlugins` support is still in alpha. Both the CLI and the Oxc VS Code extension display plugin errors and warnings. If the editor cannot find Oxlint, install `oxlint` in the project and restart the Oxlint server.
