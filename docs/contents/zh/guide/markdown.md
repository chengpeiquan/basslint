---
title: "Markdown 中文排版"
description: "用独立 CLI 调整中文与英文、数字之间的空格。"
---

```sh
npx basslint --content-only --fix README.md
```

## 修复前后

```diff
- 用Rust写了3个工具。
+ 用 Rust 写了 3 个工具。
```

## 检查代码示例

内置的 [AutoCorrect](https://github.com/huacnlee/autocorrect) 检查 `.md` 和 `.markdown`。JavaScript 代码块里的字符串也可能被修改，提交前请检查差异。需要逐字保留的测试文件可加入 `.basslintignore`。

[忽略文件和目录](/zh/guide/cli/)
