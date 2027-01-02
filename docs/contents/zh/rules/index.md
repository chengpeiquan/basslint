---
title: "规则总览"
description: "按需选择预设，或按名称单独开启一条规则。"
---

- [`bassist/guard-clause-braces`](/zh/rules/guard-clause-braces/) 展开过长的单行提前返回。
- [`bassist/no-flat-directory`](/zh/rules/no-flat-directory/) 在混合目录变大时提示按职责整理文件。
- [`bassist/no-unlayered-large-file`](/zh/rules/no-unlayered-large-file/) 拆分同时承担多种职责的大型组件文件。
- [`bassist/layer-directory`](/zh/rules/layer-directory/) 按导出类型强制指定文件所在目录。

## 单独启用一条规则

```js
export default {
  jsPlugins: ['@bassist/lint/plugin'],
  rules: { 'bassist/guard-clause-braces': 'error' },
}
```

插件只需注册一次。可通过[组合预设](/zh/guide/presets/)启用多组规则。 [Vite+](/zh/guide/vite-plus/) 会自动注册插件。

## 工程结构预设

`apply` 模板已合并基础预设和工程结构预设。没有项目配置时，`basslint` 仍只使用基础预设。已有配置的项目可按以下方式合并：

```js
import preset from '@bassist/lint/oxlint' with { type: 'json' }
import structure from '@bassist/lint/structure' with { type: 'json' }

export default {
  ...preset,
  ...structure,
  rules: { ...preset.rules, ...structure.rules },
}
```

以下规则默认设为 `error`。若希望全部改为警告，将导入路径换成 `@bassist/lint/structure/warn`（JSON 配置中将 `structure.json` 换成 `structure-warn.json`），阈值不变。

- `bassist/no-unlayered-large-file`：文件超过 `maxLines`（默认 300 行），并且包含多个组件，或同时包含组件和 Hook 或工具函数时，提示可拆分的内容和目标目录。
- `bassist/no-flat-directory`：同一目录下平铺的源码文件超过 `max`（默认 8 个）且混有多种类型时，检查未分层的文件。单个文件达到 `fileLines`（默认 100 行）或目录累计达到 `directoryLines`（默认 400 行）就会报错。少于 `minLines`（默认 60 行）的文件始终豁免，但计入目录总数和总行数。行数不含空行和纯注释行。只统计直接子文件，跳过 `index.*`、测试文件、声明文件、纯类型和常量文件。`ignore` 接受要跳过的完整文件名。
- `max-lines-per-function`：Oxlint 内置规则，单个函数最多 150 行。两项行数检查都跳过空行和纯注释行。
- `func-style`：普通函数和具名导出使用函数表达式，推荐写成 `const double = (value) => value * 2`。
- `prefer-arrow-callback`：回调优先使用箭头函数。依赖动态 `this` 的回调可以保留普通函数。

## 如何判断文件归属

目录检查优先采用默认导出，其次采用与文件名匹配的具名导出（含别名），最后按组件、Hook、工具函数的顺序选择。例如，`use-badge.tsx` 同时导出 `Badge` 和 `useBadge` 时，按 Hook 检查。插件也能识别由本地组件组成的对象和 `Object.assign` 形式的复合组件。同目录其他文件的类型由文件名和源码特征估算。

两条目录规则都按最近的可识别目录判断归属，并支持路由目录的 `-` 前缀，如 `-components/` 和 `-hooks/`。可用 `aliases` 补充以下默认目录：

- 组件：`components`、`modals`、`dialogs`、`widgets`、`ui`。
- Hook：`hooks`、`composables`。
- 工具函数：`utils`、`helpers`。
