import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { executable } from '../scripts/lsp.mjs'
import { fileURLToPath } from 'node:url'
import {
  createFmtConfig,
  createLintConfig,
} from '../../lint-vite-plus/index.mjs'

const cli = fileURLToPath(new URL('../bin/basslint.mjs', import.meta.url))
const [major, minor] = process.versions.node.split('.').map(Number)
const supportsTsConfig = major > 22 || (major === 22 && minor >= 18)

void test('combines Vite+ presets before project rules and overrides', () => {
  const override = { files: ['src/**'], rules: { 'func-style': 'off' } }
  const extra = { name: 'extra', specifier: './extra.mjs' }
  const config = createLintConfig({
    strict: true,
    react: true,
    vitest: true,
    plugins: ['react', 'node'],
    jsPlugins: ['@bassist/lint-vite-plus/plugin', extra, { ...extra }],
    overrides: [override],
    settings: { react: { version: '19' } },
    rules: { 'prefer-arrow-callback': 'off' },
    env: { browser: false },
    options: { typeCheck: false },
  })
  assert.deepEqual(config.plugins, [
    'typescript',
    'oxc',
    'react',
    'vitest',
    'node',
  ])
  assert.deepEqual(config.jsPlugins, ['@bassist/lint-vite-plus/plugin', extra])
  assert.deepEqual(config.options, { typeAware: true, typeCheck: false })
  assert.equal(config.settings.react.version, '19')
  assert.equal(config.env.browser, false)
  assert.equal(config.rules['prefer-arrow-callback'], 'off')
  assert.equal(config.rules['bassist/layer-directory'], 'error')
  assert.equal(config.rules['max-lines-per-function'][0], 'error')
  assert.equal(config.overrides[0].rules['bassist/layer-directory'], 'off')
  assert.deepEqual(config.overrides[1], override)
  config.overrides[0].files.length = 0
  const defaults = createLintConfig()
  assert.ok(defaults.overrides[0].files.length)
  assert.deepEqual(defaults.plugins, ['typescript', 'oxc'])
  assert.equal(defaults.rules['bassist/layer-directory'], undefined)
  assert.deepEqual(defaults.options, { typeAware: true, typeCheck: true })
  assert.deepEqual(createFmtConfig({ printWidth: 100, semi: true }), {
    printWidth: 100,
    semi: true,
    singleQuote: true,
    trailingComma: 'all',
  })
})

void test('allows base and structure checks to be selected independently', () => {
  assert.equal(createLintConfig({ base: false }).categories, undefined)
  const config = createLintConfig({
    structure: false,
    options: { typeAware: false },
  })
  assert.equal(config.jsPlugins, undefined)
  assert.equal(config.rules['max-lines-per-function'], 'off')
  assert.deepEqual(config.options, { typeAware: false, typeCheck: false })
  assert.throws(() => createLintConfig({ structure: false, strict: true }))
  assert.throws(() => createLintConfig({ jsPlugins: null }))
})

void test('ships editor settings for every supported language in the apply preset', () => {
  const readJson = (path) =>
    JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
  const preset = readJson('../preset.json')
  const settingsPath = '.vscode/settings.json'
  assert.ok(preset.include.includes(settingsPath))
  const settings = readJson(
    `../../../${preset.source.directory}/${settingsPath}`,
  )
  for (const language of [
    'javascript',
    'javascriptreact',
    'typescript',
    'typescriptreact',
    'json',
    'jsonc',
    'markdown',
  ]) {
    assert.deepEqual(settings[`[${language}]`], {
      'editor.defaultFormatter': 'oxc.oxc-vscode',
      'editor.formatOnSave': true,
      'editor.formatOnSaveMode': 'file',
    })
  }
  assert.equal(
    settings['editor.codeActionsOnSave']['source.fixAll.oxc'],
    'always',
  )
})

const fixture = (context) => {
  const cwd = mkdtempSync(join(tmpdir(), 'basslint-cli-'))
  context.after(() => {
    rmSync(cwd, { recursive: true, force: true })
  })
  return {
    cwd,
    write: (name, text) => {
      writeFileSync(join(cwd, name), text)
    },
    read: (name) => readFileSync(join(cwd, name), 'utf8'),
    run: (...args) => {
      const result = spawnSync(process.execPath, [cli, ...args], {
        cwd,
        encoding: 'utf8',
      })
      return { code: result.status, output: result.stdout + result.stderr }
    },
  }
}

const linkLint = (project) => {
  const scope = join(project.cwd, 'node_modules', '@bassist')
  mkdirSync(scope, { recursive: true })
  symlinkSync(
    fileURLToPath(new URL('../', import.meta.url)),
    join(scope, 'lint'),
    'junction',
  )
}

