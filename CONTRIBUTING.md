# Custom rules

English | [简体中文](./CONTRIBUTING.zh-CN.md)

## Admission

1. Reproduce a recurring team problem. Classify it as correctness, project structure, readability or personal preference. Check ESLint, Oxlint and mature plugins first. Prefer an existing solution when its scope and fixes fit.
2. Define the exact boundary, exceptions, units and interaction with other rules. For example, `curly: multi-line` covers multiline statements but cannot expand just long single-line returns. `max-len` cannot insert blocks and a global formatter width changes unrelated code.
3. Use flat `bassist/` names: `no-*` prohibits, `prefer-*` recommends, `require-*` mandates, `max-*` caps a metric. A noun phrase like `guard-clause-braces` denotes a configurable style policy. Group presets by responsibility. Review migration impact before changing any defaults.
4. Add a focused visitor under `packages/lint/plugins/` and register it in `index.mjs`. Reuse host syntax and tokens. Avoid reparsing, file I/O and type services. Fix when semantics are preserved, otherwise report only. Test valid and invalid code, boundaries, comments, repeated fixes and performance with the rule on and off.
5. Check standalone and Vite+ declarations, `scripts/release-target.mjs`, archive smoke tests, both README languages and `llms.txt`. Test each preset alone and in combination with a single plugin registration.

Research candidates: assess `throw` separately; labeled `break` and `continue` need loop-specific examples. Prefer `const` and early returns where they simplify control flow. Investigate stateful and algorithmic cases before proposing any constraint on `let`.

## Benchmark

From the repository root, run `node packages/lint/scripts/bench-readability.mjs 100 30 567b2ae` with dependencies installed and the baseline commit available. Arguments: warm samples after ten warmups, fresh CLI processes, Git revision containing the original `plugins/structure.mjs`. Use the same host versions and inputs across runs.

The [reference measurements](./docs/readability-benchmark.md) separate fresh Oxlint processes, versioned LSP diagnostics, `source.fixAll.oxc` responses and a scripted save using real Oxlint and Oxfmt servers. A save includes applied edits, new diagnostics, formatting, file write and save notifications. It excludes editor UI, unrelated extensions and background work after the notifications.
