---
title: "快速开始"
description: "使用 Oxlint 和 Oxfmt 检查与格式化 JavaScript 与 TypeScript，整理 JSON 和 JSONC 键名顺序，并修正 Markdown 中文排版。"
---

已经在用 `vp check`？按 [Vite+ 指南](/zh/guide/vite-plus/) 接入现有工具链。需要 JSON 键检查或 Markdown 中文排版时，使用独立 CLI。

## 安装

需要 Node.js `^20.19.0 || >=22.12.0`。已内置 Oxlint、Oxfmt、`tsrs`（提供 `tsrs-lint`）及原生 Rust 二进制（含 AutoCorrect），无需额外安装依赖。

```sh
npm install -D @bassist/lint
```

## 检查整个项目

在项目根目录运行。第一条命令只报告问题，第二条命令写入所有可自动修复的改动。

```sh
npx basslint
npx basslint --fix
```

一条命令会按顺序完成三类检查：

1. 使用 Oxlint 检查 JS/TS（检测到 `tsconfig.json` 时自动开启类型感知检查），再用 Oxfmt 统一格式。
2. 检测 JSON/JSONC 重复键，并按自然顺序递归排序对象键名（`item2` 排在 `item10` 前面）。
3. 修正 Markdown 中中文、英文单词与数字之间的空格和排版。

## 检查指定路径

可以传入文件或目录缩小范围，或加上 `--content-only` 仅检查 JSON/JSONC 与 Markdown：

```sh
npx basslint src README.md
npx basslint --fix src locales/ README.md
npx basslint --content-only --fix README.md
```

没有项目配置时，CLI 使用基础预设。接下来可按需配置[保存修复](/zh/guide/editor/)、[组合预设](/zh/guide/presets/)，或开启[工程结构与可读性规则](/zh/rules/)。
