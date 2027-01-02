import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  utimesSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import test from 'node:test'
import { tailwindcss } from '@bassist/lint/tailwindcss'
import { tailwindcss as viteTailwind } from '../../lint-vite-plus/tailwindcss.mjs'
import { getClassifier } from '../plugins/tailwind-v3/classifier.mjs'

const workspace = resolve(import.meta.dirname, '../../..')

const fixture = (context) => {
  const root = mkdtempSync(join(tmpdir(), 'basslint-tailwind-'))
  context.after(() => rmSync(root, { recursive: true, force: true }))
  const write = (name, value) => {
    const path = join(root, name)
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, value)
  }
  const link = (name, target) => {
    const path = join(root, name)
    mkdirSync(dirname(path), { recursive: true })
    symlinkSync(resolve(workspace, target), path, 'junction')
  }
  write('package.json', '{"type":"module","private":true}')
  write('pnpm-workspace.yaml', 'packages: ["apps/*"]\n')
  for (const name of ['lint', 'lint-vite-plus']) {
    link(`node_modules/@bassist/${name}`, `packages/${name}`)
  }
  link(
    'node_modules/vite-plus',
    'packages/lint-vite-plus/node_modules/vite-plus',
  )
  for (const version of ['v3', 'v4']) {
    write(
      `apps/${version}/package.json`,
      `{"name":"${version}","type":"module"}`,
    )
    link(
      `apps/${version}/node_modules/tailwindcss`,
      `packages/lint/node_modules/${version === 'v3' ? 'tailwindcss-v3' : 'tailwindcss'}`,
    )
  }
  write(
    'apps/v3/tailwind.config.ts',
    `export default {
    content: ['./src/**/*.tsx'],
    presets: [{ theme: { extend: { colors: { ocean: '#036' } } } }],
    plugins: [({ addUtilities }) => addUtilities({ '.app-util': { display: 'block' } })],
  }`,
  )
  write(
    'apps/v4/app.css',
    `@import 'tailwindcss';\n@import './theme.css';\n@utility app-util { display: block; }`,
  )
  write(
    'apps/v4/theme.css',
    '@theme { --color-ocean: #036; }\n@layer components { .app-card { color: red; } }',
  )
  return { root, write, link }
}

void test('requires one matching Tailwind entry and validates exact whitelist semantics', (context) => {
  const { root, write } = fixture(context)
  const cwd = join(root, 'apps/v4')
  const options = {
    cwd,
    entryPoint: 'app.css',
    whitelist: ['app.badge', /^icon-/],
    functions: ['cn', 'combine', 'combine'],
  }
  const preset = tailwindcss(options)
  assert.deepEqual(viteTailwind(options), preset)
  assert.equal(preset.oxfmt.sortTailwindcss.stylesheet, join(cwd, 'app.css'))
  assert.deepEqual(preset.oxfmt.sortTailwindcss.functions, [
    'cn',
    'clsx',
    'cva',
    'combine',
  ])
  assert.deepEqual(
    preset.oxlint.rules['better-tailwindcss/no-unknown-classes'][1].ignore,
    ['^app\\.badge$', '^icon-'],
  )
  assert.throws(() => tailwindcss({ cwd }), /exactly one/)
  assert.throws(
    () => tailwindcss({ ...options, tailwindConfig: 'config.js' }),
    /exactly one/,
  )
  assert.throws(
    () => tailwindcss({ ...options, whitelist: [/foo/i] }),
    /without flags/,
  )
  assert.throws(
    () => tailwindcss({ ...options, entryPoint: 'missing.css' }),
    /missing.css/,
  )
  write('apps/v4/tailwind.config.js', 'export default {}')
  assert.throws(
    () => tailwindcss({ cwd, tailwindConfig: 'tailwind.config.js' }),
    /requires tailwindcss@\^3/,
  )
  write('app.css', '')
  assert.throws(
    () => tailwindcss({ cwd: root, entryPoint: 'app.css' }),
    /Cannot resolve tailwindcss/,
  )
})

