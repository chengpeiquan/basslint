---
title: "配置预设"
description: "从基础预设开始，只覆盖项目需要调整的选项。"
---

项目根目录没有配置文件时，`basslint` 默认使用内置的基础预设：

| 预设 | 导出路径 | 默认行为 |
| --- | --- | --- |
| Oxlint | `@bassist/lint/oxlint` | 启用 `typescript`、`oxc` 插件与 `browser` 环境；`correctness` 和 `suspicious` 为报错，`pedantic` 为警告，`style` 关闭，并放宽少量偏严规则 |
| Oxfmt | `@bassist/lint/oxfmt` | 80 列宽、无分号、单引号、保留尾逗号（`trailingComma: "all"`） |

如果项目根目录已经存在对应配置文件，工具会自动优先读取项目配置：

- Oxlint：`.oxlintrc.json(c)` 或 `oxlint.config.{ts,mts,cts,js,mjs,cjs}`
- Oxfmt：`.oxfmtrc.json(c)` 或 `oxfmt.config.{ts,mts,cts,js,mjs,cjs}`

## 组合检查

按需启用可读性预设（`apply` 模板默认不开启）。单独使用时，可以直接导出 `readability`；和结构预设一起用时，沿用 `structure` 已注册的插件并合并 `rules`：

```js
import base from '@bassist/lint/oxlint' with { type: 'json' }
import structure from '@bassist/lint/structure' with { type: 'json' }
import readability from '@bassist/lint/readability' with { type: 'json' }

export default {
  ...base,
  ...structure,
  rules: {
    ...base.rules,
    ...structure.rules,
    ...readability.rules,
    'bassist/guard-clause-braces': ['error', { maxWidth: 60 }],
  },
}
```

- `maxWidth` 默认为 `60`（正整数），可在最后一行按需覆盖。
- 搭配 Tailwind CSS 时，把 Tailwind 插件追加到 `structure.jsPlugins` 即可。
- 只想启用卫语句规则时，注册一次 `@bassist/lint/plugin` 后直接配置规则。

## 格式化

扩展格式化预设时，在 `oxfmt.config.mts` 中展开默认对象并覆盖想改的字段：

```js
// oxfmt.config.mts
import preset from '@bassist/lint/oxfmt' with { type: 'json' }

export default {
  ...preset,
  semi: true,
}
```

## 结构警告与测试豁免

工程结构预设默认全部按 `error` 报错。如果只想先作为警告逐步治理，把导入路径换成 `@bassist/lint/structure/warn` 即可（JSON 配置里将 `structure.json` 改为 `structure-warn.json`），阈值不变。

两套结构预设都会自动跳过测试文件的行数与分层检查（`*.test.*`、`*.spec.*` 及 `test/`、`tests/`、`__test__/`、`__tests__/`），但保留函数写法检查。如果项目有自定义 `overrides`，把 `...structure.overrides` 放在数组开头。

## 旧版 Node.js 兼容

在 Node.js 20.19 或 22.12–22.17 上，Oxlint 无法直接加载 `.mts` 配置，请改用根目录 `.oxlintrc.json`：

```json
{
  "extends": [
    "./node_modules/@bassist/lint/presets/oxlint.json",
    "./node_modules/@bassist/lint/presets/structure.json"
  ]
}
```

[查看规则](/zh/rules/)
