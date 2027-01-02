type Matcher =
  | { type: 'strings' }
  | { type: 'objectKeys' | 'objectValues'; path?: string }
type Target = 'first' | 'last' | 'all' | number
type SelectorPath =
  | { name: string; path?: string }
  | { path: string; name?: string }

export type TailwindSelector = {
  match?: readonly (
    | Matcher
    | { type: 'anonymousFunctionReturn'; match: readonly Matcher[] }
  )[]
} & (
  | { kind: 'attribute' | 'variable'; name: string }
  | ({ kind: 'tag' } & SelectorPath)
  | ({
      kind: 'callee'
      targetArgument?: Target
      targetCall?: Target
    } & SelectorPath)
)

type V3 = {
  tailwindConfig: string
  entryPoint?: never
  detectComponentClasses?: never
}
type V4 = {
  entryPoint: string
  tailwindConfig?: never
  detectComponentClasses?: boolean
}

export type TailwindcssOptions = {
  cwd?: string
  tsconfig?: string
  whitelist?: readonly (string | RegExp)[]
  functions?: readonly string[]
  selectors?: readonly TailwindSelector[]
} & (V3 | V4)

export type TailwindcssPreset<
  Options extends TailwindcssOptions = TailwindcssOptions,
> = {
  oxlint: {
    jsPlugins: string[]
    settings: {
      'better-tailwindcss': {
        cwd: string
        tsconfig?: string
        selectors?: TailwindSelector[]
      } & (Options extends V3 ? V3 : V4)
    }
    rules: Record<
      string,
      'off' | 'warn' | 'error' | ['error', { ignore: string[] }]
    >
  }
  oxfmt: {
    sortTailwindcss: { functions: string[] } & (Options extends V3
      ? { config: string }
      : { stylesheet: string })
  }
}

export declare const tailwindcss: <Options extends TailwindcssOptions>(
  options: Options,
) => TailwindcssPreset<Options>
