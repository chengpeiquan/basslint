import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import vitePlus from '../packages/lint-vite-plus/package.json' with { type: 'json' }
import { releaseVersion } from './platforms.mjs'

const archive =
  process.argv[2] === '--archive'
    ? resolve(
        `dist/release/bassist-lint-vite-plus-${releaseVersion(process.argv[3])}.tgz`,
      )
    : undefined
const root = mkdtempSync(join(tmpdir(), 'basslint-vp-'))
const modules = join(root, 'node_modules')
const write = (path, text) => {
  const file = join(root, path)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, text)
}
const run = (directory, tool, expected, ...args) => {
  const result = spawnSync(join(modules, '.bin', tool), args, {
    cwd: join(root, directory),
    encoding: 'utf8',
    shell: process.platform === 'win32',
  })
  if (result.error) throw result.error
  const output = result.stdout + result.stderr
  assert.equal(result.status, expected, output)
  return output
}
const config = (extras = '') => {
  write(
    'vite.config.ts',
    `import { defineConfig } from 'vite-plus'
import { createLintConfig, createFmtConfig } from '@bassist/lint-vite-plus'
export default defineConfig({
  lint: createLintConfig({ strict: true, ${extras} }),
  fmt: createFmtConfig({ printWidth: 100, semi: true }),
})\n`,
  )
}

