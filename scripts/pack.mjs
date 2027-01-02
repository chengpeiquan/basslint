import { execFileSync } from 'node:child_process'
import {
  chmodSync,
  copyFileSync,
  cpSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import pkg from '../packages/lint/package.json' with { type: 'json' }
import vitePlus from '../packages/lint-vite-plus/package.json' with { type: 'json' }
import { platforms, releaseVersion } from './platforms.mjs'
import { sharedFiles } from './release-target.mjs'
import { platformId } from '../packages/lint/bin/native.mjs'

const [kind, input, binary] = process.argv.slice(2)
const version = releaseVersion(
  input ?? (kind === 'vite-plus' ? vitePlus.version : pkg.version),
)
const destination = resolve('dist/release')
const stage = mkdtempSync(join(tmpdir(), 'basslint-pack-'))

const mainManifest = async () => {
  await import('../packages/lint/scripts/build-structure-warn.mjs')
  for (const file of [...pkg.files, 'README.md', 'README.zh-CN.md']) {
    cpSync(join('packages/lint', file), join(stage, file), { recursive: true })
  }
  const manifest = { ...pkg, version }
  delete manifest.private
  delete manifest.scripts
  delete manifest.devDependencies
  manifest.optionalDependencies = Object.fromEntries(
    platforms.map(({ name }) => [name, version]),
  )
  return manifest
}

const vitePlusManifest = () => {
  for (const file of sharedFiles) {
    cpSync(join('packages/lint', file), join(stage, file), { recursive: true })
  }
  for (const file of [...vitePlus.files, 'README.md']) {
    copyFileSync(join('packages/lint-vite-plus', file), join(stage, file))
  }
  const manifest = {
    ...vitePlus,
    version,
    files: [...vitePlus.files, ...sharedFiles],
    imports: {
      '#shared/plugin': './plugins/index.mjs',
      '#shared/tailwindcss': {
        types: './presets/tailwindcss.d.ts',
        default: './presets/tailwindcss.mjs',
      },
      '#shared/*': './presets/*.json',
    },
  }
  delete manifest.private
  delete manifest.devDependencies
  return manifest
}

const nativeManifest = (platformId, source) => {
  const platform = platforms.find(({ id }) => id === platformId)
  if (!platform || !source)
    throw new Error('Expected a platform ID and binary path')
  const { name, os, arch, musl } = platform
  const executable = os === 'win32' ? 'basslint.exe' : 'basslint'
  copyFileSync(source, join(stage, executable))
  chmodSync(join(stage, executable), 0o755)
  return {
    name,
    version,
    description: `Native JSON and Markdown checker for @bassist/lint (${platformId}).`,
    homepage: pkg.homepage,
    license: pkg.license,
    repository: { type: 'git', url: pkg.repository.url },
    os: [os],
    cpu: [arch],
    files: [executable],
    ...(os === 'linux' && { libc: [musl ? 'musl' : 'glibc'] }),
  }
}

try {
  if (kind === 'local') {
    const id = platformId(
      process.platform,
      process.arch,
      process.report.getReport().header.glibcVersionRuntime,
    )
    const name = process.platform === 'win32' ? 'basslint.exe' : 'basslint'
    execFileSync(
      process.execPath,
      [process.argv[1], id, version, `packages/lint/native/${name}`],
      { stdio: 'inherit' },
    )
  }
  const manifest =
    kind === 'vite-plus'
      ? vitePlusManifest()
      : ['main', 'local'].includes(kind)
        ? await mainManifest()
        : nativeManifest(kind, binary)
  copyFileSync('LICENSE', join(stage, 'LICENSE'))
  writeFileSync(
    join(stage, 'package.json'),
    `${JSON.stringify(manifest, null, 2)}\n`,
  )
  mkdirSync(destination, { recursive: true })
  execFileSync(
    'npm',
    ['pack', '--ignore-scripts', '--pack-destination', destination],
    {
      cwd: stage,
      stdio: 'inherit',
      shell: process.platform === 'win32',
    },
  )
} finally {
  rmSync(stage, { recursive: true, force: true })
}
