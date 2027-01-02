---
title: "no-unlayered-large-file"
description: "Split large component files with multiple responsibilities."
---

A 1,200-line `Player.tsx` piles UI components, state hooks, and helper functions into a single file. Keep the entry component and extract the rest into role-based folders. The rule triggers above 300 lines when multiple roles are mixed; a single component alone will not trigger it.

```text title="Before (1,200 lines)"
src/player/
└── Player.tsx   # components, hooks, and utilities in one file
```

```text title="After (split by responsibility)"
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

## Configuration

Merge into `rules` in the structure preset configuration:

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

When a file exceeds `maxLines` (default: 300) and contains multiple components or mixes a component with hooks or utilities, the rule reports what to extract and where to move it.

## Manual changes

Move code and update imports manually. The rule only reports findings. See [presets and test exclusions](/guide/presets/).
