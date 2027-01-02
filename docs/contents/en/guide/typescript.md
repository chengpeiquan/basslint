---
title: "JavaScript and TypeScript"
description: "Oxlint checks the code first. Oxfmt then formats the result."
---

## Type-aware linting

When the project root contains `tsconfig.json` and the target files include TypeScript, `basslint` enables type-aware linting by default through the bundled `tsrs-lint` backend. For example, Oxlint can report an unhandled promise when `typescript/no-floating-promises` is enabled. A Markdown-only or JSON-only run skips Oxlint entirely.

```js
import preset from '@bassist/lint/oxlint' with { type: 'json' }

export default {
  ...preset,
  rules: { ...preset.rules, 'typescript/no-floating-promises': 'error' },
}
```

In an async function, use `await save()` when the caller must wait for the result. Handle rejections according to the application’s error policy.

## TypeScript compiler diagnostics

Run `npx basslint --type-check src` to include type errors in the selected files alongside the usual checks and type-aware rules. For example, `const count: number = '42'` triggers `TS2322`. The check emits no build artifacts.

To report type errors on every run, set `options: { typeAware: true, typeCheck: true }` in your Oxlint configuration. The Vite+ preset enables both by default, so just run `vp check`.

## Override for one run

```sh
npx basslint --no-type-aware src
npx basslint --type-aware src
```

`--no-type-aware` disables both type-aware rules and compiler diagnostics. `--type-aware` enables type-aware rules and leaves compiler diagnostics up to your project configuration. Both flags apply to the current run only.
