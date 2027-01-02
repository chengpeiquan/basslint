---
title: "layer-directory"
description: "Enforce a directory for each export type."
---

Even when a folder has only a few files, each file must live in the directory matching its role. The structure preset leaves this rule off by default; enable it in Vite+ with `strict: true`.

```text title="Before (flat in module root)"
src/player/
├── PlayerControls.tsx # Component outside components/ → triggers bassist/layer-directory
├── usePlayer.ts       # Hook outside hooks/           → triggers bassist/layer-directory
└── formatDuration.ts  # Utility outside utils/        → triggers bassist/layer-directory
```

```text title="After (grouped by export role)"
src/player/
├── components/
│   └── PlayerControls.tsx
├── hooks/
│   └── usePlayer.ts
└── utils/
    └── formatDuration.ts
```

## Configuration

Merge into `rules` in the structure preset configuration:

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

- `layers`: replace the default directory name for a given role.
- `aliases`: add extra accepted directory names.
- Strict checks also apply to small and domain-specific folders.

## Manual changes

Move code and update imports manually. The rule only reports findings. See [presets and test exclusions](/guide/presets/).
