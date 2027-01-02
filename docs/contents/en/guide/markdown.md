---
title: "Markdown typography"
description: "Use the standalone CLI to fix spacing between Chinese text, Latin words and numbers."
---

```sh
npx basslint --content-only --fix README.md
```

## Before and after

```diff
- 用Rust写了3个工具。
+ 用 Rust 写了 3 个工具。
```

## Review code samples

The built-in [AutoCorrect](https://github.com/huacnlee/autocorrect) checker processes `.md` and `.markdown`. It can change strings inside fenced JavaScript examples. Review the diff before committing. Add files with exact test fixtures to `.basslintignore`.

[Ignore files and directories](/guide/cli/)
