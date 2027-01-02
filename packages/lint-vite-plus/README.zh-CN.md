# @bassist/lint-vite-plus

[English](./README.md) | 简体中文

[官网文档](https://lint.chengpeiquan.com/zh/guide/vite-plus/) · [规则总览](https://lint.chengpeiquan.com/zh/rules/)

在 Vite+ `^1.11.1` 中使用 Basslint 预设。在工作区根目录安装：

```sh
npm install -D @bassist/lint-vite-plus
```

在 `vite.config.ts` 中配置：

```ts
import { defineConfig } from 'vite-plus'
import { createFmtConfig, createLintConfig } from '@bassist/lint-vite-plus'

export default defineConfig({
  lint: createLintConfig(),
  fmt: createFmtConfig(),
})
```

运行 `vp check` 检查项目，使用 `vp check --fix` 自动修复。`createLintConfig()` 默认开启类型感知规则和 TypeScript 诊断，可用 `options.typeAware` 和 `options.typeCheck` 调整。在 `createLintConfig()` 中设置 `readability: true` 可展开过长的单行提前返回。

需要检查 JSON 键名和 Markdown 中文排版时，使用 [@bassist/lint CLI](https://lint.chengpeiquan.com/zh/guide/)。

使用 [Tailwind CSS](https://lint.chengpeiquan.com/zh/guide/tailwindcss/) 时，从 `@bassist/lint-vite-plus/tailwindcss` 导入 `tailwindcss`，v3（3.3.0 起）传入 `tailwindConfig`，v4（4.1.17 起）传入 `entryPoint`：

```ts
import { defineConfig } from 'vite-plus'
import { createFmtConfig, createLintConfig } from '@bassist/lint-vite-plus'
import { tailwindcss } from '@bassist/lint-vite-plus/tailwindcss'

const tw = tailwindcss({
  cwd: import.meta.dirname,
  tailwindConfig: './tailwind.config.ts',
  whitelist: ['app-shell', /^icon-/],
})

export default defineConfig({
  lint: createLintConfig({ ...tw.oxlint, rules: { ...tw.oxlint.rules } }),
  fmt: createFmtConfig(tw.oxfmt),
})
```

v4 将 `tailwindConfig` 换成 `entryPoint: './src/styles/globals.css'`。两个版本都检查冲突，v3 按每个静态字符串判断，无需安装旧 ESLint 插件。
