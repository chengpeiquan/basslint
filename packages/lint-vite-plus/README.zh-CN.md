# @bassist/lint-vite-plus

[English](./README.md) | 简体中文

在 Vite+ 1.11.1 及以上的 1.x 版本中使用 Basslint 预设和工程结构规则。在工作区根目录安装：

```sh
npm install -D @bassist/lint-vite-plus
```

在根目录 `vite.config.ts` 中用 `createLintConfig()` 包住已有的 `lint` 对象。`fmt` 可以原样保留，也可以单独使用 `createFmtConfig()`。

```ts
import { defineConfig } from 'vite-plus'
import { createFmtConfig, createLintConfig } from '@bassist/lint-vite-plus'

export default defineConfig({
  lint: createLintConfig({
    strict: true,
    rules: { 'typescript/no-floating-promises': 'error' },
  }),
  fmt: createFmtConfig({ printWidth: 100, semi: true }),
})
```

```sh
vp check
vp check --fix
```

- `base` 和 `structure` 默认开启，结构违规按 `error` 处理。`strict: true` 需要保留 `structure`，额外启用 `bassist/layer-directory`。仅对部分目录启用严格分层时，在对应的 `overrides` 中启用该规则，从本包导入 `testFiles` 并设置 `excludeFiles: testFiles`，保留测试豁免。
- `react` 和 `vitest` 按需开启对应的内置插件。`options.typeAware` 和 `options.typeCheck` 默认开启。设置 `typeAware: false` 时，`typeCheck` 默认也会关闭。
- 基础预设、结构预设、可读性预设、严格分层、项目配置依次生效。`rules`、`categories`、`env` 和 `options` 按键覆盖，单条规则参数数组整体替换。内置插件按名称、JS 插件按名称和来源去重，保留首次出现的顺序。项目 `overrides` 追加到测试豁免之后，其他选项原样传递。格式化选项按键覆盖预设。

## 可读性规则

在 `createLintConfig()` 中设置 `readability: true`，运行 `vp check --fix` 自动展开过长的单行 `if` 提前返回。该选项默认关闭，可以单独开启，也可以和结构检查共用同一个插件。以下示例只启用可读性预设：

```ts
createLintConfig({
  base: false,
  structure: false,
  readability: true,
  rules: { 'bassist/guard-clause-braces': ['error', { maxWidth: 72 }] },
})
```

`maxWidth` 默认 60 列，包含缩进。只有超过阈值才展开，已有花括号保持原样。通用跨行语句由原生 `curly: ['error', 'multi-line']` 处理。[宽度计算和修复示例](https://github.com/chengpeiquan/basslint/blob/main/packages/lint/README.zh-CN.md#可读性规则)。

## 编辑器集成

VS Code 建议使用[官方设置](https://viteplus.dev/guide/ide-integration)，同一语言只保留 Oxc 的保存格式化与自动修复。此包不提供 CLI 或原生二进制。`vp check` 使用 Vite+ 自带的格式化和检查能力。JSON 重复键检查、自然排序与 Markdown 中西文排版由独立包 `@bassist/lint` 提供。
