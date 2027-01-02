---
title: "no-flat-directory"
description: "在混合目录变大时提示按职责整理文件。"
---

当同一个目录下平铺的文件越来越多，组件、Hook 和工具函数混在一起时，规则会提示按职责拆到子目录。下面这个目录平铺了 11 个文件（其中 8 个有效源码文件以上且包含超过 100 行的文件），按职责归类后即可通过：

```text title="整理前（11 个文件平铺在同一目录）"
src/player/
├── PlayerHeader.tsx
├── PlayerControls.tsx   # 105 行 → 触发 bassist/no-flat-directory
├── PlayerSettings.tsx
├── usePlayer.ts
├── usePlayerHotkeys.ts
├── usePlayerProgress.ts
├── formatDuration.ts
├── parseSubtitle.ts
├── constants.ts
├── types.ts
└── index.tsx
```

```text title="整理后（按职责拆分到对应子目录）"
src/player/
├── components/
│   ├── PlayerHeader.tsx
│   ├── PlayerControls.tsx
│   └── PlayerSettings.tsx
├── hooks/
│   ├── usePlayer.ts
│   ├── usePlayerHotkeys.ts
│   └── usePlayerProgress.ts
├── utils/
│   ├── formatDuration.ts
│   └── parseSubtitle.ts
├── constants.ts
├── types.ts
└── index.tsx
```

## 配置

将以下配置合并到工程结构预设的 `rules` 中：

```json
{
  "bassist/no-flat-directory": [
    "error",
    {
      "aliases": {
        "component": [
          "panels"
        ]
      },
      "ignoreDirectories": [
        "adapters"
      ],
      "ignore": [
        "page.tsx",
        "layout.tsx"
      ]
    }
  ]
}
```

## 触发条件与豁免

- **触发阈值**：直接子文件超过 `max`（默认 8 个）且混有多种类型时，单文件达到 `fileLines`（默认 100 行）或目录累计达到 `directoryLines`（默认 400 行）即报错。
- **短文件豁免**：低于 `minLines`（默认 60 行）的文件不会单独报错，但计入目录总数和总行数。行数不含空行和纯注释行。
- **自动跳过的文件**：`index.*`、测试文件、声明文件、纯类型和常量文件，以及 `ignore` 中指定的完整文件名。
- **业务目录**：允许在 `store`、`stores`、`query`、`queries`、`models`、`services`、`config`、`i18n` 下按业务组织代码；也可以用 `ignoreDirectories` 跳过指定目录及其子目录。

## 手动调整

规则只报告问题，请手动移动代码并更新导入路径。详见[配置预设与测试豁免](/zh/guide/presets/)。
