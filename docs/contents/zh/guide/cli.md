---
title: "命令行"
description: "指定检查范围、应用修复并控制类型感知检查。"
---

## 命令行选项

```text
basslint [--fix] [--content-only | --type-aware | --type-check | --no-type-aware] [file or directory ...]
```

| 选项 | 说明 |
| --- | --- |
| `--fix` | 自动修复文件（依次执行 Oxlint `--fix`、Oxfmt `--write` 及内置 JSON/Markdown 修复）。 |
| `--content-only` | 只检查 JSON、JSONC 和 Markdown，跳过 JS/TS 和类型检查。可指定路径，例如 `npx basslint --content-only --fix README.md locales/`。 |
| `--type-aware` | 本次强制开启 Oxlint 类型感知检查，优先于项目配置。 |
| `--type-check` | 在常规检查中加入 TypeScript 编译诊断，同时开启类型感知规则。不能与 `--content-only` 或 `--no-type-aware` 同用。 |
| `--no-type-aware` | 本次关闭类型感知规则和 TypeScript 编译诊断，优先于项目配置。 |
| `-h`、`--help` | 显示命令行用法。 |

退出码：`0` 表示检查通过，`1` 表示存在检查或格式问题，`2` 表示参数错误或运行异常。

## npm 脚本

配置模板会保留项目的 `package.json`。如需通过 npm scripts 运行检查，可选用尚未占用的脚本名：

```json
{
  "scripts": {
    "lint": "basslint",
    "lint:fix": "basslint --fix"
  }
}
```

```sh
npm run lint                         # 检查当前目录
npm run lint -- src README.md        # 只检查指定路径
npm run lint:fix                     # 修复所有支持的文件
npm run lint -- --fix messages.jsonc # 只修复指定文件
npm run lint -- --no-type-aware src  # 本次跳过类型感知规则
npm run lint -- --type-check src     # 同时检查 TypeScript 类型错误
```

## 检查范围

| 文件 | 检查与修复 |
| --- | --- |
| `.js`、`.jsx`、`.ts`、`.tsx`、`.mjs`、`.mts`、`.cjs`、`.cts` | 先用 [Oxlint](https://oxc.rs/docs/guide/usage/linter) 检查代码，再用 [Oxfmt](https://oxc.rs/docs/guide/usage/formatter) 检查格式。`--fix` 按相同顺序执行。 |
| `.json`、`.jsonc` | 内置 Rust 检查器会检测重复键，并递归对每层对象的键做自然排序（例如 `item2` 排在 `item10` 前面）；数组顺序保持不变，`package.json` 会被跳过。 |
| `.md`、`.markdown` | [AutoCorrect](https://github.com/huacnlee/autocorrect) 检查中日韩文字与拉丁字母、数字之间的间距等排版问题。在 Markdown 模式下，JavaScript 代码块中的字符串也可能被修改。 |

JSONC 排序时，键上方独占一行的 `//` 注释会随对应键一起移动。如果存在重复键或注释归属不明确，`--fix` 会保持文件不变，需手动处理。

## 忽略文件

`basslint` 默认遵循 `.gitignore`，并跳过 `.git`、`node_modules`、`dist`、`target`、`coverage`、`.turbo` 和 `package-lock.json`。

对于已纳入 Git 管理但无需检查的文件（如自动生成的多语言文件或测试数据），可在项目根目录添加 `.basslintignore`：

```gitignore
public/generated/**/*.json
```