void test('isolates v3 contexts and refreshes changed local presets', (context) => {
  const { root, write } = fixture(context)
  const cwd = join(root, 'apps/v3')
  const config = join(cwd, 'tailwind.config.cjs')
  write(
    'apps/v3/tailwind.config.cjs',
    `module.exports = { content: ['noop'], presets: [require('./theme.cjs')] }`,
  )
  write('apps/v3/theme.cjs', `module.exports = { prefix: 'tw-' }`)
  const classify = getClassifier(cwd, config)
  assert.equal(classify, getClassifier(cwd, config))
  assert.ok(classify('tw-flex'))
  assert.equal(classify('tw-flex').key, classify('tw-grid').key)
  assert.equal(classify('flex'), null)
  const other = getClassifier(cwd, join(cwd, 'tailwind.config.ts'))
  assert.equal(other('app-util').key, other('flex').key)
  assert.equal(other('tw-flex'), null)
  for (const [left, right] of [
    ['flex', 'md:grid'],
    ['p-4', 'px-2'],
    ['!p-4', 'p-2'],
    ['hover:flex', 'focus:grid'],
    ['[&>p]:flex', '[&>span]:grid'],
    ['translate-x-2', 'translate-y-4'],
    ['bg-red-500', 'bg-opacity-30'],
  ])
    assert.notEqual(other(left).key, other(right).key)
  write('apps/v3/theme.cjs', `module.exports = { prefix: 'new-' }`)
  const later = new Date(Date.now() + 2000)
  utimesSync(join(cwd, 'theme.cjs'), later, later)
  const refreshed = getClassifier(cwd, config)
  assert.equal(refreshed('tw-flex'), null)
  assert.ok(refreshed('new-flex'))
})

void test('resolves Tailwind from the app that owns the entry, including from the workspace root', (context) => {
  const { root, write } = fixture(context)
  for (const [version, options] of [
    ['v3', { tailwindConfig: './apps/v3/tailwind.config.ts' }],
    ['v4', { entryPoint: './apps/v4/app.css' }],
  ]) {
    const preset = tailwindcss({ cwd: root, ...options })
    const app = join(root, 'apps', version)
    assert.equal(preset.oxlint.settings['better-tailwindcss'].cwd, app)
    assert.equal(preset.oxfmt.sortTailwindcss.functions.length, 3)
  }
  const v3 = tailwindcss({
    cwd: root,
    tailwindConfig: './apps/v3/tailwind.config.ts',
  })
  assert.equal(
    v3.oxlint.settings['better-tailwindcss'].tailwindConfig,
    join(root, 'apps/v3/tailwind.config.ts'),
  )
  write(
    'apps/v3/src/Local.tsx',
    'export const Local = () => <div className="flex grid" />\n',
  )
  const classify = getClassifier(
    join(root, 'apps/v3'),
    join(root, 'apps/v3/tailwind.config.ts'),
  )
  assert.equal(classify('flex').key, classify('grid').key)
})

const trace = `const fs = require('node:fs')
for (const api of [fs, fs.promises]) {
  for (const key of ['readdir', 'readdirSync', 'opendir', 'opendirSync']) {
    const original = api[key]
    if (!original) continue
    api[key] = function (path, ...args) {
      if (String(path).includes('unrelated-tree')) fs.appendFileSync(process.env.TRACE_PATH, String(path))
      return original.call(this, path, ...args)
    }
  }
}
require('node:module').syncBuiltinESMExports()
fs.appendFileSync(process.env.TRACE_PATH, '.')`

