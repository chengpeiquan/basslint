# @bassist/lint

[![npm 版本](https://img.shields.io/npm/v/@bassist/lint?color=f43f5e&label=npm)](https://www.npmjs.com/package/@bassist/lint)
[![npm 下载量](https://img.shields.io/npm/dy/@bassist/lint?color=f43f5e&label=downloads)](https://www.npmjs.com/package/@bassist/lint)
[![文档和示例](https://img.shields.io/static/v1?label=&message=docs%20%26%20demos&color=f43f5e)](https://github.com/chengpeiquan/basslint/tree/main/packages/lint)
[![GitHub stars](https://img.shields.io/github/stars/chengpeiquan/basslint?style=social)](https://github.com/chengpeiquan/basslint)

[English](./README.md) | 简体中文

`basslint` 用 Oxlint 和 Oxfmt 检查 JavaScript 与 TypeScript 代码，按自然顺序整理 JSON 和 JSONC 的键，并用 AutoCorrect 检查 Markdown 文案排版。运行 `basslint` 检查问题，加上 `--fix` 自动修复。

处理中文博客或 README 时，`basslint --fix` 会补上中英文、中文与数字之间的空格（俗称「盘古之白」），并修正中文语境里的标点：

| 修复前 | 修复后 |
| --- | --- |
| `这个项目用Rust写了3个工具,其中一个叫basslint。` | `这个项目用 Rust 写了 3 个工具，其中一个叫 basslint。` |

## 如何选择工具

| 项目需求 | 建议工具 |
| --- | --- |
| TypeScript 项目同时维护中文文档和翻译文件 | **Basslint** 一条命令即可完成类型感知检查、中文排版校对，并将嵌套翻译键按自然顺序排列（`item2` 排在 `item10` 前面）。 |
| 检查代码质量，统一 JS/TS、CSS、JSON 和 Markdown 的源码格式 | **Biome** 覆盖这些格式，也支持整理 Markdown 列表和代码块。[语言支持](https://biomejs.dev/internals/language-support/) |
| 主要维护 JS/TS 代码，需要自定义 Oxc 规则与格式配置 | 直接使用 **Oxlint 和 Oxfmt**。[Oxlint](https://oxc.rs/docs/guide/usage/linter) · [Oxfmt](https://oxc.rs/docs/guide/usage/formatter) |
| 已有代码格式化工具，仅需补充文档的中日韩文字间距与标点检查 | 单独接入 **AutoCorrect**，Basslint 的 Markdown 排版同样基于该引擎。[AutoCorrect](https://github.com/huacnlee/autocorrect) |

## Vite+

使用 Vite+ 的项目可以直接安装 [@bassist/lint-vite-plus](https://github.com/chengpeiquan/basslint/blob/main/packages/lint-vite-plus/README.zh-CN.md)，在 `vp check` 中使用预设和工程结构规则。轻量包复用项目的 Vite+ 工具链，不增加命令行工具。

## 独立安装

需要 Node.js `^20.19.0 || >=22.12.0`。已内置 Oxlint、Oxfmt、`oxlint-tsgolint` 及原生 Rust 二进制（含 AutoCorrect），无需额外安装依赖。

```sh
npm install -D @bassist/lint
```

在项目根目录运行以下命令，生成可自定义的 Oxlint 和 Oxfmt 配置。模板需要 `@bassist/lint` 0.2.0 或更高版本，默认启用[工程结构规则](#工程结构规则)，违规时按 `error` 处理。使用 Node.js 20.19 或 22.12–22.17 时，请先将生成的两个 `.mts` 文件改为 `.mjs` 后缀，再运行 `basslint`。

```sh
npm create preset@latest -- apply . --from https://raw.githubusercontent.com/chengpeiquan/basslint/main/packages/lint/preset.json
npx basslint
```

安装 [Oxc 的 VS Code 扩展](https://marketplace.visualstudio.com/items?itemName=oxc.oxc-vscode) 后，保存 JS、JSX、TS、TSX、JSON、JSONC 和 Markdown 文件时会使用 Oxfmt 格式化整个文件。预设也会启用 Oxlint 保存修复，其他语言保留原有格式化工具。JSON 键自然排序和 Markdown 中西文排版由 CLI 的原生检查器处理，运行 `npx basslint --fix` 即可应用。

**已有工作区设置？** 在 `apply` 提示时选择「按键合并」，将上述语言切换到 Oxc，保留无关设置和注释；选择「保留现有文件」则不修改原设置。只需编辑器设置时，在命令末尾加上 `--include .vscode/settings.json`。使用 `--dry-run` 可预览变更，不写入文件。

预设会保留项目的 `package.json`。如需通过 npm scripts 运行检查，可选用尚未占用的脚本名：

```json
{
  "scripts": {
    "lint": "basslint",
    "lint:fix": "basslint --fix"
  }
}
```

## 使用方式

```sh
npm run lint                         # 检查当前目录
npm run lint -- src README.md        # 只检查指定路径
npm run lint:fix                     # 修复所有支持的文件
npm run lint -- --fix messages.jsonc # 只修复指定文件
npm run lint -- --no-type-aware src  # 本次跳过类型感知规则
```

### 命令行选项

```text
basslint [--fix] [--content-only | --type-aware | --no-type-aware] [file or directory ...]
```

| 选项 | 说明 |
| --- | --- |
| `--fix` | 自动修复文件（依次执行 Oxlint `--fix`、Oxfmt `--write` 及内置 JSON/Markdown 修复）。 |
| `--content-only` | 只检查 JSON、JSONC 和 Markdown，跳过 JS/TS 和类型检查。可指定路径，例如 `npx basslint --content-only --fix README.md locales/`。 |
| `--type-aware` | 本次强制开启 Oxlint 类型感知检查，优先于项目配置。 |
| `--no-type-aware` | 本次关闭 Oxlint 类型感知检查，优先于项目配置。 |
| `-h`、`--help` | 显示命令行用法。 |

退出码：`0` 表示检查通过，`1` 表示存在检查或格式问题，`2` 表示参数错误或运行异常。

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

## 类型感知检查

项目根目录存在 `tsconfig.json`，且本次检查包含 TypeScript 文件时，`basslint` 会通过内置的 `oxlint-tsgolint` 自动开启类型感知检查。例如，启用 `typescript/no-floating-promises` 后，Oxlint 可以报告未处理的 Promise。只检查 Markdown 或 JSON 时会跳过 Oxlint。

如需在项目中长期关闭，在 Oxlint 配置中设置 `options.typeAware: false`。命令行参数 `--type-aware` 和 `--no-type-aware` 优先于项目配置，仅对本次运行生效。需要完整的 TypeScript 编译诊断时，单独运行 `tsc --noEmit` 即可。

## 配置与预设

未检测到项目配置时，`basslint` 默认使用内置预设：

- **Oxlint（`@bassist/lint/oxlint`）**：启用 `typescript` 和 `oxc` 插件及 `browser` 环境，将 `correctness` 和 `suspicious` 设为 `error`、`pedantic` 设为 `warn`、`style` 设为 `off`，并放宽了 `typescript/no-explicit-any`、`max-lines` 等少量偏严规则。
- **Oxfmt（`@bassist/lint/oxfmt`）**：`printWidth: 80`、`semi: false`、`singleQuote: true`、`trailingComma: "all"`。

如果项目根目录已有 Oxlint 配置（`.oxlintrc.json(c)` 或 `oxlint.config.{ts,mts,cts,js,mjs,cjs}`）或 Oxfmt 配置（`.oxfmtrc.json(c)` 或 `oxfmt.config.{ts,mts,cts,js,mjs,cjs}`），对应工具会自动使用项目配置。

如需在模板生成的 Oxlint 配置中补充项目规则，可在 `rules` 中追加：

```js
// oxlint.config.mts
import preset from '@bassist/lint/oxlint' with { type: 'json' }
import structure from '@bassist/lint/structure' with { type: 'json' }

export default {
  ...preset,
  ...structure,
  rules: {
    ...preset.rules,
    ...structure.rules,
    'typescript/no-floating-promises': 'error',
  },
}
```

如需扩展格式化预设，可在 `oxfmt.config.mts` 中展开预设对象并覆盖对应选项：

```js
// oxfmt.config.mts
import preset from '@bassist/lint/oxfmt' with { type: 'json' }

export default {
  ...preset,
  semi: true,
}
```

### 可读性规则

简短的提前返回保留单行，过长的自动展开。此预设按需启用，`apply` 模板也默认关闭。单独使用时，在 `oxlint.config.mjs` 中导入并直接 `export default readability`。与模板组合时，沿用 `structure` 注册的 `@bassist/lint/plugin`，合并规则即可：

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

`rules` 最后一行展示默认值。`maxWidth` 接受正整数，选项类型为 `@bassist/lint/readability` 导出的 `GuardClauseBracesOptions`。搭配 Tailwind CSS 时，只需在 `structure.jsPlugins` 后追加 Tailwind CSS 插件。只想开启卫语句规则时，在 `jsPlugins` 中注册一次 `@bassist/lint/plugin`，直接配置该规则即可。

```js
// 修复前
if (!value) return []
if (fragments.length === 1) return toKeywordParts(value, keyword)

// 执行 npx basslint --fix 后
if (!value) return []
if (fragments.length === 1) {
  return toKeywordParts(value, keyword)
}
```

`bassist/guard-clause-braces` 检查没有花括号的单行 `if` 和 `else if` 提前返回。从物理行开头算到 `return` 语句结束，包含缩进和显式分号，排除尾注释和后续语句。默认恰好 60 列时允许保持单行。Tab 前进到下一个两列制表位，常见中日韩字符和 Emoji 字素按两列估算，普通英文字母按一列计算。实际显示宽度可能随字体变化。

已有的花括号保持原样。遇到 `@ts-expect-error` 等依赖行位置的指令时，可能需要手动修复。预设同时启用原生 `curly: ['error', 'multi-line']`，处理通用跨行控制语句。单行 `throw`、`break` 和 `continue` 不在卫语句规则的检查范围内。最终排版交给 Oxfmt，`maxWidth` 不影响格式化宽度。

### Tailwind CSS 检查与排序（按需启用）

使用 Tailwind CSS 4.1.17 或更高的 4.x 版本时，把包含 `@import 'tailwindcss'` 和项目主题的完整 CSS 入口传给 `tailwindcss()`。如果只传入组件库的主题文件，`text-sm` 等内置类名也可能被误报。`@bassist/lint` 已包含 `eslint-plugin-better-tailwindcss`，项目无需单独安装该插件。

使用 Node.js 22.18 或更高版本时，在项目根目录创建 `tailwind.lint.mts`，供两个工具共用：

```js
import { tailwindcss } from '@bassist/lint/tailwindcss'

export default tailwindcss({
  entryPoint: './src/styles/globals.css',
  whitelist: ['app-shell'],
})
```

`whitelist` 可省略。它只让未知类名检查跳过完全匹配的类名。Oxlint 仍会检查冲突、重复和废弃的类名。Oxfmt 负责排序，默认识别 `cn`、`clsx` 和 `cva` 调用。

```js
// oxlint.config.mts
import preset from '@bassist/lint/oxlint' with { type: 'json' }
import structure from '@bassist/lint/structure' with { type: 'json' }
import tw from './tailwind.lint.mts'

export default {
  ...preset,
  ...structure,
  ...tw.oxlint,
  jsPlugins: [...structure.jsPlugins, ...tw.oxlint.jsPlugins],
  rules: { ...preset.rules, ...structure.rules, ...tw.oxlint.rules },
}
```

```js
// oxfmt.config.mts
import preset from '@bassist/lint/oxfmt' with { type: 'json' }
import tw from './tailwind.lint.mts'

export default { ...preset, ...tw.oxfmt }
```

如果项目已有 `settings`，请将其与 `tw.oxlint.settings` 合并。

### 工程结构规则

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

两种预设都对 `*.test.*`、`*.spec.*` 以及 `test/`、`tests/`、`__test__/`、`__tests__/` 下的文件跳过行数和分层检查（包括严格模式），保留函数写法检查。如果项目已有 `overrides`，请将 `...structure.overrides` 放在数组开头。

在 Node.js 20.19 或 22.12–22.17 上，Oxlint 无法直接加载 `.mts`。请改用项目根目录的 `.oxlintrc.json`：

```json
{
  "extends": [
    "./node_modules/@bassist/lint/presets/oxlint.json",
    "./node_modules/@bassist/lint/presets/structure.json"
  ]
}
```

以下规则默认设为 `error`。若希望全部改为警告，将导入路径换成 `@bassist/lint/structure/warn`（JSON 配置中将 `structure.json` 换成 `structure-warn.json`），阈值不变。

- `bassist/no-unlayered-large-file`：文件超过 `maxLines`（默认 300 行），并且包含多个组件，或同时包含组件和 Hook 或工具函数时，提示可拆分的内容和目标目录。
- `bassist/no-flat-directory`：同一目录下平铺的源码文件超过 `max`（默认 8 个）且混有多种类型时，检查未分层的文件。单个文件达到 `fileLines`（默认 100 行）或目录累计达到 `directoryLines`（默认 400 行）就会报错。少于 `minLines`（默认 60 行）的文件始终豁免，但计入目录总数和总行数。行数不含空行和纯注释行。只统计直接子文件，跳过 `index.*`、测试文件、声明文件、纯类型和常量文件。`ignore` 接受要跳过的完整文件名。
- `max-lines-per-function`：Oxlint 内置规则，单个函数最多 150 行。两项行数检查都跳过空行和纯注释行。
- `func-style`：普通函数和具名导出使用函数表达式，推荐写成 `const double = (value) => value * 2`。
- `prefer-arrow-callback`：回调优先使用箭头函数。依赖动态 `this` 的回调可以保留普通函数。

目录检查优先采用默认导出，其次采用与文件名匹配的具名导出（含别名），最后按组件、Hook、工具函数的顺序选择。例如，`use-badge.tsx` 同时导出 `Badge` 和 `useBadge` 时，按 Hook 检查。插件也能识别由本地组件组成的对象和 `Object.assign` 形式的复合组件。同目录其他文件的类型由文件名和源码特征估算。

两条目录规则都按最近的可识别目录判断归属，并支持路由目录的 `-` 前缀，如 `-components/` 和 `-hooks/`。可用 `aliases` 补充以下默认目录：

- 组件：`components`、`modals`、`dialogs`、`widgets`、`ui`。
- Hook：`hooks`、`composables`。
- 工具函数：`utils`、`helpers`。

`bassist/no-flat-directory` 允许在 `store`、`stores`、`query`、`queries`、`models`、`services`、`config`、`i18n` 下按业务组织代码。例如，`stores/global` 跳过平铺检查，`stores/components` 按组件目录检查。`ignoreDirectories` 按完整目录名跳过指定目录及其子目录。大文件和函数检查仍然生效。

如需在小目录和业务目录中也强制分层，可单独开启 `bassist/layer-directory`。严格模式的 `layers` 会替换对应类型的默认目录。以下示例为平铺检查增加 `panels` 组件目录，跳过 `adapters` 和两个路由文件，并将严格模式的工具函数目录改为 `lib`：

```json
{
  "bassist/layer-directory": ["warn", { "layers": { "util": "lib" } }],
  "bassist/no-flat-directory": [
    "error",
    {
      "aliases": { "component": ["panels"] },
      "ignoreDirectories": ["adapters"],
      "ignore": ["page.tsx", "layout.tsx"]
    }
  ]
}
```

Oxlint 的 `jsPlugins` 仍处于 alpha 阶段。CLI 和 Oxc 的 VS Code 扩展都能显示插件报告的错误和警告。如果编辑器找不到 Oxlint，请在项目中安装 `oxlint` 并重启 Oxlint 服务。

## 许可证

[MIT](https://github.com/chengpeiquan/basslint/blob/main/LICENSE) © 2022-PRESENT [chengpeiquan](https://github.com/chengpeiquan)
