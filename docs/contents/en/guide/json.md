---
title: "JSON / JSONC"
description: "Find duplicate keys and keep translations in natural key order."
---

```sh
npx basslint --content-only locales/
npx basslint --content-only --fix locales/
```

## Natural order

Each object is sorted recursively. Array order stays intact. The checker skips `package.json`.

```diff
 {
-  "item10": "Ten",
-  "item2": "Two"
+  "item2": "Two",
+  "item10": "Ten"
 }
```

## Manual review

When sorting JSONC, standalone `//` comments immediately above a key move with the key. Files with duplicate keys or ambiguous comment placement are left unchanged by `--fix` for manual editing.

For duplicate keys, choose the intended value and remove the other occurrence before rerunning the command.