try {
  write('package.json', '{"private":true,"type":"module"}')
  if (archive) {
    const vpVersion = releaseVersion(
      process.argv[4] ?? vitePlus.devDependencies['vite-plus'],
    )
    execFileSync(
      'npm',
      [
        'install',
        '--ignore-scripts',
        '--no-audit',
        '--no-fund',
        archive,
        `vite-plus@${vpVersion}`,
        'typescript@7.1.2',
        '@types/node@24',
        'react@19',
        '@types/react@19',
      ],
      { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' },
    )
    const lock = JSON.parse(
      readFileSync(join(root, 'package-lock.json'), 'utf8'),
    )
    const installed = Object.keys(lock.packages)
    execFileSync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        `import { tailwindcss } from '@bassist/lint-vite-plus/tailwindcss'
         import assert from 'node:assert/strict'
         assert.equal(typeof tailwindcss, 'function')
         assert.throws(() => tailwindcss({ tailwindConfig: './missing.js' }))`,
      ],
      { cwd: root, stdio: 'inherit' },
    )
    for (const dependency of [
      'oxlint',
      'oxfmt',
      'oxlint-tsgolint',
      '@bassist/lint',
    ]) {
      const matches = installed.filter((path) =>
        path.endsWith(`node_modules/${dependency}`),
      )
      assert.equal(
        matches.length,
        ['oxlint', 'oxfmt'].includes(dependency) ? 1 : 0,
        dependency,
      )
    }
  } else {
    symlinkSync(resolve(process.argv[2], 'node_modules'), modules, 'junction')
  }
  const tsconfig = JSON.stringify({
    compilerOptions: {
      strict: true,
      noEmit: true,
      module: 'esnext',
      moduleResolution: 'bundler',
      target: 'es2022',
      jsx: 'react-jsx',
      skipLibCheck: true,
    },
  })
  write('tsconfig.json', tsconfig)
  config(`rules: { 'typescript/no-floating-promises': 'error' }`)
  write(
    'src/main.ts',
    "export const wrong: number = 'text';\nPromise.resolve(42);\nexport const sum = () => 1;\n",
  )
  write('src/main.test.ts', 'export const sample = () => 1;\n')
  const check = run('.', 'vp', 1, 'check', 'src', '--threads=1')
  assert.match(check, /layer-directory/)
  assert.match(check, /TS2322/)
  assert.match(check, /no-floating-promises/)
  assert.doesNotMatch(check, /Move main\.test/)
  write('src/main.ts', 'export const value = 1;\n')
  config('readability: true')
  write(
    'src/guard.ts',
    `const check = (value: string) => {
  if (value.length === 1) return value.toUpperCase().slice(0, 10);
  return value;
};
export const result = check('example');\n`,
  )
  assert.match(
    run('.', 'vp', 1, 'lint', '--threads=1', 'src/guard.ts'),
    /guard-clause-braces/u,
  )
  run('.', 'vp', 0, 'check', '--fix', 'src/guard.ts')
  assert.match(
    readFileSync(join(root, 'src/guard.ts'), 'utf8'),
    /=== 1\) \{\n    return value/u,
  )
  rmSync(join(root, 'src/guard.ts'))
  const line = `export const list = ['${'a'.repeat(31)}', '${'b'.repeat(31)}'];`
  write('src/list.ts', line.slice(0, -1))
  run('.', 'vp', 0, 'fmt', '--threads=1', '--write', 'src/list.ts')
  assert.equal(readFileSync(join(root, 'src/list.ts'), 'utf8'), `${line}\n`)
  config(`react: true, vitest: true, rules: {
    'react/jsx-key': 'error', 'vitest/no-focused-tests': 'error',
  }`)
  write('src/Card.tsx', 'export const Card = () => [<div />];\n')
  write(
    'src/Card.spec.ts',
    "import { it } from 'vite-plus/test';\nit.only('case', () => {});\n",
  )
  const react = run('.', 'vp', 1, 'lint', '--threads=1', 'src')
  assert.match(react, /jsx-key/)
  assert.match(react, /Move Card\.tsx to components/)
  assert.match(react, /no-focused-tests/)
  write('src/Card.tsx', 'export const card = <div />;\n')
  write('src/Card.spec.ts', 'export const helper = () => 1;\n')
  write(
    'types.ts',
    `import { createLintConfig, createFmtConfig } from '@bassist/lint-vite-plus'
createLintConfig({ rules: { 'bassist/layer-directory': ['error', { layers: { util: 'lib' } }] } })
createLintConfig({ rules: { 'bassist/no-flat-directory': ['error', { max: 'wrong' }] } })
createFmtConfig({ semi: 'wrong' })
createLintConfig({ readability: true, rules: { 'bassist/guard-clause-braces': ['error', { maxWidth: 60 }] } })
createLintConfig({ readability: true, rules: { 'bassist/guard-clause-braces': ['error', { maxWidth: 'wrong' }] } })\n`,
  )
  const diagnostics = run('.', 'tsc', 2, '--noEmit')
  assert.match(diagnostics, /types\.ts\(3,/)
  assert.match(diagnostics, /types\.ts\(4,/)
  assert.doesNotMatch(diagnostics, /types\.ts\(5,/u)
  assert.match(diagnostics, /types\.ts\(6,/u)
  rmSync(join(root, 'types.ts'))
  if (archive) {
    write(
      'tailwind.ts',
      `import { createLintConfig, createFmtConfig } from '@bassist/lint-vite-plus'
import { tailwindcss } from '@bassist/lint-vite-plus/tailwindcss'
const tw = tailwindcss({ tailwindConfig: './tailwind.config.ts', whitelist: [/^icon-/] })
createLintConfig(tw.oxlint)
createFmtConfig(tw.oxfmt)\n`,
    )
  }
  run('.', 'tsc', 0, '--noEmit')
  write('pnpm-workspace.yaml', 'packages: ["packages/*"]\n')
  write('packages/app/package.json', '{"name":"app","private":true}')
  write('packages/app/tsconfig.json', tsconfig)
  write('packages/app/src/useData.ts', 'export const useData = () => 1;\n')
  const member = run('packages/app', 'vp', 1, 'check', 'src', '--threads=1')
  assert.match(member, /Move useData\.ts to hooks/)
  write('packages/app/src/useData.ts', 'export const value = 1;\n')
  run('packages/app', 'vp', 0, 'check', 'src', '--threads=1')
  console.log('Verified Vite+ lint, types, formatting and workspace')
} finally {
  rmSync(root, { recursive: true, force: true })
}
