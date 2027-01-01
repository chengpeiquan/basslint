import fmt from '#shared/oxfmt' with { type: 'json' }
import lint from '#shared/oxlint' with { type: 'json' }
import readabilityPreset from '#shared/readability' with { type: 'json' }
import structurePreset from '#shared/structure' with { type: 'json' }

const plugin = '@bassist/lint-vite-plus/plugin'
export const testFiles = structurePreset.overrides.flatMap(({ files }) => files)

const mergeJsPlugins = (entries) => {
  const plugins = new Map()
  for (const entry of entries) {
    const { name, specifier } =
      typeof entry === 'string'
        ? {
            name: entry === plugin ? 'bassist' : undefined,
            specifier: entry,
          }
        : entry
    const key = JSON.stringify([name, specifier])
    if (!plugins.has(key)) plugins.set(key, entry)
  }
  return [...plugins.values()]
}

export const createLintConfig = ({
  base = true,
  structure = true,
  readability = false,
  strict = false,
  react = false,
  vitest = false,
  ...config
} = {}) => {
  if (strict && !structure) throw new Error('strict requires structure checks')
  const usePlugin = structure || readability
  if (usePlugin && config.jsPlugins === null)
    throw new Error('Basslint checks require jsPlugins')

  const defaults = base ? lint : {}
  const checks = structure ? structuredClone(structurePreset) : {}
  const plugins = new Set(defaults.plugins)
  if (react) plugins.add('react')
  if (vitest) plugins.add('vitest')
  for (const plugin of config.plugins ?? []) plugins.add(plugin)
  const typeAware = config.options?.typeAware ?? true
  return {
    ...config,
    options: { typeAware, typeCheck: typeAware, ...config.options },
    ...(base && {
      categories: { ...defaults.categories, ...config.categories },
      env: { ...defaults.env, ...config.env },
    }),
    ...(plugins.size && { plugins: [...plugins] }),
    ...(usePlugin && {
      jsPlugins: mergeJsPlugins([plugin, ...(config.jsPlugins ?? [])]),
    }),
    ...(structure && {
      overrides: [...checks.overrides, ...(config.overrides ?? [])],
    }),
    rules: {
      ...defaults.rules,
      ...checks.rules,
      ...(readability && structuredClone(readabilityPreset.rules)),
      ...(strict && { 'bassist/layer-directory': 'error' }),
      ...config.rules,
    },
  }
}

export const createFmtConfig = (config = {}) => ({ ...fmt, ...config })
