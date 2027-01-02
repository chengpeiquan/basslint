import { execFileSync } from 'node:child_process'
import { releaseTarget } from './release-target.mjs'
import lint from '../packages/lint/package.json' with { type: 'json' }
import vitePlus from '../packages/lint-vite-plus/package.json' with { type: 'json' }

const target = process.argv[2]
const pkg = target === 'lint' ? lint : vitePlus
const [major, minor, patch] = pkg.version.split('.').map(Number)
const next = `${major}.${minor}.${patch + 1}`
const { previous, paths } = releaseTarget(target, next)
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim()
if (git('diff', '--name-only', previous, 'HEAD', '--', ...paths)) {
  const messages = git(
    'log',
    '--format=%B',
    `${previous}..HEAD`,
    '--',
    ...paths,
  )
  const breaking = /^(?:\w+(?:\([^)]+\))?!:|BREAKING[ -]CHANGE:)/mu.test(
    messages,
  )
  const feature = /^feat(?:\([^)]+\))?:/mu.test(messages)
  if (breaking && major > 0) console.log(`${major + 1}.0.0`)
  else if (breaking || feature) console.log(`${major}.${minor + 1}.0`)
  else console.log(next)
}
