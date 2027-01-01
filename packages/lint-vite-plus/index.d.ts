import type { OxfmtConfig } from 'vite-plus/fmt'
import type { AllowWarnDeny, OxlintConfig } from 'vite-plus/lint'

type Rule<Options> = AllowWarnDeny | [AllowWarnDeny, Options?]
type Layers<Value> = Partial<Record<'component' | 'hook' | 'util', Value>>

type BasslintRules = {
  'bassist/guard-clause-braces'?: Rule<{
    /** Positive display columns including indentation. Default: 60. */
    maxWidth?: number
  }>
  'bassist/layer-directory'?: Rule<{
    aliases?: Layers<string[]>
    layers?: Layers<string>
  }>
  'bassist/no-unlayered-large-file'?: Rule<{ maxLines?: number }>
  'bassist/no-flat-directory'?: Rule<{
    max?: number
    minLines?: number
    fileLines?: number
    directoryLines?: number
    ignore?: string[]
    ignoreDirectories?: string[]
    aliases?: Layers<string[]>
  }>
}

export interface LintConfigOptions extends OxlintConfig {
  base?: boolean
  structure?: boolean
  /** Enable single-line return guard checks and multi-line braces. Default: false. */
  readability?: boolean
  strict?: boolean
  react?: boolean
  vitest?: boolean
  rules?: OxlintConfig['rules'] & BasslintRules
}

export declare const testFiles: string[]
export declare const createLintConfig: (
  options?: LintConfigOptions,
) => OxlintConfig
export declare const createFmtConfig: (config?: OxfmtConfig) => OxfmtConfig
