import type defaults from './structure.json'

declare const preset: {
  jsPlugins: ['@bassist/lint/plugin']
  overrides: {
    files: string[]
    rules: Record<keyof (typeof defaults.overrides)[number]['rules'], 'off'>
  }[]
  rules: Record<
    Exclude<
      keyof typeof defaults.rules,
      'func-style' | 'max-lines-per-function'
    >,
    'error'
  > & {
    'func-style': [
      'error',
      'expression',
      { overrides: { namedExports: 'expression' } },
    ]
    'max-lines-per-function': [
      'error',
      { max: 150; skipBlankLines: true; skipComments: true },
    ]
  }
}
export default preset