void test('readability is independent and shares the Vite+ plugin', () => {
  const plugin = '@bassist/lint-vite-plus/plugin'
  const name = 'bassist/guard-clause-braces'
  assert.equal(createLintConfig().rules[name], undefined)
  const only = createLintConfig({
    base: false,
    structure: false,
    readability: true,
  })
  assert.deepEqual(only.jsPlugins, [plugin])
  assert.deepEqual(only.rules[name], ['error', { maxWidth: 60 }])
  assert.deepEqual(only.rules.curly, ['error', 'multi-line'])
  assert.equal(only.overrides, undefined)
  only.rules[name][1].maxWidth = 12
  const combined = createLintConfig({
    readability: true,
    jsPlugins: [plugin, { name: 'bassist', specifier: plugin }],
    rules: { curly: 'off' },
  })
  assert.deepEqual(combined.jsPlugins, [plugin])
  assert.deepEqual(combined.rules[name], ['error', { maxWidth: 60 }])
  assert.equal(combined.rules.curly, 'off')
  assert.equal(combined.rules['bassist/no-flat-directory'], 'error')
  assert.throws(() =>
    createLintConfig({ structure: false, readability: true, jsPlugins: null }),
  )
})

const guards = (context, options = {}) => {
  const project = fixture(context)
  linkLint(project)
  project.write(
    '.oxlintrc.json',
    JSON.stringify({
      jsPlugins: ['@bassist/lint/plugin'],
      rules: {
        curly: ['error', 'multi-line'],
        'bassist/guard-clause-braces': ['error', options],
      },
    }),
  )
  return (source, fix = true, expected = 0) => {
    project.write('guard.tsx', source)
    const result = spawnSync(
      process.execPath,
      [executable('oxlint'), ...(fix ? ['--fix'] : []), 'guard.tsx'],
      { cwd: project.cwd, encoding: 'utf8' },
    )
    const output = result.stdout + result.stderr
    assert.equal(result.status, expected, output)
    return fix ? project.read('guard.tsx') : output
  }
}

