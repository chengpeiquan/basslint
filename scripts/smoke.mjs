import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { platformId } from '../packages/lint/bin/native.mjs'
import { platforms, releaseVersion } from './platforms.mjs'

const version = releaseVersion(process.argv[2])
const id = platformId(
  process.platform,
  process.arch,
  process.report.getReport().header.glibcVersionRuntime,
)
assert.equal(id, process.argv[3] ?? id)
const cwd = mkdtempSync(join(tmpdir(), 'basslint-install-'))
const write = (path, text) => writeFileSync(join(cwd, path), text)
const read = (path) => readFileSync(join(cwd, path), 'utf8')
const run = (expected, ...args) => {
  const result = spawnSync(
    process.execPath,
    ['node_modules/@bassist/lint/bin/basslint.mjs', ...args],
    { cwd, encoding: 'utf8' },
  )
  const output = result.stdout + result.stderr
  assert.equal(result.status, expected, output)
  return output
}

try {
  write('package.json', JSON.stringify({ private: true, type: 'module' }))
  const archives = ['lint', `lint-${id}`].map((name) =>
    resolve(`dist/release/bassist-${name}-${version}.tgz`),
  )
  execFileSync(
    'npm',
    ['install', '--ignore-scripts', '--no-fund', '--no-audit', ...archives],
    {
      cwd,
      stdio: 'inherit',
      shell: process.platform === 'win32',
    },
  )
  const manifest = JSON.parse(read('node_modules/@bassist/lint/package.json'))
  assert.equal(manifest.version, version)
  assert.ok(manifest.dependencies.tsrs)
  assert.ok(!manifest.dependencies['oxlint-tsgolint'])
  assert.deepEqual(
    manifest.optionalDependencies,
    Object.fromEntries(platforms.map(({ name }) => [name, version])),
  )
  assert.ok(!existsSync(join(cwd, 'node_modules/@bassist/lint/native')))
  execFileSync(
    process.execPath,
    [
      '--input-type=module',
      '-e',
      `import { tailwindcss } from '@bassist/lint/tailwindcss'
       import assert from 'node:assert/strict'
       assert.equal(typeof tailwindcss, 'function')`,
    ],
    { cwd, stdio: 'inherit' },
  )
  write(
    'oxlint.config.mjs',
    `import structure from '@bassist/lint/structure' with {type:'json'}\nexport default structure\n`,
  )
  write(
    'oxfmt.config.mjs',
    `import preset from '@bassist/lint/oxfmt' with {type:'json'}\nexport default preset\n`,
  )
  write('sample.ts', 'export function sample() { return 1 }\n')
  assert.match(run(1, 'sample.ts'), /func-style/)
  write('sample.ts', 'export const sample="hello";\n')
  write('messages.json', '{"item10":10,"item2":2}')
  write('guide.md', '# 使用Rust\n')
  const files = ['sample.ts', 'messages.json', 'guide.md']
  run(1, ...files)
  run(0, '--fix', ...files)
  run(0, ...files)
  assert.equal(read('sample.ts').trim(), "export const sample = 'hello'")
  assert.deepEqual(Object.keys(JSON.parse(read('messages.json'))), [
    'item2',
    'item10',
  ])
  assert.equal(read('guide.md').trim(), '# 使用 Rust')
  assert.match(
    read('node_modules/@bassist/lint/llms.txt'),
    /guard-clause-braces/u,
  )
  write(
    'oxlint.config.mjs',
    `import preset from '@bassist/lint/readability' with { type: 'json' }\nexport default preset\n`,
  )
  write(
    'sample.ts',
    `export const check = (value: string) => {
  if (value.length === 1) return value.toUpperCase().slice(0, 10)
  return value
}\n`,
  )
  assert.match(run(1, 'sample.ts'), /guard-clause-braces/u)
  run(0, '--fix', 'sample.ts')
  assert.match(read('sample.ts'), /=== 1\) \{\n    return value/u)
  run(0, 'sample.ts')
  write(
    'tsconfig.json',
    '{"compilerOptions":{"strict":true,"target":"ES2022"}}',
  )
  write('sample.ts', "export const count: number = 'wrong'\n")
  run(0, 'sample.ts')
  assert.match(run(1, '--type-check', 'sample.ts'), /TS2322/u)
  write('sample.ts', 'export const count: number = 42\n')
  run(0, '--type-check', 'sample.ts')
  console.log(`Verified @bassist/lint ${version} on ${id}`)
} finally {
  rmSync(cwd, { recursive: true, force: true })
}
