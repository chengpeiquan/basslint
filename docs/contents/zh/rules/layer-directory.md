---
title: "layer-directory"
description: "按导出类型强制指定文件所在目录。"
---

即使目录里只有两三个文件，也要按职责放进对应子目录。工程结构预设默认关闭此规则，在 Vite+ 中可通过 `strict: true` 开启。

```text title="整理前（直接平铺在模块根目录）"
src/player/
├── PlayerControls.tsx # 组件未放在 components/ → 触发 bassist/layer-directory
├── usePlayer.ts       # Hook 未放在 hooks/     → 触发 bassist/layer-directory
└── formatDuration.ts  # 工具未放在 utils/      → 触发 bassist/layer-directory
```

```text title="整理后（按导出类型归入对应目录）"
src/player/
├── components/
│   └── PlayerControls.tsx
├── hooks/
│   └── usePlayer.ts
└── utils/
    └── formatDuration.ts
```

## 配置

将以下配置合并到工程结构预设的 `rules` 中：

```json
{
  "bassist/layer-directory": [
    "error",
    {
      "layers": {
        "util": "lib"
      }
    }
  ]
}
```

- `layers`：替换指定类型的默认目录名。
- `aliases`：增加额外可接受的目录名。
- 严格模式对小目录和业务目录同样生效。

## 手动调整

规则只报告问题，请手动移动代码并更新导入路径。详见[配置预设与测试豁免](/zh/guide/presets/)。
