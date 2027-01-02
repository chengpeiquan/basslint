import lint from '../packages/lint/package.json' with { type: 'json' }
import vitePlus from '../packages/lint-vite-plus/package.json' with { type: 'json' }
import { platforms, releaseVersion } from './platforms.mjs'

export const sharedFiles = [
  'plugins',
  'presets/readability.json',
  'presets/structure.json',
  'presets/oxlint.json',
  'presets/oxfmt.json',
  'presets/tailwindcss.mjs',
  'presets/tailwindcss.d.ts',
]

export const releaseTarget = (target, input) => {
  if (!['lint', 'lint-vite-plus'].includes(target))
    throw new Error('Select lint or lint-vite-plus')
  const standalone = target === 'lint'
  const pkg = standalone ? lint : vitePlus
  const version = releaseVersion(input)
  if (version.localeCompare(pkg.version, 'en', { numeric: true }) <= 0)
    throw new Error(`${pkg.name} version must exceed ${pkg.version}`)
  const directory = `packages/${target}`
  const previous = pkg.version === '0.0.0' ? null : `${target}@${pkg.version}`
  const paths = [
    `${directory}/package.json`,
    ...pkg.files
      .filter((file) => !file.endsWith('.md'))
      .map((file) => `${directory}/${file}`),
  ]
  if (standalone) {
    paths.push(
      'crates/basslint/src',
      'crates/basslint/Cargo.toml',
      'Cargo.toml',
      'Cargo.lock',
      `${directory}/scripts/build-structure-warn.mjs`,
    )
  } else {
    paths.push(...sharedFiles.map((file) => `packages/lint/${file}`))
  }
  return {
    pkg,
    directory,
    version,
    previous,
    tag: `${target}@${version}`,
    paths,
    packages: standalone ? [...platforms, lint] : [vitePlus],
  }
}
