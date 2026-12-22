import type { OxlintConfig } from 'oxlint'

export declare const tailwindcss: (options: {
  entryPoint: string
  whitelist?: readonly string[]
}) => {
  oxlint: {
    jsPlugins: string[]
    settings: { 'better-tailwindcss': { entryPoint: string } }
    rules: NonNullable<OxlintConfig['rules']>
  }
  oxfmt: {
    sortTailwindcss: { stylesheet: string; functions: string[] }
  }
}
