import assert from 'node:assert/strict'
import test from 'node:test'
import { platformId } from '../../packages/lint/bin/native.mjs'
import { platforms, releaseVersion } from '../platforms.mjs'

void test('all eight targets select unique, matching packages', () => {
  assert.equal(platforms.length, 8)
  assert.equal(new Set(platforms.map((item) => item.name)).size, 8)
  for (const item of platforms) {
    const cpu = item.target.startsWith('aarch64-') ? 'arm64' : 'x64'
    const os = item.target.includes('windows')
      ? 'win32'
      : item.target.endsWith('darwin')
        ? 'darwin'
        : 'linux'
    assert.equal(item.id, platformId(os, cpu, item.target.endsWith('-gnu')))
  }
  assert.equal(platformId('linux', 'arm64', false), 'linux-arm64-musl')
  assert.equal(platformId('linux', 'x64', true), 'linux-x64-gnu')
  assert.equal(platformId('win32', 'arm64'), 'win32-arm64-msvc')
  assert.equal(platformId('darwin', 'x64'), 'darwin-x64')
  assert.equal(platformId('linux', 'ia32'), undefined)
  assert.equal(platformId('freebsd', 'x64'), undefined)
})

void test('rejects malformed versions before building or publishing', () => {
  assert.equal(releaseVersion('0.2.0'), '0.2.0')
  for (const invalid of [
    'latest',
    '0.1',
    'v1.0.0',
    '0.02.0',
    '1.0.0-beta',
    '../0.2.0',
    undefined,
  ]) {
    assert.throws(() => releaseVersion(invalid))
  }
})
