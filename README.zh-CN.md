# Basslint

[English](./README.md) | 简体中文

[官网文档](https://lint.chengpeiquan.com/zh/) · [快速开始](https://lint.chengpeiquan.com/zh/guide/) · [规则总览](https://lint.chengpeiquan.com/zh/rules/) · [Vite+](https://lint.chengpeiquan.com/zh/guide/vite-plus/)

别再为 AI 乱写的项目加班，用工程检查让项目不易变屎山。

只靠 `AGENTS.md` 很难长期管住 AI：单文件容易堆到上千行，目录越写越平铺，多语言 JSON 排序乱掉带来满屏 diff，改完代码也经常漏跑其中一套检查。Basslint 基于 Oxc 与 Rust，在一条命令里统一处理 JS/TS 检查与格式化、目录分层约束、JSON/JSONC 键名排序查重和 Markdown 中文排版。

```sh
npm install -D @bassist/lint
npx basslint
```

使用 `npx basslint src README.md` 检查指定文件，追加 `--fix` 写入修复结果。在 Oxlint 配置中引入 `@bassist/lint/structure` 可开启文件行数与目录分层报错，使用 Vite+ 时可通过 `@bassist/lint-vite-plus` 接入 `vp check`。

[命令行参数](https://lint.chengpeiquan.com/zh/guide/cli/) · [编辑器设置](https://lint.chengpeiquan.com/zh/guide/editor/) · [配置预设](https://lint.chengpeiquan.com/zh/guide/presets/) · [Tailwind CSS](https://lint.chengpeiquan.com/zh/guide/tailwindcss/)

[MIT](./LICENSE)
