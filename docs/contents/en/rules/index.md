---
title: "Rule reference"
description: "Choose a preset or enable one rule by name."
---

- [`bassist/guard-clause-braces`](/rules/guard-clause-braces/) Expand long single-line early returns.
- [`bassist/no-flat-directory`](/rules/no-flat-directory/) Group files by role as mixed folders grow.
- [`bassist/no-unlayered-large-file`](/rules/no-unlayered-large-file/) Split large component files with multiple responsibilities.
- [`bassist/layer-directory`](/rules/layer-directory/) Enforce a directory for each export type.

## Enable one rule

```js
export default {
  jsPlugins: ['@bassist/lint/plugin'],
  rules: { 'bassist/guard-clause-braces': 'error' },
}
```

Register the plugin only once. [Combine presets](/guide/presets/) to enable multiple groups. [Vite+](/guide/vite-plus/) registers its own plugin automatically.

## Structure preset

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

The following rules default to `error`. To keep the same thresholds but report only warnings, import `@bassist/lint/structure/warn` instead (in JSON configs, replace `structure.json` with `structure-warn.json`).

- `bassist/no-unlayered-large-file` suggests what to split out and where to move it when a file exceeds `maxLines` (default: 300) and contains multiple components or a component alongside hooks or utility functions.
- `bassist/no-flat-directory` checks directories with more than `max` source files (default: 8) of mixed kinds. It reports a misplaced file when the file reaches `fileLines` (default: 100) or the directory reaches `directoryLines` (default: 400). Files below `minLines` (default: 60) always count toward both directory totals but never trigger this rule themselves. Line counts exclude blank and comment-only lines. The rule counts only direct children and skips `index.*`, tests, declarations, and files that only export types or constants. Set `ignore` to a list of exact filenames.
- `max-lines-per-function` is an Oxlint rule that limits each function to 150 lines. Both line limits exclude blank and comment-only lines.
- `func-style` requires function expressions, including for named exports. Prefer arrow functions such as `const double = (value) => value * 2`.
- `prefer-arrow-callback` prefers arrow functions for callbacks and allows regular functions that rely on a dynamic `this`.

## How directories are classified

Directory checks prefer the default export, then a named export or alias matching the filename, then components, hooks, and utility functions in that order. For example, `use-badge.tsx` exporting both `Badge` and `useBadge` counts as a hook. The plugin also recognizes compound components built from local components using object literals or `Object.assign`. It estimates sibling file types from filenames and source patterns.

Both directory rules use the closest recognized directory and accept a leading `-` in route folders such as `-components/` and `-hooks/`. Use `aliases` to extend these defaults:

- Components: `components`, `modals`, `dialogs`, `widgets`, `ui`.
- Hooks: `hooks`, `composables`.
- Utilities: `utils`, `helpers`.
