---
title: "JavaScript 和 TypeScript"
description: "先用 Oxlint 检查代码，再由 Oxfmt 处理格式。"
---

## 类型感知检查

项目根目录存在 `tsconfig.json`，且本次检查包含 TypeScript 文件时，`basslint` 默认通过内置的 `tsrs-lint` 开启类型感知检查。例如，启用 `typescript/no-floating-promises` 后，Oxlint 可以报告未处理的 Promise。只检查 Markdown 或 JSON 时会跳过 Oxlint。

```js
import preset from '@bassist/lint/oxlint' with { type: 'json' }

export default {
  ...preset,
  rules: { ...preset.rules, 'typescript/no-floating-promises': 'error' },
}
```

在异步函数内，如果后续操作依赖保存结果，可以写成 `await save()`，并按项目的错误处理策略处理失败。

## TypeScript 编译诊断

运行 `npx basslint --type-check src`，在常规检查和类型感知规则之外，同时报告所选文件中的类型错误。例如，`const count: number = '42'` 会触发 `TS2322`。检查不会生成编译产物。

如需每次都报告类型错误，在 Oxlint 配置中设置 `options: { typeAware: true, typeCheck: true }`。使用 Vite+ 预设时，这两项默认开启，直接运行 `vp check` 即可。

## 临时覆盖

```sh
npx basslint --no-type-aware src
npx basslint --type-aware src
```

`--no-type-aware` 同时关闭类型感知规则和编译诊断。`--type-aware` 开启类型感知规则，编译诊断沿用项目配置。命令行参数仅对本次运行生效。
