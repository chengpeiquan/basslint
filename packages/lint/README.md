# @bassist/lint

English | [简体中文](./README.zh-CN.md)

[Documentation](https://lint.chengpeiquan.com/) · [Quick start](https://lint.chengpeiquan.com/guide/) · [Rule reference](https://lint.chengpeiquan.com/rules/) · [Vite+](https://lint.chengpeiquan.com/guide/vite-plus/)

Stop working overtime on messy AI repos—automated checks keep your codebase from rotting.

Basslint combines Oxlint, Oxfmt, folder-layering rules, JSON/JSONC natural sorting and duplicate-key checks, and CJK Markdown typography into one Rust-powered command.

Requires Node.js `^20.19.0 || >=22.12.0`.

```sh
npm install -D @bassist/lint
npx basslint
```

Pass paths to check selected files, e.g. `npx basslint src README.md`. Add `--fix` to write changes.

Run `npx basslint --type-check src` to include TypeScript compiler diagnostics alongside type-aware lint rules. Basslint includes `tsrs-lint` via `tsrs`.

Enable `@bassist/lint/structure` in your Oxlint config to enforce file size limits and folder layering (`@bassist/lint/structure/warn` to adopt gradually as warnings).

For Tailwind CSS, import `tailwindcss` from `@bassist/lint/tailwindcss`. Pass `tailwindConfig` for v3 (3.3.0+) or `entryPoint` for v4 (4.1.17+) and merge the returned `oxlint` and `oxfmt` settings separately.

[CLI options](https://lint.chengpeiquan.com/guide/cli/) · [Editor setup](https://lint.chengpeiquan.com/guide/editor/) · [Presets](https://lint.chengpeiquan.com/guide/presets/) · [Tailwind CSS](https://lint.chengpeiquan.com/guide/tailwindcss/)

[MIT](https://github.com/chengpeiquan/basslint/blob/main/LICENSE) © 2022-PRESENT [chengpeiquan](https://github.com/chengpeiquan)
