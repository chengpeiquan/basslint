import assert from 'node:assert/strict'
import test from 'node:test'
import lint from '../../packages/lint/package.json' with { type: 'json' }
import vitePlus from '../../packages/lint-vite-plus/package.json' with { type: 'json' }
import { platforms } from '../platforms.mjs'
import { releaseTarget, sharedFiles } from '../release-target.mjs'

const next = (pkg) => `${Number(pkg.version.split('.')[0]) + 1}.0.0`

void test('each release uses its own version, tag and publish list', () => {
  const standalone = releaseTarget('lint', next(lint))
  const integration = releaseTarget('lint-vite-plus', next(vitePlus))
  assert.equal(standalone.previous, `lint@${lint.version}`)
  assert.equal(standalone.tag, `lint@${next(lint)}`)
  assert.deepEqual(standalone.packages, [...platforms, lint])
  assert.equal(
    integration.previous,
    vitePlus.version === '0.0.0' ? null : `lint-vite-plus@${vitePlus.version}`,
  )
  assert.equal(integration.tag, `lint-vite-plus@${next(vitePlus)}`)
  assert.deepEqual(integration.packages, [vitePlus])
  assert.throws(() => releaseTarget('lint', lint.version))
  assert.throws(() => releaseTarget('lint-vite-plus', vitePlus.version))
  assert.throws(() => releaseTarget('all', '1.0.0'))
})

void test('only shared runtime files affect both release histories', () => {
  const matches = (target, file) =>
    target.paths.some((path) => file === path || file.startsWith(`${path}/`))
  const standalone = releaseTarget('lint', next(lint))
  const integration = releaseTarget('lint-vite-plus', next(vitePlus))
  for (const file of sharedFiles) {
    assert.ok(matches(standalone, `packages/lint/${file}`))
    assert.ok(matches(integration, `packages/lint/${file}`))
  }
  for (const file of [
    'crates/basslint/src/json.rs',
    'packages/lint/bin/basslint.mjs',
    'packages/lint/presets/tailwindcss.mjs',
  ]) {
    assert.ok(matches(standalone, file))
    assert.ok(!matches(integration, file))
  }
  assert.ok(matches(integration, 'packages/lint-vite-plus/index.mjs'))
  assert.ok(!matches(standalone, 'packages/lint-vite-plus/index.mjs'))
  for (const target of [standalone, integration]) {
    assert.ok(!matches(target, `${target.directory}/README.md`))
    assert.ok(!matches(target, `${target.directory}/CHANGELOG.md`))
    assert.ok(!matches(target, 'crates/basslint/tests/cli.rs'))
  }
})
