#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import { existsSync, statSync, unlinkSync, writeFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { createRequire } from 'node:module'
import { dirname, extname, resolve } from 'node:path'
import { nativeChecker } from './native.mjs'
import { parseArgs } from 'node:util'
import { convertPathToPattern, globby } from 'globby'

const require = createRequire(import.meta.url)
const source = /\.[cm]?[jt]sx?$/
const content = /\.(?:jsonc?|md|markdown)$/
const contentExtensions = ['json', 'jsonc', 'md', 'markdown']
const extensions = [
  'js',
  'jsx',
  'ts',
  'tsx',
  'mjs',
  'mts',
  'cjs',
  'cts',
  ...contentExtensions,
]

const lintBackend = () => {
  const manifest = require.resolve('tsrs/package.json')
  const directory = dirname(manifest)
  const name = 'tsrs-lint'
  if (process.platform !== 'win32')
    return resolve(directory, require(manifest).bin[name])
  for (const bin of [
    resolve(import.meta.dirname, '../node_modules/.bin'),
    resolve(directory, '../.bin'),
  ]) {
    for (const extension of ['exe', 'cmd']) {
      const shim = resolve(bin, `${name}.${extension}`)
      if (existsSync(shim)) return shim
    }
  }
  throw new Error(
    'Missing tsrs-lint launcher. Reinstall @bassist/lint with binary links enabled.',
  )
}

const run = (command, args, env = process.env) => {
  const result = spawnSync(command, args, { stdio: 'inherit', env })
  if (result.error) throw result.error
  return result.status ?? 1
}

const toolEntry = (tool) => {
  const manifest = require.resolve(`${tool}/package.json`)
  return resolve(dirname(manifest), require(manifest).bin[tool])
}

const projectConfig = (tool) => {
  const configNames = [
    `.${tool}rc.json`,
    `.${tool}rc.jsonc`,
    ...['ts', 'mts', 'cts', 'js', 'mjs', 'cjs'].map(
      (ext) => `${tool}.config.${ext}`,
    ),
  ]
  return configNames.find((name) => existsSync(name))
}

const configArgs = (tool) => {
  const config = projectConfig(tool)
  if (!config) return ['-c', require.resolve(`@bassist/lint/${tool}`)]
  return /\.[cm]?js$/.test(config) ? ['-c', resolve(config)] : []
}

const oxc = (tool, options, files, config = configArgs(tool)) => {
  const env =
    tool === 'oxlint'
      ? { ...process.env, OXLINT_TSGOLINT_PATH: lintBackend() }
      : process.env
  return run(
    process.execPath,
    [toolEntry(tool), ...config, ...options, ...files],
    env,
  )
}

const lintScripts = (files, flags) => {
  const args = flags.fix ? ['--fix'] : []
  const lint = () => oxc('oxlint', args, files)
  if (flags['type-aware'] || flags['type-check']) {
    args.push('--type-aware')
    if (flags['type-check']) args.push('--type-check')
    return lint()
  }
  const auto =
    files.some((file) => /\.[cm]?tsx?$/.test(file)) &&
    existsSync('tsconfig.json')
  const disable = flags['no-type-aware']
  const config = projectConfig('oxlint')
  if ((auto || disable) && config) {
    const printed = spawnSync(
      process.execPath,
      [toolEntry('oxlint'), ...configArgs('oxlint'), '--print-config'],
      { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
    )
    if (printed.error) throw printed.error
    if (printed.status !== 0)
      throw new Error(
        printed.stderr || printed.stdout || 'Unable to resolve Oxlint config',
      )
    const options = JSON.parse(printed.stdout).options
    if (disable && (options?.typeAware || options?.typeCheck)) {
      const json = /\.jsonc?$/.test(config)
      const path = resolve(`.basslint-${randomUUID()}.${json ? 'json' : 'mjs'}`)
      const override = { typeAware: false, typeCheck: false }
      const contents = json
        ? JSON.stringify({ extends: [`./${config}`], options: override })
        : `import base from './${config}'; export default { ...base, options: { ...base.options, ...${JSON.stringify(override)} } }`
      writeFileSync(path, contents, { flag: 'wx', mode: 0o600 })
      try {
        return oxc('oxlint', args, files, ['-c', path])
      } finally {
        unlinkSync(path)
      }
    }
    if (options?.typeAware !== undefined) return lint()
  }
  if (auto && !disable) args.push('--type-aware')
  return lint()
}

const main = async () => {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      fix: { type: 'boolean' },
      'content-only': { type: 'boolean' },
      'type-aware': { type: 'boolean' },
      'type-check': { type: 'boolean' },
      'no-type-aware': { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
  })
  if (values.help) {
    console.log(
      'Usage: basslint [--fix] [--content-only | --type-aware | --type-check | --no-type-aware] [file or directory ...]\n' +
        '  --type-check  Include TypeScript diagnostics and enable type-aware linting.',
    )
    return 0
  }
  if (values['type-aware'] && values['no-type-aware'])
    throw new Error('Choose either --type-aware or --no-type-aware')
  if (values['type-check'] && values['no-type-aware'])
    throw new Error(
      '--type-check requires type-aware linting; remove --no-type-aware',
    )
  const contentOnly = values['content-only']
  if (
    contentOnly &&
    (values['type-aware'] || values['no-type-aware'] || values['type-check'])
  )
    throw new Error('--content-only cannot be combined with type-aware flags')
  const selected = contentOnly ? contentExtensions : extensions
  const patterns = (positionals.length ? positionals : ['.']).map((input) => {
    const directory = statSync(input).isDirectory()
    if (!directory && !source.test(input) && !content.test(input))
      throw new Error(`Unsupported extension: ${extname(input)}`)
    const path = convertPathToPattern(input)
    return directory ? `${path}/**/*.{${selected.join(',')}}` : path
  })
  const files = await globby(patterns, {
    absolute: true,
    dot: true,
    gitignore: true,
    ignoreFiles: '.basslintignore',
    followSymbolicLinks: false,
    ignore: [
      '**/{.git,node_modules,dist,target,coverage,.turbo}/**',
      '**/package-lock.json',
    ],
  })
  const scripts = contentOnly ? [] : files.filter((file) => source.test(file))
  const documents = files.filter((file) => content.test(file))
  const binary = documents.length ? nativeChecker() : null
  let status = 0
  if (scripts.length) {
    status = lintScripts(scripts, values)
    status = Math.max(
      status,
      oxc('oxfmt', [values.fix ? '--write' : '--check'], scripts),
    )
  }
  if (binary) {
    status = Math.max(
      status,
      run(binary, values.fix ? ['--fix', ...documents] : documents),
    )
  }
  return status
}

try {
  process.exitCode = await main()
} catch (error) {
  console.error(`basslint: ${error.message}`)
  process.exitCode = 2
}
