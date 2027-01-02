---
title: "no-unlayered-large-file"
description: "拆分同时承担多种职责的大型组件文件。"
---

一个 1,200 行的 `Player.tsx` 同时堆了界面组件、状态 Hook 和数据格式化函数。保留入口组件，其余按职责拆到对应子目录。默认超过 300 行且混有多种职责时触发，只定义一个组件时不会报错。

```text title="拆分前（1,200 行）"
src/player/
└── Player.tsx   # 组件、Hook 与工具函数全堆在一个文件
```

```text title="拆分后（按职责分层）"
src/player/
├── components/
│   └── PlayerControls.tsx
├── hooks/
│   ├── usePlayer.ts
│   └── usePlayerHotkeys.ts
├── utils/
│   ├── formatDuration.ts
│   └── parseSubtitle.ts
└── Player.tsx
```

## 配置

将以下配置合并到工程结构预设的 `rules` 中：

```json
{
  "bassist/no-unlayered-large-file": [
    "error",
    {
      "maxLines": 300
    }
  ]
}
```

当文件超过 `maxLines`（默认 300 行），且包含多个组件，或同时包含组件、Hook 与工具函数时，规则会提示应该拆出的内容和目标目录。

## 手动调整

规则只报告问题，请手动移动代码并更新导入路径。详见[配置预设与测试豁免](/zh/guide/presets/)。
