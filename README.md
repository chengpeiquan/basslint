# Basslint

English | [简体中文](./README.zh-CN.md)

[Documentation](https://lint.chengpeiquan.com/) · [Quick start](https://lint.chengpeiquan.com/guide/) · [Rule reference](https://lint.chengpeiquan.com/rules/) · [Vite+](https://lint.chengpeiquan.com/guide/vite-plus/)

Stop working overtime on messy AI repos—automated checks keep your codebase from rotting.

Written rules in `AGENTS.md` are easy for AI coding tools to drift away from: files grow into thousands of lines, directories flatten out, i18n JSON diffs get noisy, and partial lint runs miss half the checks. Basslint puts Oxlint, Oxfmt, folder-layering rules, JSON/JSONC natural sorting, and CJK Markdown typography behind a single Rust-powered command.

```sh
npm install -D @bassist/lint
npx basslint
```

Pass paths to check selected files, e.g. `npx basslint src README.md`. Add `--fix` to write changes. Enable `@bassist/lint/structure` in your Oxlint config to enforce file size and folder layering, or use `@bassist/lint-vite-plus` with `vp check`.

[CLI options](https://lint.chengpeiquan.com/guide/cli/) · [Editor setup](https://lint.chengpeiquan.com/guide/editor/) · [Presets](https://lint.chengpeiquan.com/guide/presets/) · [Tailwind CSS](https://lint.chengpeiquan.com/guide/tailwindcss/)

[MIT](./LICENSE)
