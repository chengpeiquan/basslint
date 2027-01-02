---
title: "JSON / JSONC"
description: "检查重复键，按自然顺序整理翻译文件。"
---

```sh
npx basslint --content-only locales/
npx basslint --content-only --fix locales/
```

## 自然排序

逐层对对象的键排序，保留数组顺序，跳过 `package.json`。

```diff
 {
-  "item10": "Ten",
-  "item2": "Two"
+  "item2": "Two",
+  "item10": "Ten"
 }
```

## 手动处理

JSONC 排序时，键上方独占一行的 `//` 注释会随对应键一起移动。如果存在重复键或注释归属不明确，`--fix` 会保持文件不变，需手动处理。

遇到重复键时，先确认要保留的值，删除重复项，再重新运行命令。