void test('counts indentation, semicolons and graphemes but not trailing comments', (context) => {
  const run = guards(context)
  const start = "  if (ok) return '"
  const fill = 'a'.repeat(60 - start.length - 3)
  const lines = ['ab', '中', '👩🏽‍💻', 'e\u0301a'].map(
    (suffix) => `${start}${fill}${suffix}'`,
  )
  lines.push(lines[0].replace('  ', '\t'))
  const source = `export const check = (ok: boolean) => {\n${lines.map((line) => `${line} // keep\n${line};`).join('\n')}\n}`
  const fixed = run(source)
  assert.equal(fixed.match(/if \(ok\) \{/gu).length, lines.length)
  for (const line of lines) assert.ok(fixed.includes(`${line} // keep`))
  assert.equal(run(fixed), fixed)
})

void test('preserves JSX, TS, comments, nested branches, ASI and CRLF', (context) => {
  const run = guards(context, { maxWidth: 12 })
  const source = `export const check = (ok: boolean, other: boolean) => {
  if (ok) /* reason */ return <div /> // keep
  else if (other)return (ok as boolean);
  if (other) if (ok) return true; else return false
  if (ok) return
  other.toString()
  if (ok) { return true }
  if (ok) throw new Error('keep')
}`.replaceAll('\n', '\r\n')
  const fixed = run(source)
  assert.ok(
    fixed.includes('/* reason */ {\r\n    return <div />\r\n  } // keep'),
  )
  assert.ok(fixed.includes('else if (other) {\r\n    return (ok as boolean);'))
  assert.ok(fixed.includes('return true;\r\n  } else return false'))
  assert.ok(fixed.includes('return\r\n  }\r\n  other.toString()'))
  assert.ok(fixed.includes('if (ok) { return true }'))
  assert.ok(fixed.includes("if (ok) throw new Error('keep')"))
})

void test('delegates multiline guards to curly and leaves line directives intact', (context) => {
  const run = guards(context, { maxWidth: 10 })
  const source = `export const check = (ok: boolean) => {
  if (ok)
    return true
  // @ts-expect-error missing symbol
  if (ok) return missing
}`
  const output = run(source, false, 1)
  assert.equal(output.match(/\(curly\)/gu).length, 1)
  assert.equal(output.match(/guard-clause-braces/gu).length, 1)
  assert.match(
    run(source, true, 1),
    /missing symbol\n  if \(ok\) return missing/u,
  )
})

void test('CLI combines presets once and formats fixed guards idempotently', (context) => {
  const project = fixture(context)
  linkLint(project)
  project.write(
    'oxlint.config.mjs',
    `import structure from '@bassist/lint/structure' with { type: 'json' }
import readability from '@bassist/lint/readability' with { type: 'json' }
export default { ...structure, rules: { ...structure.rules, ...readability.rules } }`,
  )
  project.write(
    'sample.ts',
    `export const show = (fragments: string[], value: string) => {
  if (!value) return ''
  if (fragments.length === 1) return value.toUpperCase().trim()
  return value
}\n`,
  )
  assert.match(project.run('sample.ts').output, /guard-clause-braces/u)
  const fix = project.run('--fix', 'sample.ts')
  assert.equal(fix.code, 0, fix.output)
  const result = project.read('sample.ts')
  assert.match(
    result,
    /if \(!value\) return ''\n  if \(fragments.length === 1\) \{\n    return value.toUpperCase\(\).trim\(\)\n  \}/u,
  )
  assert.equal(project.run('sample.ts').code, 0)
})

void test('apply template enables structure errors and keeps test overrides', (context) => {
  const project = fixture(context)
  linkLint(project)
  const template = readFileSync(
    new URL('../template/oxlint.config.mts', import.meta.url),
    'utf8',
  )
  project.write(
    supportsTsConfig ? 'oxlint.config.mts' : 'oxlint.config.mjs',
    template,
  )
  const source = `export const Card = () => <div />\nexport const useCount = () => {\n${'  void 0\n'.repeat(300)}  return 1\n}\n`
  project.write('Card.tsx', source)
  project.write('Card.test.tsx', source)
  const check = project.run('Card.tsx')
  assert.equal(check.code, 1, check.output)
  assert.match(check.output, /error.*no-unlayered-large-file/)
  assert.match(check.output, /error.*max-lines-per-function/)
  const tests = project.run('Card.test.tsx')
  assert.equal(tests.code, 0, tests.output)
  assert.doesNotMatch(
    tests.output,
    /no-unlayered-large-file|max-lines-per-function/,
  )
})

const enableStructure = (project, rules = {}, severity = 'error') => {
  linkLint(project)
  if (supportsTsConfig) {
    project.write(
      'oxlint.config.mts',
      `
      import preset from '@bassist/lint/oxlint' with { type: 'json' }
      import structure from '@bassist/lint/structure${severity === 'warn' ? '/warn' : ''}' with { type: 'json' }
      export default {
        ...preset,
        ...structure,
        rules: { ...preset.rules, ...structure.rules, ...${JSON.stringify(rules)} },
      }
    `,
    )
  } else {
    project.write(
      '.oxlintrc.json',
      JSON.stringify({
        extends: [
          './node_modules/@bassist/lint/presets/oxlint.json',
          `./node_modules/@bassist/lint/presets/structure${severity === 'warn' ? '-warn' : ''}.json`,
        ],
        rules,
      }),
    )
  }
}

void test('loads Tailwind checks and sorting without a project-level lint plugin', async (context) => {
  const project = fixture(context)
  linkLint(project)
  symlinkSync(
    fileURLToPath(new URL('../node_modules/tailwindcss', import.meta.url)),
    join(project.cwd, 'node_modules', 'tailwindcss'),
    'junction',
  )
  project.write(
    'app.css',
    `@import 'tailwindcss';\n@theme { --color-ocean: #036; }\n`,
  )
  const options = { entryPoint: './app.css', whitelist: ['app.badge'] }
  if (supportsTsConfig) {
    for (const tool of ['oxlint', 'oxfmt']) {
      project.write(
        `${tool}.config.mts`,
        `import { tailwindcss } from '@bassist/lint/tailwindcss'
        export default tailwindcss(${JSON.stringify(options)}).${tool}\n`,
      )
    }
  } else {
    const { tailwindcss } = await import('@bassist/lint/tailwindcss')
    const { oxlint, oxfmt } = tailwindcss({ ...options, cwd: project.cwd })
    project.write('.oxlintrc.json', JSON.stringify(oxlint))
    project.write('.oxfmtrc.json', JSON.stringify(oxfmt))
  }
  project.write(
    'Demo.tsx',
    'export const Demo = () => <div className="flex grid appXbadge" />\n',
  )
  const invalid = project.run('Demo.tsx')
  assert.equal(invalid.code, 1, invalid.output)
  assert.match(invalid.output, /no-conflicting-classes/)
  assert.match(invalid.output, /no-unknown-classes/)
  project.write(
    'Demo.tsx',
    `export const Demo = () => <div className="app.badge bg-ocean flex" />\n`,
  )
  const fix = project.run('--fix', 'Demo.tsx')
  assert.equal(fix.code, 0, fix.output)
  assert.match(project.read('Demo.tsx'), /app\.badge flex bg-ocean/)
  const check = project.run('Demo.tsx')
  assert.equal(check.code, 0, check.output)
})

const mixed = `export const Card = () => <div />
export const Badge = () => <span />
export const useCount = () => 1
export const double = (value: number) => value * 2
`

void test('opts into large file errors and excludes blank and comment lines', (context) => {
  const project = fixture(context)
  const boundary = mixed + 'void 0\n'.repeat(296) + '\n/* first\nsecond */\n'
  project.write('Large.tsx', boundary + 'void 0 // trailing\n')
  project.write('Boundary.tsx', boundary)
  project.write('Small.tsx', mixed)
  project.write(
    'Single.tsx',
    `export const Single = () => {\n${'  void 0\n'.repeat(301)}  return <div />\n}\n`,
  )
  const files = ['Large.tsx', 'Boundary.tsx', 'Small.tsx', 'Single.tsx']
  const baseline = project.run(...files)
  assert.equal(baseline.code, 0, baseline.output)
  assert.doesNotMatch(baseline.output, /bassist\(|max-lines-per-function/)
  enableStructure(project)
  const check = project.run(...files)
  assert.equal(check.code, 1, check.output)
  assert.match(
    check.output,
    /(?=.*Large\.tsx)(?=.*error).*no-unlayered-large-file.*301 lines with 2 components, 1 hook, 1 utility function/,
  )
  assert.equal(check.output.match(/no-unlayered-large-file/g)?.length, 1)
  assert.match(
    check.output,
    /(?=.*Single\.tsx)(?=.*error).*max-lines-per-function/,
  )
  assert.doesNotMatch(check.output, /layer-directory/)
})

void test('reports files from 100 code lines in small mixed directories over the file limit', (context) => {
  const project = fixture(context)
  const hook = 'export const useCount = () => 1\n' + 'void 0\n'.repeat(99)
  const component = 'export const Card = () => <div />\n'
  const large = component + 'void 0\n'.repeat(99)
  const nested = 'components/ui'
  mkdirSync(join(project.cwd, nested), { recursive: true })
  for (let index = 0; index < 8; index++) {
    project.write(`Card${index}.tsx`, component)
    project.write(`${nested}/card-${index}.tsx`, component)
  }
  project.write('Card0.tsx', large)
  project.write(`${nested}/card-0.tsx`, large)
  project.write(
    'Card1.tsx',
    component + 'void 0\n'.repeat(98) + '\n/* first\nsecond */\n',
  )
  project.write(`${nested}/useCount.ts`, hook)
  project.write('useCount.ts', hook)
  const baseline = project.run('useCount.ts')
  assert.equal(baseline.code, 0, baseline.output)
  assert.doesNotMatch(baseline.output, /no-flat-directory/)
  enableStructure(project)
  const short = project.run('Card1.tsx', `${nested}/card-0.tsx`)
  assert.equal(short.code, 0, short.output)
  assert.doesNotMatch(short.output, /no-flat-directory/)
  const check = project.run('useCount.ts', 'Card0.tsx')
  assert.equal(check.code, 1, check.output)
  assert.match(
    check.output,
    /error.*no-flat-directory.*9 mixed source files.*useCount\.ts.*100 lines.*hooks/,
  )
  assert.match(check.output, /error.*no-flat-directory.*Card0\.tsx.*components/)
  assert.equal(check.output.match(/no-flat-directory/g)?.length, 2)
  project.write('Card8.tsx', component)
  rmSync(join(project.cwd, 'useCount.ts'))
  assert.doesNotMatch(project.run('Card0.tsx').output, /no-flat-directory/)
})

void test('counts eligible siblings once and exempts files under 60 lines even at 400 total', (context) => {
  const project = fixture(context)
  enableStructure(project)
  const card = 'export const Card = () => <div />\n'
  const hook = 'export const useCount = () => 1\n'
  const lines = (count) => 'void 0\n'.repeat(count)
  project.write('Card.tsx', card + lines(59))
  project.write('Small.tsx', card + lines(58) + '\n// trailing\n')
  for (let index = 0; index < 6; index++) {
    project.write(`useCount${index}.ts`, hook + lines(39))
  }
  project.write('index.ts', hook + lines(100))
  project.write('other.test.ts', hook + lines(100))
  const last = hook + lines(39) + '\n/* first\nsecond */\n// last\n'
  project.write('useLast.ts', last)
  const below = project.run('Card.tsx')
  assert.equal(below.code, 0, below.output)
  assert.doesNotMatch(below.output, /no-flat-directory/)
  project.write('useLast.ts', last + 'void 0 // inline\n')
  const check = project.run('Card.tsx', 'Small.tsx')
  assert.equal(check.code, 1, check.output)
  assert.match(
    check.output,
    /no-flat-directory.*400 lines total.*Card\.tsx.*60 lines/,
  )
  assert.equal(check.output.match(/no-flat-directory/g)?.length, 1)
})

const flatRule = { max: 1, minLines: 1, fileLines: 1 }

void test('recognizes layer aliases and still reports misplaced siblings', (context) => {
  const project = fixture(context)
  enableStructure(project, {
    'bassist/no-flat-directory': [
      'error',
      { ...flatRule, aliases: { component: ['panels'] } },
    ],
  })
  const files = []
  for (const directory of [
    'modals',
    'dialogs',
    'routes/-components',
    'widgets',
    'ui',
    'panels',
    'helpers',
    'composables',
    'routes/-hooks',
  ]) {
    mkdirSync(join(project.cwd, directory), { recursive: true })
    const file = ['composables', 'routes/-hooks'].includes(directory)
      ? 'useCard.ts'
      : directory === 'helpers'
        ? 'format.ts'
        : 'Card.tsx'
    project.write(
      `${directory}/${file}`,
      file === 'Card.tsx'
        ? 'export const Card = () => <div />\n'
        : `export const ${file.split('.')[0]} = () => 1\n`,
    )
    project.write(
      `${directory}/extra.ts`,
      directory === 'helpers'
        ? 'export const useExtra = () => 1\n'
        : 'export const extra = () => 1\n',
    )
    files.push(`${directory}/${file}`)
  }
  const valid = project.run(...files)
  assert.equal(valid.code, 0, valid.output)
  const misplaced = project.run('modals/extra.ts', 'helpers/extra.ts')
  assert.match(misplaced.output, /no-flat-directory.*extra\.ts.*utils/)
  assert.match(misplaced.output, /no-flat-directory.*extra\.ts.*hooks/)
})

void test('exempts business directories only from flat checks and respects nested layers', (context) => {
  const project = fixture(context)
  enableStructure(project, {
    'bassist/no-flat-directory': [
      'error',
      { ...flatRule, ignoreDirectories: ['adapters'] },
    ],
    'bassist/no-unlayered-large-file': ['error', { maxLines: 3 }],
  })
  const files = []
  for (const directory of [
    'stores/global',
    'store',
    'queries/modules',
    'query',
    'config',
    'models',
    'services',
    'i18n',
    'adapters',
    'stores/components',
    'storefront',
  ]) {
    mkdirSync(join(project.cwd, directory), { recursive: true })
    project.write(
      `${directory}/useCartStore.ts`,
      'export const useCartStore = () => 1\n',
    )
    project.write(`${directory}/cart.ts`, 'export const sum = () => 1\n')
    if (!['stores/components', 'storefront'].includes(directory))
      files.push(directory)
  }
  const valid = project.run(...files)
  assert.equal(valid.code, 0, valid.output)
  project.write('config/Card.tsx', mixed)
  const check = project.run(
    'config/Card.tsx',
    'stores/components/useCartStore.ts',
    'storefront/cart.ts',
  )
  assert.match(check.output, /no-unlayered-large-file/)
  assert.match(check.output, /no-flat-directory.*useCartStore/)
  assert.match(check.output, /no-flat-directory.*cart\.ts/)
  assert.equal(check.output.match(/no-flat-directory/g)?.length, 2)
})

void test('prefers the matching named export and recognizes compound components', (context) => {
  const project = fixture(context)
  enableStructure(project, { 'bassist/layer-directory': 'error' })
  mkdirSync(join(project.cwd, 'components'))
  mkdirSync(join(project.cwd, 'hooks'))
  project.write(
    'components/settings-layout.tsx',
    `const Root = () => <div />
export const format = () => 1
export const SettingsLayout = { Root } as const
`,
  )
  project.write(
    'hooks/use-badge.tsx',
    `export const Badge = () => <span />
export const useBadge = () => 1
`,
  )
  project.write(
    'hooks/use-selection.tsx',
    `export const Option = () => <span />
const useOptions = (() => 1) satisfies () => number
export { useOptions as useSelection }
`,
  )
  const valid = project.run('components', 'hooks')
  assert.equal(valid.code, 0, valid.output)
  project.write(
    'Panel.tsx',
    `const Root = () => <div />
export const Panel = Object.assign(Root, { Root })
`,
  )
  assert.match(
    project.run('Panel.tsx').output,
    /layer-directory.*Panel\.tsx to components/,
  )
})

const declarations = `export function double(value: number) {
  return value * 2
}
export const values = [1].map(function (value) {
  return double(value)
})
`

void test('prefers arrow functions but preserves callbacks with dynamic this', (context) => {
  const project = fixture(context)
  project.write('declarations.ts', declarations)
  project.write(
    'callbacks.js',
    `export const values = [1].map((value) => value * 2)
export const bound = values.map(
  function (value) {
    return value * this.factor
  },
  { factor: 2 },
)
`,
  )
  const baseline = project.run('declarations.ts')
  assert.equal(baseline.code, 0, baseline.output)
  enableStructure(project)
  const check = project.run('declarations.ts')
  assert.equal(check.code, 1, check.output)
  assert.match(check.output, /error.*func-style/)
  assert.match(check.output, /error.*prefer-arrow-callback/)
  const valid = project.run('callbacks.js')
  assert.equal(valid.code, 0, valid.output)
})

for (const severity of ['error', 'warn']) {
  void test(`${severity} preset skips only size and layer checks in tests`, async (context) => {
    if (severity === 'warn') await import('../scripts/build-structure-warn.mjs')
    const project = fixture(context)
    enableStructure(
      project,
      {
        'bassist/layer-directory': severity,
        'bassist/no-flat-directory': [severity, { max: 1 }],
      },
      severity,
    )
    const source = `${mixed}export const run = () => {\n${'  void 0\n'.repeat(297)}}\n`
    const paths = ['Card.test.tsx', 'Card.spec.tsx']
    mkdirSync(join(project.cwd, 'src/__test__'), { recursive: true })
    paths.push('src/__test__/Card.tsx')
    for (const directory of [
      'test',
      'src/tests',
      'src/__tests__/nested',
      'src/__test__',
    ]) {
      mkdirSync(join(project.cwd, directory), { recursive: true })
      project.write(
        `${directory}/useCount.ts`,
        'export const useCount = () => 1\n',
      )
      paths.push(`${directory}/Card.tsx`)
    }
    for (const path of paths) project.write(path, source)
    const tests = project.run(...paths)
    assert.equal(tests.code, 0, tests.output)
    assert.doesNotMatch(tests.output, /bassist\(|max-lines-per-function/)

    project.write('test/helpers.ts', declarations)
    const style = project.run('test/helpers.ts')
    assert.match(style.output, /func-style/)
    assert.match(style.output, /prefer-arrow-callback/)

    project.write('Card.tsx', source)
    project.write('useCount.ts', 'export const useCount = () => 1\n')
    const regular = project.run('Card.tsx')
    assert.match(regular.output, /max-lines-per-function/)
    assert.match(regular.output, /no-unlayered-large-file/)
    assert.match(regular.output, /no-flat-directory/)
    assert.match(regular.output, /layer-directory/)
  })
}

void test('the generated warn preset keeps all structure checks non-blocking', async (context) => {
  await import('../scripts/build-structure-warn.mjs')
  const project = fixture(context)
  enableStructure(project, {}, 'warn')
  project.write('Large.tsx', mixed + 'void 0\n'.repeat(297))
  project.write(
    'long.ts',
    `${declarations}export const long = () => {\n${'  void 0\n'.repeat(149)}}\n`,
  )
  for (let index = 0; index < 7; index++) {
    project.write(`useCount${index}.ts`, 'export const useCount = () => 1\n')
  }
  const check = project.run('Large.tsx', 'long.ts')
  assert.equal(check.code, 0, check.output)
  assert.match(check.output, /warning.*no-unlayered-large-file/)
  assert.match(check.output, /warning.*no-flat-directory/)
  assert.match(check.output, /warning.*max-lines-per-function/)
  assert.match(check.output, /warning.*func-style/)
  assert.match(check.output, /warning.*prefer-arrow-callback/)
})

void test('excludes ignored files, declarations, constants and tests from the flat directory limit', (context) => {
  const project = fixture(context)
  enableStructure(project, {
    'bassist/no-flat-directory': [
      'error',
      {
        max: 2,
        minLines: 4,
        fileLines: 5,
        directoryLines: 6,
        ignore: ['page.tsx'],
      },
    ],
  })
  const hook = 'export const useCount = () => 1\n'
  for (const name of [
    'index.ts',
    'useX.test.ts',
    'useY.spec.ts',
    'types.d.ts',
    'page.tsx',
    'useCount.ts',
  ]) {
    project.write(name, hook)
  }
  project.write('constants.ts', 'export const count = 1\n')
  project.write('types.ts', 'export type Callback = () => void\n')
  project.write('Card.tsx', mixed)
  const boundary = project.run('Card.tsx')
  assert.equal(boundary.code, 0, boundary.output)
  assert.doesNotMatch(boundary.output, /no-flat-directory/)
  project.write('useMore.ts', hook)
  const check = project.run('Card.tsx')
  assert.equal(check.code, 1, check.output)
  assert.match(check.output, /error.*no-flat-directory/)
})

void test('recognizes wrapped components and enforces the main export layer only on request', (context) => {
  const project = fixture(context)
  enableStructure(project, {
    'bassist/layer-directory': ['warn', { layers: { util: 'lib' } }],
    'bassist/no-unlayered-large-file': ['warn', { maxLines: 3 }],
  })
  project.write(
    'state.ts',
    'export const helper = () => 1\nconst useCount = () => helper()\nexport default useCount\n',
  )
  project.write(
    'widgets.tsx',
    `export const Card = React.memo(() => null)
export const Badge = forwardRef(render)
export const Pane = defineComponent({})
export const Icon = component$(render)
`,
  )
  mkdirSync(join(project.cwd, 'lib'))
  const util = 'export const sum = () => 1\n'
  project.write('sum.ts', util)
  project.write('lib/sum.ts', util)
  mkdirSync(join(project.cwd, 'components'))
  project.write(
    'components/analytics.tsx',
    'export const helper = () => 1\nexport const Analytics: React.FC = () => null\n',
  )
  const check = project.run(
    'state.ts',
    'widgets.tsx',
    'sum.ts',
    'lib',
    'components',
  )
  assert.equal(check.code, 0, check.output)
  assert.match(check.output, /layer-directory.*state\.ts to hooks/)
  assert.match(check.output, /layer-directory.*widgets\.tsx to components/)
  assert.match(check.output, /no-unlayered-large-file.*4 components/)
  assert.match(check.output, /layer-directory.*sum\.ts to lib/)
  assert.equal(check.output.match(/layer-directory/g)?.length, 3)
})

void test('checks mixed files without writing and fixes them idempotently', (context) => {
  const project = fixture(context)
  const original = {
    'hello.ts': 'export const hello="world";',
    'guide.md': '# 使用Rust\n',
    'strings.jsonc': '{"item10":0,"item2":1}',
  }
  for (const [name, text] of Object.entries(original)) project.write(name, text)
  project.write('.gitignore', 'generated/\n')
  mkdirSync(join(project.cwd, 'generated'))
  project.write('generated/bad.json', 'invalid')
  const check = project.run()
  assert.notEqual(check.code, 0)
  for (const [name, text] of Object.entries(original)) {
    assert.ok(check.output.includes(name), check.output)
    assert.equal(project.read(name), text)
  }
  for (let index = 0; index < 2; index++) {
    const fix = project.run('--fix')
    assert.equal(fix.code, 0, fix.output)
    assert.equal(project.read('hello.ts'), "export const hello = 'world'\n")
    assert.equal(project.read('guide.md'), '# 使用 Rust\n')
    assert.equal(project.read('strings.jsonc'), '{"item2":1,"item10":0}')
  }
  assert.equal(project.run().code, 0)
})

void test('content-only skips Oxc and keeps native path, ignore and fix semantics', (context) => {
  const project = fixture(context)
  for (const tool of ['oxlint', 'oxfmt']) {
    project.write(`${tool}.config.mjs`, `throw new Error('unexpected ${tool}')`)
  }
  project.write('hello.ts', 'export const hello="world";')
  project.write('README.md', '# 使用Rust\n')
  mkdirSync(join(project.cwd, 'locales'))
  project.write('locales/zh.jsonc', '{"item10":10,"item2":2}')
  project.write('.gitignore', 'locales/generated.json\n')
  project.write('.basslintignore', 'locales/skip.json\n')
  project.write('locales/generated.json', 'invalid')
  project.write('locales/skip.json', 'invalid')
  project.write('dup.json', '{"a":1,"a":2}')
  const run = (...args) => project.run('--content-only', ...args)
  assert.equal(run('hello.ts').code, 0)
  assert.equal(run('README.md', 'locales').code, 1)
  const fix = run('--fix', 'README.md', 'locales', 'hello.ts')
  assert.equal(fix.code, 0, fix.output)
  assert.equal(project.read('hello.ts'), 'export const hello="world";')
  assert.equal(project.read('README.md'), '# 使用 Rust\n')
  assert.equal(project.read('locales/zh.jsonc'), '{"item2":2,"item10":10}')
  const duplicate = run('--fix')
  assert.equal(duplicate.code, 1, duplicate.output)
  assert.match(duplicate.output, /dup\.json/)
  assert.equal(project.read('dup.json'), '{"a":1,"a":2}')
  assert.equal(run('--type-aware').code, 2)
  assert.equal(run('missing.md').code, 2)
})

void test('adds compiler diagnostics only on request and honors type overrides', (context) => {
  const project = fixture(context)
  project.write(
    'tsconfig.json',
    '{"compilerOptions":{"strict":true,"target":"ES2022"}}',
  )
  project.write(
    'main.ts',
    'export const count: number = "wrong";\nPromise.resolve(42);\n',
  )
  project.write('.oxfmtrc.json', '{"semi":true}')
  const config = (enabled) =>
    project.write(
      '.oxlintrc.json',
      JSON.stringify({
        options: { typeAware: enabled, typeCheck: enabled },
        plugins: ['typescript'],
        rules: { 'typescript/no-floating-promises': 'error' },
      }),
    )
  config(false)
  const baseline = project.run('main.ts')
  assert.equal(baseline.code, 0, baseline.output)
  const aware = project.run('--type-aware', 'main.ts')
  assert.match(aware.output, /no-floating-promises/)
  assert.doesNotMatch(aware.output, /TS2322/)
  const check = project.run('--type-check', 'main.ts')
  assert.equal(check.code, 1, check.output)
  assert.match(check.output, /TS2322/)
  assert.match(check.output, /no-floating-promises/)
  config(true)
  assert.match(project.run('main.ts').output, /TS2322/)
  const disabled = project.run('--no-type-aware', 'main.ts')
  assert.equal(disabled.code, 0, disabled.output)
  project.write('main.ts', 'export const count: number = 42;\n')
  const valid = project.run('--type-aware', '--type-check', 'main.ts')
  assert.equal(valid.code, 0, valid.output)
})

void test('documents --type-check and rejects conflicting modes', (context) => {
  const project = fixture(context)
  assert.match(project.run('--help').output, /--type-check/)
  for (const flag of ['--no-type-aware', '--content-only']) {
    const invalid = project.run('--type-check', flag)
    assert.equal(invalid.code, 2, invalid.output)
    assert.ok(invalid.output.includes(flag), invalid.output)
  }
})

void test('uses JavaScript project configs for lint, type-aware overrides and format', (context) => {
  const project = fixture(context)
  project.write('tsconfig.json', '{"compilerOptions":{"strict":true}}')
  project.write(
    'oxlint.config.mjs',
    `export default { options: { typeAware: true }, plugins: ['typescript'], rules: { 'typescript/no-floating-promises': 'error', 'no-console': 'error' } }`,
  )
  project.write(
    'oxfmt.config.mjs',
    `export default { semi: false, singleQuote: true }`,
  )
  project.write('check.ts', 'console.log("check");\nPromise.resolve(1);\n')
  const check = project.run('check.ts')
  assert.match(check.output, /no-console/)
  assert.match(check.output, /no-floating-promises/)
  const disabled = project.run('--no-type-aware', 'check.ts')
  assert.match(disabled.output, /no-console/)
  assert.doesNotMatch(disabled.output, /no-floating-promises/)
  project.write('check.ts', 'export const name = "check";\n')
  const fix = project.run('--fix', 'check.ts')
  assert.equal(fix.code, 0, fix.output)
  assert.equal(project.read('check.ts'), "export const name = 'check'\n")
})

void test('honors project config and reports type-aware rules', (context) => {
  const project = fixture(context)
  project.write(
    'tsconfig.json',
    '{"compilerOptions":{"strict":true,"target":"ES2022"}}',
  )
  project.write(
    '.oxlintrc.json',
    '{"plugins":["typescript"],"rules":{"typescript/no-floating-promises":"error"}}',
  )
  project.write('.oxfmtrc.json', '{"semi":true}')
  project.write('main.ts', 'Promise.resolve(42);\n')
  const check = project.run('main.ts')
  assert.notEqual(check.code, 0)
  assert.match(check.output, /no-floating-promises/)
  assert.equal(project.run('--no-type-aware', 'main.ts').code, 0)
  for (const typeAware of [false, true]) {
    project.write(
      '.oxlintrc.json',
      JSON.stringify({
        options: { typeAware },
        plugins: ['typescript'],
        rules: { 'typescript/no-floating-promises': 'error' },
      }),
    )
    assert.equal(project.run('main.ts').code, typeAware ? 1 : 0)
    const override = project.run(
      typeAware ? '--no-type-aware' : '--type-aware',
      'main.ts',
    )
    assert.equal(override.code, typeAware ? 0 : 1, override.output)
  }
  project.write('main.ts', 'void Promise.resolve(42)\n')
  const fix = project.run('--type-aware', '--fix', 'main.ts')
  assert.equal(fix.code, 0, fix.output)
  assert.equal(project.read('main.ts'), 'void Promise.resolve(42);\n')
})
