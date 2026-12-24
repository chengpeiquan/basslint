import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'
import vitePlus from '../packages/lint-vite-plus/package.json' with { type: 'json' }
import { platforms } from './platforms.mjs'
import { releaseTarget } from './release-target.mjs'

const { version, packages } = releaseTarget(
  process.env.RELEASE_TARGET,
  process.env.VERSION,
)
const registry = 'https://registry.npmjs.org/'
const mode = process.argv[2]
assert.ok(['--dry-run', '--publish'].includes(mode))
if (mode === '--publish') {
  assert.equal(process.env.GITHUB_REPOSITORY, 'chengpeiquan/basslint')
  assert.equal(process.env.GITHUB_REF, 'refs/heads/main')
  assert.equal(process.env.GITHUB_EVENT_NAME, 'workflow_dispatch')
  assert.ok(process.env.ACTIONS_ID_TOKEN_REQUEST_URL)
}

const inspect = ({ name, os, arch, musl }) => {
  const archive = `dist/release/${name.slice(1).replace('/', '-')}-${version}.tgz`
  const tar = (...args) => execFileSync('tar', args, { encoding: 'utf8' })
  const manifest = JSON.parse(tar('-xzOf', archive, 'package/package.json'))
  const entries = tar('-tzf', archive).trim().split('\n')
  assert.equal(manifest.name, name)
  assert.equal(manifest.version, version)
  assert.equal(
    manifest.repository.url,
    'git+https://github.com/chengpeiquan/basslint.git',
  )
  assert.ok(!manifest.scripts && !manifest.private)
  if (os) {
    assert.deepEqual(manifest.os, [os])
    assert.deepEqual(manifest.cpu, [arch])
    if (os === 'linux')
      assert.deepEqual(manifest.libc, [musl ? 'musl' : 'glibc'])
    assert.ok(
      entries.includes(
        os === 'win32' ? 'package/basslint.exe' : 'package/basslint',
      ),
    )
  } else {
    if (name === vitePlus.name) {
      assert.ok(!manifest.bin && !manifest.optionalDependencies)
      assert.deepEqual(manifest.dependencies, vitePlus.dependencies)
      assert.deepEqual(manifest.peerDependencies, vitePlus.peerDependencies)
    } else {
      assert.deepEqual(
        manifest.optionalDependencies,
        Object.fromEntries(
          platforms.map((platform) => [platform.name, version]),
        ),
      )
    }
    assert.ok(!entries.some((entry) => entry.startsWith('package/native/')))
    for (const entry of Object.values(manifest.exports)) {
      for (const file of typeof entry === 'string'
        ? [entry]
        : Object.values(entry)) {
        assert.ok(
          entries.includes(`package/${file.slice(2)}`),
          `Missing ${file}`,
        )
      }
    }
  }
  const integrity =
    'sha512-' +
    createHash('sha512').update(readFileSync(archive)).digest('base64')
  return { name, archive, integrity }
}

const alreadyPublished = async ({ name, integrity }) => {
  const response = await fetch(
    `${registry}${name.replace('/', '%2f')}/${version}`,
    { signal: AbortSignal.timeout(15000) },
  )
  if (response.status === 404) return false
  if (!response.ok)
    throw new Error(`${name}: registry returned ${response.status}`)
  const metadata = await response.json()
  assert.equal(
    metadata.dist.integrity,
    integrity,
    `${name}@${version} exists with different contents`,
  )
  return true
}

const archives = packages.map(inspect)
for (const item of archives) {
  if (mode === '--dry-run') {
    console.log(`Verified ${item.name}@${version} ${item.integrity}`)
    continue
  }
  if (await alreadyPublished(item)) {
    console.log(`Skipping identical ${item.name}@${version}`)
    continue
  }
  execFileSync(
    'npm',
    [
      'publish',
      item.archive,
      '--ignore-scripts',
      '--access',
      'public',
      '--registry',
      registry,
      '--provenance',
    ],
    { stdio: 'inherit' },
  )
  for (let attempt = 0; !(await alreadyPublished(item)); attempt++) {
    if (attempt >= 10) throw new Error(`Waiting for ${item.name} timed out`)
    await delay(3000)
  }
}
