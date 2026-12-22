import { platformId } from '../packages/lint/bin/native.mjs'

const hosts = [
  ['darwin', 'arm64', 'macos-15', 'aarch64-apple-darwin'],
  ['darwin', 'x64', 'macos-15-intel', 'x86_64-apple-darwin'],
  ['win32', 'x64', 'windows-2025', 'x86_64-pc-windows-msvc'],
  ['win32', 'arm64', 'windows-11-arm', 'aarch64-pc-windows-msvc'],
  ['linux', 'x64', 'ubuntu-24.04', 'x86_64-unknown-linux-gnu'],
  ['linux', 'arm64', 'ubuntu-24.04-arm', 'aarch64-unknown-linux-gnu'],
  ['linux', 'x64', 'ubuntu-24.04', 'x86_64-unknown-linux-musl'],
  ['linux', 'arm64', 'ubuntu-24.04-arm', 'aarch64-unknown-linux-musl'],
]

export const platforms = hosts.map(([os, arch, runner, target]) => {
  const musl = target.endsWith('-musl')
  const id = platformId(os, arch, !musl)
  return { id, os, arch, runner, target, musl, name: `@bassist/lint-${id}` }
})

export const releaseVersion = (value) => {
  if (!/^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/u.test(value)) {
    throw new Error('Expected a stable version such as 0.2.0')
  }
  return value
}
