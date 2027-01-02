---
title: "no-flat-directory"
description: "Group files by role as mixed folders grow."
---

When a directory grows flat with components, hooks, and utilities mixed together, this rule prompts you to organize files into role-based subfolders. In the example below, all 11 files sit flat in `src/player/` until grouped by role:

```text title="Before (11 files piled in one flat folder)"
src/player/
├── PlayerHeader.tsx
├── PlayerControls.tsx   # 105 lines → triggers bassist/no-flat-directory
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

```text title="After (grouped by responsibility)"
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

## Configuration

Merge into `rules` in the structure preset configuration:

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

## Thresholds and exemptions

- **Triggers**: more than `max` direct source files (default: 8) of mixed roles, when a file reaches `fileLines` (default: 100) or the folder reaches `directoryLines` (default: 400).
- **Short files**: files below `minLines` (default: 60) never trigger the rule on their own, though they still count toward folder totals. Blank and comment-only lines are excluded.
- **Ignored files**: `index.*`, tests, declarations, pure type or constant files, and exact filenames listed in `ignore`.
- **Domain folders**: `store`, `stores`, `query`, `queries`, `models`, `services`, `config`, and `i18n` may group files by domain. Use `ignoreDirectories` to skip additional subtrees.

## Manual changes

Move code and update imports manually. The rule only reports findings. See [presets and test exclusions](/guide/presets/).
