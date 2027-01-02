import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

export const resolveTailwindProject = (cwd, entry) => {
  const candidates = []
  for (let directory = dirname(entry); ; directory = dirname(directory)) {
    candidates.push(directory)
    if (dirname(directory) === directory) break
  }
  candidates.push(cwd)
  for (const candidate of candidates) {
    const require = createRequire(join(candidate, 'package.json'))
    try {
      const manifest = require.resolve('tailwindcss/package.json')
      return { cwd: candidate, require, manifest }
    } catch {}
  }
  throw new Error(`Cannot resolve tailwindcss from ${cwd}`)
}