for (const version of ['v3', 'v4']) {
  for (const vite of [false, true]) {
    void test(`${vite ? 'Vite+' : 'Oxlint/Oxfmt'} uses ${version} without crawling unrelated CSS`, (context) => {
      const { root, write, link } = fixture(context)
      const app = `apps/${version}`
      const cwd = join(root, app)
      const input = 'src/Demo.tsx'
      const source = `${app}/${input}`
      write(
        `${app}/.worktrees/unrelated-tree/node_modules/temp/demo.css`,
        '.appXbadge {}',
      )
      write(`${app}/unrelated-tree/tmp/demo.css`, '.appXbadge {}')
      link(`${app}/linked-unrelated-tree`, join(cwd, 'unrelated-tree'))
      write('trace.cjs', trace)
      const entry =
        version === 'v3'
          ? "tailwindConfig: './tailwind.config.ts'"
          : "entryPoint: './app.css', detectComponentClasses: true"
      const setup = `import { tailwindcss } from '@bassist/${vite ? 'lint-vite-plus' : 'lint'}/tailwindcss'
        const tw = tailwindcss({ cwd: import.meta.dirname, ${entry},
          whitelist: ['app.badge', /^icon-/], functions: ['combine'],
          selectors: [{ kind: 'attribute', name: '^wrapperClassName$', match: [{ type: 'strings' }] }],
        })`
      if (vite) {
        write(
          `${app}/vite.config.ts`,
          `${setup}
          import { defineConfig } from 'vite-plus'
          import { createFmtConfig, createLintConfig } from '@bassist/lint-vite-plus'
          export default defineConfig({ lint: createLintConfig({ ...tw.oxlint, options: { typeAware: false } }), fmt: createFmtConfig(tw.oxfmt) })`,
        )
      } else {
        for (const tool of ['oxlint', 'oxfmt'])
          write(
            `${app}/${tool}.config.mts`,
            `${setup}\nexport default tw.${tool}`,
          )
      }
      const tracePath = join(root, 'visits')
      const run = (expected, tool, ...flags) => {
        const command = resolve(
          workspace,
          `packages/${vite ? 'lint-vite-plus' : 'lint'}/node_modules/.bin/${vite ? 'vp' : `ox${tool}`}`,
        )
        const fromRoot = !vite && expected === 1
        const args = vite ? [tool] : []
        if (fromRoot) args.push('-c', `${app}/ox${tool}.config.mts`)
        const result = spawnSync(
          command,
          [...args, '--threads=1', ...flags, fromRoot ? source : input],
          {
            cwd: fromRoot ? root : cwd,
            encoding: 'utf8',
            timeout: 30000,
            env: {
              ...process.env,
              TRACE_PATH: tracePath,
              NODE_OPTIONS: `--require="${join(root, 'trace.cjs')}"`,
            },
          },
        )
        if (result.error) throw result.error
        const output = result.stdout + result.stderr
        assert.equal(result.status, expected, output)
        return output
      }
      write(
        source,
        `export const demo = <div className="appXbadge flex grid" wrapperClassName="bad-selector p-2 p-4" />
         combine('bad-call hover:p-1 hover:p-3')
         cn('bad-default md:flex md:hidden')
         clsx('w-[100px] w-[200px]')
         cva('text-sm text-lg', { variants: { color: { blue: 'bg-ocean bg-red-500' } } })`,
      )
      const invalid = run(1, 'lint')
      assert.match(invalid, /no-conflicting-classes/)
      for (const name of [
        'grid',
        'p-4',
        'hover:p-3',
        'md:hidden',
        'w-[200px]',
        'text-lg',
        'bg-red-500',
      ]) {
        assert.ok(
          invalid
            .split('\n')
            .some(
              (line) =>
                line.includes('Conflicting') && line.includes(`"${name}"`),
            ),
          invalid,
        )
      }
      for (const name of [
        'appXbadge',
        'bad-selector',
        'bad-call',
        'bad-default',
      ])
        assert.ok(invalid.includes(`Unknown class detected: ${name}`), invalid)
      write(
        source,
        `export const demo = <div className="app.badge icon-menu app-util${version === 'v4' ? ' app-card' : ''}" />
         export const cls = combine('bg-ocean flex')
         export const valid = cn(active ? 'flex' : 'hidden', 'p-4 px-2 text-sm text-red-500 flex md:grid hover:block')
         export const transforms = clsx('translate-x-2 translate-y-4 ring-2 shadow')`,
      )
      run(0, 'lint')
      run(0, 'fmt', '--write')
      assert.match(readFileSync(join(root, source), 'utf8'), /flex bg-ocean/)
      run(0, 'fmt', '--check')
      assert.match(readFileSync(tracePath, 'utf8'), /^\.+$/)
    })
  }
}
