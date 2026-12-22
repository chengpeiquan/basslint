import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)

export const platformId = (os, arch, glibc) => {
  if (!['arm64', 'x64'].includes(arch)) return undefined
  if (os === 'darwin') return `darwin-${arch}`
  if (os === 'win32') return `win32-${arch}-msvc`
  if (os === 'linux') return `linux-${arch}-${glibc ? 'gnu' : 'musl'}`
  return undefined
}

export const nativeChecker = () => {
  const { platform, arch } = process
  const id = platformId(
    platform,
    arch,
    platform === 'linux' &&
      process.report.getReport().header.glibcVersionRuntime,
  )
  if (!id) throw new Error(`Unsupported native platform: ${platform}-${arch}`)
  const name = platform === 'win32' ? 'basslint.exe' : 'basslint'
  const local = fileURLToPath(new URL(`../native/${name}`, import.meta.url))
  if (existsSync(local)) return local
  const pkg = `@bassist/lint-${id}`
  try {
    const manifest = require('../package.json')
    const version = require(`${pkg}/package.json`).version
    if (version !== manifest.version)
      throw new Error(`Expected ${pkg}@${manifest.version}, found ${version}`)
    return require.resolve(`${pkg}/${name}`)
  } catch (error) {
    if (error.code !== 'MODULE_NOT_FOUND') throw error
    throw new Error(
      `Missing ${pkg}. Reinstall @bassist/lint with optional dependencies enabled.`,
      { cause: error },
    )
  }
}
