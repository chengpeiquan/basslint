import preset from '@bassist/lint/oxlint' with { type: 'json' }
import structure from '@bassist/lint/structure' with { type: 'json' }

export default {
  ...preset,
  ...structure,
  env: { browser: false, node: true },
  rules: {
    ...preset.rules,
    ...structure.rules,
    'require-unicode-regexp': 'off',
  },
}
