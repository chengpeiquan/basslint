import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import base from '../presets/oxlint.json' with { type: 'json' }
import fmt from '../presets/oxfmt.json' with { type: 'json' }
import readability from '../presets/readability.json' with { type: 'json' }
import structure from '../presets/structure.json' with { type: 'json' }
import { applyEdits, executable, startServer } from './lsp.mjs'

const repeat = Number(process.argv[2] ?? 100)
const cold = Number(process.argv[3] ?? 20)
const baseline = process.argv[4] ?? '567b2ae'
const plugin = fileURLToPath(new URL('../plugins/index.mjs', import.meta.url))
const root = mkdtempSync(join(tmpdir(), 'basslint-bench-'))
const original = join(root, 'original.mjs')
const guard =
  '  if (value.length === 100) return value.toUpperCase().slice(0, 10)'
const sample = (size) =>
  Array.from(
    { length: size },
    (_, index) => `export const check${index} = (value: string) => {
  if (!value) return ''
  if (value.length === 1) return value
  if (value.length === 2) return value.trim()
  if (value.length === 3) return value.slice(1)
${index === 0 ? guard : ''}
  const result = value.trim()
  return result
}
`,
  ).join('\n')

const measureCold = (cwd, expected) => {
  const binary = executable('oxlint')
  const start = performance.now()
  const result = spawnSync(
    process.execPath,
    [binary, '--threads=1', 'bench.ts'],
    { cwd, encoding: 'utf8' },
  )
  const elapsed = performance.now() - start
  assert.equal(result.status, expected, result.stdout + result.stderr)
  if (expected)
    assert.match(result.stdout + result.stderr, /guard-clause-braces/u)
  return elapsed
}

const measureWarm = async (cwd, input, expected) => {
  const file = join(cwd, 'bench.ts')
  const uri = pathToFileURL(file).href
  const textDocument = { uri }
  const lint = await startServer('oxlint', cwd)
  let format
  let version = 0
  const update = async (text) => {
    version++
    const pending = lint.diagnostics(version)
    for (const server of [lint, format]) {
      if (version === 1)
        server.send('textDocument/didOpen', {
          textDocument: { uri, version, text, languageId: 'typescript' },
        })
      else
        server.send('textDocument/didChange', {
          textDocument: { uri, version },
          contentChanges: [{ text }],
        })
    }
    return pending
  }
  const save = async (iteration) => {
    let text = input.replace(
      'check0 =',
      `check0  =${' '.repeat(iteration % 2)}`,
    )
    const range = {
      start: { line: 0, character: 0 },
      end: { line: input.split('\n').length - 1, character: 0 },
    }
    const start = performance.now()
    const diagnostics = await update(text)
    const reported = performance.now()
    const actions = await lint.request('textDocument/codeAction', {
      textDocument,
      range,
      context: { diagnostics: [], only: ['source.fixAll.oxc'] },
    })
    const suggested = performance.now()
    const edits = actions?.[0]?.edit.changes[uri] ?? []
    assert.equal(
      diagnostics.length,
      expected,
      JSON.stringify(diagnostics.slice(0, 2)),
    )
    assert.equal(edits.length, expected)
    if (edits.length) {
      text = applyEdits(text, edits)
      assert.deepEqual(await update(text), [])
    }
    const formatting = await format.request('textDocument/formatting', {
      textDocument,
      options: { tabSize: 2, insertSpaces: true },
    })
    text = applyEdits(text, formatting)
    assert.match(text, /^export const check0 = /u)
    assert.equal(
      text.includes('if (value.length === 100) {\n    return'),
      Boolean(expected),
    )
    assert.deepEqual(await update(text), [])
    writeFileSync(file, text)
    for (const server of [lint, format])
      server.send('textDocument/didSave', { textDocument })
    return [
      reported - start,
      suggested - reported,
      suggested - start,
      performance.now() - start,
    ]
  }
  try {
    format = await startServer('oxfmt', cwd)
    const rows = []
    for (let iteration = 0; iteration < repeat + 10; iteration++) {
      const row = await save(iteration)
      if (iteration >= 10) rows.push(row)
    }
    return rows
  } finally {
    lint.close()
    format?.close()
  }
}

const stats = (values) => {
  const sorted = values.toSorted((left, right) => left - right)
  const middle = Math.floor(sorted.length / 2)
  const median =
    sorted.length % 2
      ? sorted[middle]
      : (sorted[middle - 1] + sorted[middle]) / 2
  return [median, sorted[Math.ceil(sorted.length * 0.95) - 1]]
    .map((value) => value.toFixed(3))
    .join('/')
}

try {
  writeFileSync(
    original,
    execFileSync('git', [
      'show',
      `${baseline}:packages/lint/plugins/structure.mjs`,
    ]),
  )
  symlinkSync(
    fileURLToPath(new URL('../node_modules', import.meta.url)),
    join(root, 'node_modules'),
    'junction',
  )
  const native = {
    ...base,
    rules: { ...base.rules, curly: readability.rules.curly },
  }
  const checks = {
    ...native,
    ...structure,
    jsPlugins: [plugin],
    rules: { ...native.rules, ...structure.rules },
  }
  const scenarios = {
    native,
    original: { ...checks, jsPlugins: [original] },
    structure: checks,
    combined: { ...checks, rules: { ...checks.rules, ...readability.rules } },
  }
  console.log(
    `${process.version}, baseline ${baseline}, cold n=${cold}, warm n=${repeat}, ms median/p95`,
  )
  console.log('lines scenario cold diagnostics action diagnostics+action save')
  for (const size of [10, 100]) {
    const input = sample(size)
    for (const [name, config] of Object.entries(scenarios)) {
      const cwd = join(root, `${name}-${size}`)
      mkdirSync(cwd)
      writeFileSync(join(cwd, '.oxlintrc.json'), JSON.stringify(config))
      writeFileSync(join(cwd, '.oxfmtrc.json'), JSON.stringify(fmt))
      writeFileSync(join(cwd, 'bench.ts'), input)
      const expected = Number(name === 'combined')
      const times = Array.from({ length: cold }, () =>
        measureCold(cwd, expected),
      )
      const rows = await measureWarm(cwd, input, expected)
      console.log(
        size * 10,
        name,
        stats(times),
        ...[0, 1, 2, 3].map((index) => stats(rows.map((row) => row[index]))),
      )
    }
  }
} finally {
  rmSync(root, { recursive: true, force: true })
}
