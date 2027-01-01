# Basslint

[English](./README.md) | 简体中文

一条命令检查和格式化 JavaScript、TypeScript 代码，按自然顺序整理 JSON 和 JSONC 的键，并检查 Markdown 文案排版。

```sh
npm install -D @bassist/lint
npx basslint
```

运行 `npx basslint --fix` 自动修复问题。只检查指定目录或文件时，可以直接传入路径，例如 `npx basslint src README.md`。

使用 Vite+ 时，安装 [@bassist/lint-vite-plus](./packages/lint-vite-plus/README.zh-CN.md)，直接在 `vp check` 中使用预设和工程结构规则。

[命令行与配置](./packages/lint/README.zh-CN.md) · [工程结构](./packages/lint/README.zh-CN.md#工程结构规则) · [Tailwind CSS](./packages/lint/README.zh-CN.md#tailwind-css-检查与排序按需启用) · [更新日志](./packages/lint/CHANGELOG.md)

[可读性：提前返回](./packages/lint/README.zh-CN.md#可读性规则) · [MIT](./LICENSE)
