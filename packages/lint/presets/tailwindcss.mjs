import { readFileSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { getDefaultSelectors } from 'eslint-plugin-better-tailwindcss/api/defaults'
import satisfies from 'semver/functions/satisfies.js'
import { resolveTailwindProject } from '../plugins/tailwind-v3/project.mjs'

const pluginPath = fileURLToPath(
  import.meta.resolve('eslint-plugin-better-tailwindcss'),
)
const exact = (name) => `^${name.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')}$`
const defaultFunctions = ['cn', 'clsx', 'cva']

const pattern = (value) => {
  if (typeof value === 'string') return exact(value)
  if (value instanceof RegExp && !value.flags) return value.source
  throw new TypeError(
    'whitelist expects strings or regular expressions without flags',
  )
}

const file = (cwd, key, input) => {
  const path = resolve(cwd, input)
  if (!statSync(path, { throwIfNoEntry: false })?.isFile()) {
    throw new Error(`Expected a file for ${key}: ${path}`)
  }
  return path
}

const validate = (cwd, entry, v4) => {
  const project = resolveTailwindProject(cwd, entry)
  const { manifest } = project
  const { version } = JSON.parse(readFileSync(manifest, 'utf8'))
  const range = v4 ? '^4.1.17' : '^3.3.0'
  if (!satisfies(version, range)) {
    throw new Error(
      `${v4 ? 'entryPoint' : 'tailwindConfig'} requires tailwindcss@${range}; found ${version} at ${manifest}`,
    )
  }
}

const extendSelectors = (functions, selectors) => {
  const defaults = getDefaultSelectors()
  const extra = functions.flatMap((name) => {
    const matcher = exact(name)
    if (
      defaults.some((item) => item.kind === 'callee' && item.name === matcher)
    )
      return []
    return [
      {
        kind: 'callee',
        name: matcher,
        match: [{ type: 'strings' }, { type: 'objectKeys' }],
      },
    ]
  })
  return [...structuredClone(defaults), ...extra, ...selectors]
}

export const tailwindcss = (options = {}) => {
  const {
    entryPoint,
    tailwindConfig,
    whitelist = [],
    functions = [],
    selectors = [],
    detectComponentClasses,
    tsconfig,
  } = options
  const cwd = resolve(options.cwd ?? process.cwd())
  const v4 = entryPoint !== undefined
  if (v4 === (tailwindConfig !== undefined)) {
    throw new Error(
      'Specify exactly one of tailwindConfig (v3) or entryPoint (v4)',
    )
  }
  if (!v4 && detectComponentClasses !== undefined) {
    throw new Error('detectComponentClasses requires a v4 entryPoint')
  }
  const path = v4
    ? file(cwd, 'entryPoint', entryPoint)
    : file(cwd, 'tailwindConfig', tailwindConfig)
  if (v4 ? !path.endsWith('.css') : !/\.[cm]?[jt]s$/u.test(path)) {
    throw new Error(
      v4
        ? 'entryPoint expects a CSS file'
        : 'tailwindConfig expects a JS or TS file',
    )
  }
  const target = resolveTailwindProject(cwd, path)
  validate(cwd, path, v4)
  const projectCwd = target.cwd
  const names = [...new Set([...defaultFunctions, ...functions])]
  const settings = {
    cwd: projectCwd,
    ...(v4 ? { entryPoint: path } : { tailwindConfig: path }),
    ...(detectComponentClasses && { detectComponentClasses }),
    ...(tsconfig !== undefined && {
      tsconfig: file(cwd, 'tsconfig', tsconfig),
    }),
    ...((selectors.length || functions.length) && {
      selectors: extendSelectors(names, selectors),
    }),
  }
  return {
    oxlint: {
      jsPlugins: [
        v4
          ? pluginPath
          : fileURLToPath(
              new URL('../plugins/tailwind-v3/index.mjs', import.meta.url),
            ),
      ],
      settings: { 'better-tailwindcss': settings },
      rules: {
        'better-tailwindcss/enforce-consistent-class-order': 'off',
        'better-tailwindcss/enforce-consistent-line-wrapping': 'off',
        'better-tailwindcss/no-unnecessary-whitespace': 'off',
        'better-tailwindcss/no-duplicate-classes': 'warn',
        'better-tailwindcss/no-concatenated-classes': 'error',
        'better-tailwindcss/no-conflicting-classes': 'error',
        'better-tailwindcss/no-deprecated-classes': v4 ? 'warn' : 'off',
        'better-tailwindcss/enforce-canonical-classes': v4 ? 'warn' : 'off',
        'better-tailwindcss/no-unknown-classes': [
          'error',
          { ignore: whitelist.map(pattern) },
        ],
      },
    },
    oxfmt: {
      sortTailwindcss: {
        ...(v4 ? { stylesheet: path } : { config: path }),
        functions: names,
      },
    },
  }
}
