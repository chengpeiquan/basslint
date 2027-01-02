---
title: "编辑器集成"
description: "在 VS Code 保存时应用 Oxlint 安全修复，并用 Oxfmt 格式化整个文件。"
---

安装 [Oxc 的 VS Code 扩展](https://marketplace.visualstudio.com/items?itemName=oxc.oxc-vscode) 后，保存 JS、JSX、TS、TSX、JSON、JSONC 和 Markdown 文件时会使用 Oxfmt 格式化整个文件。预设也会启用 Oxlint 保存修复，其他语言保留原有格式化工具。JSON 键自然排序和 Markdown 中西文排版由 CLI 的原生检查器处理，运行 `npx basslint --fix` 即可应用。

## 应用配置模板

在项目根目录运行以下命令，生成可自定义的 Oxlint 和 Oxfmt 配置。模板需要 `@bassist/lint` 0.2.0 或更高版本，默认启用[工程结构规则](/zh/rules/)，违规时按 `error` 处理。使用 Node.js 20.19 或 22.12–22.17 时，请先将生成的两个 `.mts` 文件改为 `.mjs` 后缀，再运行 `basslint`。

```sh
npm create preset@latest -- apply . --from https://raw.githubusercontent.com/chengpeiquan/basslint/main/packages/lint/preset.json
npx basslint
```

**已有工作区设置？** 在 `apply` 提示时选择「按键合并」，将上述语言切换到 Oxc，保留无关设置和注释；选择「保留现有文件」则不修改原设置。只需编辑器设置时，在命令末尾加上 `--include .vscode/settings.json`。使用 `--dry-run` 可预览变更，不写入文件。

## 检查工作区设置

手动配置时，将以下设置合并到 `.vscode/settings.json`。这里以 TypeScript 为例。

```json
{
  "editor.codeActionsOnSave": {
    "source.fixAll.oxc": "always"
  },
  "[typescript]": {
    "editor.defaultFormatter": "oxc.oxc-vscode",
    "editor.formatOnSave": true,
    "editor.formatOnSaveMode": "file"
  }
}
```

Oxlint 的 `jsPlugins` 仍处于 alpha 阶段。CLI 和 Oxc 的 VS Code 扩展都能显示插件报告的错误和警告。如果编辑器找不到 Oxlint，请在项目中安装 `oxlint` 并重启 Oxlint 服务。
