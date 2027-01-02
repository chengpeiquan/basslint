# @bassist/lint

[English](./README.md) | 简体中文

[官网文档](https://lint.chengpeiquan.com/zh/) · [快速开始](https://lint.chengpeiquan.com/zh/guide/) · [规则总览](https://lint.chengpeiquan.com/zh/rules/) · [Vite+](https://lint.chengpeiquan.com/zh/guide/vite-plus/)

别再为 AI 乱写的项目加班，用工程检查让项目不易变屎山。

Basslint 基于 Oxc 与 Rust，在一条命令里统一处理 JS/TS 检查与格式化、目录分层约束、JSON/JSONC 键名自然排序与查重，以及 Markdown 中文排版。

需要 Node.js `^20.19.0 || >=22.12.0`。

```sh
npm install -D @bassist/lint
npx basslint
```

使用 `npx basslint src README.md` 检查指定文件，追加 `--fix` 写入修复结果。

运行 `npx basslint --type-check src`，同时检查类型感知规则和 TypeScript 编译错误。Basslint 已内置 `tsrs` 提供的 `tsrs-lint`。

在 Oxlint 配置中引入 `@bassist/lint/structure` 可开启文件行数与目录分层报错；需要渐进治理时，换成 `@bassist/lint/structure/warn` 以警告模式运行。

从 `@bassist/lint/tailwindcss` 导入 `tailwindcss`，v3（3.3.0 起）传入 `tailwindConfig`，v4（4.1.17 起）传入 `entryPoint`。将返回的 `oxlint` 和 `oxfmt` 分别合并到对应配置。

[命令行参数](https://lint.chengpeiquan.com/zh/guide/cli/) · [编辑器设置](https://lint.chengpeiquan.com/zh/guide/editor/) · [配置预设](https://lint.chengpeiquan.com/zh/guide/presets/) · [Tailwind CSS](https://lint.chengpeiquan.com/zh/guide/tailwindcss/)

[MIT](https://github.com/chengpeiquan/basslint/blob/main/LICENSE) © 2022-PRESENT [chengpeiquan](https://github.com/chengpeiquan)
