---
title: "Presets"
description: "Start with the defaults and override only the settings your project needs."
---

When no project config is present, `basslint` uses the bundled base presets:

| Preset | Import path | Defaults |
| --- | --- | --- |
| Oxlint | `@bassist/lint/oxlint` | Enables `typescript`, `oxc`, and `browser`; sets `correctness` and `suspicious` to `error`, `pedantic` to `warn`, `style` to `off`, and relaxes a few noisy rules |
| Oxfmt | `@bassist/lint/oxfmt` | 80-column print width, no semicolons, single quotes, `trailingComma: "all"` |

If your project root already contains a config file, the matching tool picks it up automatically:

- Oxlint: `.oxlintrc.json(c)` or `oxlint.config.{ts,mts,cts,js,mjs,cjs}`
- Oxfmt: `.oxfmtrc.json(c)` or `oxfmt.config.{ts,mts,cts,js,mjs,cjs}`

## Combine checks

The readability preset is opt-in (and off by default in the `apply` template). Export `readability` directly to use it alone, or merge its rules alongside `structure`:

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

- `maxWidth` defaults to `60` (positive integer) and can be overridden on the last line.
- When using Tailwind CSS too, append only its plugin to `structure.jsPlugins`.
- To enable only the guard rule, register `@bassist/lint/plugin` once and configure the rule directly.

## Formatting

To customize formatting, spread the preset in `oxfmt.config.mts` and override what you need:

```js
// oxfmt.config.mts
import preset from '@bassist/lint/oxfmt' with { type: 'json' }

export default {
  ...preset,
  semi: true,
}
```

## Structure warnings and test exclusions

Structure rules default to `error`. To report warnings with the same thresholds, import `@bassist/lint/structure/warn` instead (or swap `structure.json` for `structure-warn.json` in JSON configs).

Both structure presets skip line-limit and layering checks for test files (`*.test.*`, `*.spec.*`, and files under `test/`, `tests/`, `__test__/`, or `__tests__/`), while keeping function style checks. If you define custom `overrides`, put `...structure.overrides` first.

## Older Node.js versions

On Node.js 20.19 or 22.12–22.17, Oxlint cannot load `.mts` files directly. Use `.oxlintrc.json` in the project root instead:

```json
{
  "extends": [
    "./node_modules/@bassist/lint/presets/oxlint.json",
    "./node_modules/@bassist/lint/presets/structure.json"
  ]
}
```

[Browse the rules](/rules/)
