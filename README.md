# Basslint

English | [简体中文](./README.zh-CN.md)

Run one command to lint and format JavaScript and TypeScript, sort JSON and JSONC keys in natural order, and check Markdown typography.

```sh
npm install -D @bassist/lint
npx basslint
```

Run `npx basslint --fix` to apply fixes, or pass paths such as `npx basslint src README.md` to check specific files.

Using Vite+? Install [@bassist/lint-vite-plus](./packages/lint-vite-plus/README.md) for shared presets and structure rules in `vp check`.

[CLI and configuration](./packages/lint/README.md) · [Project structure](./packages/lint/README.md#project-structure-rules) · [Tailwind CSS](./packages/lint/README.md#tailwind-css-checks-and-sorting-opt-in) · [Changelog](./packages/lint/CHANGELOG.md)

[Readability: early returns](./packages/lint/README.md#readability) · [MIT](./LICENSE)
