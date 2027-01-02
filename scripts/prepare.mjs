import { execFileSync } from 'node:child_process'
import {
  appendFileSync,
  existsSync,
  readFileSync,
  writeFileSync,
} from 'node:fs'
import { platforms } from './platforms.mjs'
import { releaseTarget } from './release-target.mjs'

const { version, tag, previous, pkg, directory, paths } = releaseTarget(
  process.env.RELEASE_TARGET,
  process.env.VERSION,
)
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim()
const finalize = process.argv[2] === '--finalize'
if (git('tag', '--list', tag) && !finalize)
  throw new Error(`${tag} already exists`)
if (previous && !git('diff', '--name-only', previous, 'HEAD', '--', ...paths))
  throw new Error(`${pkg.name} has no changes since ${previous}`)

if (!finalize) {
  if (process.env.RELEASE_TARGET === 'lint') {
    appendFileSync(
      process.env.GITHUB_OUTPUT,
      `matrix=${JSON.stringify({ include: platforms })}\n`,
    )
  }
} else {
  if (
    process.env.GITHUB_REF !== 'refs/heads/main' ||
    !['push', 'workflow_dispatch'].includes(process.env.GITHUB_EVENT_NAME)
  )
    throw new Error('Expected a release from main')
  const notes = git(
    'log',
    '--no-merges',
    '--format=- %s (%h)',
    previous ? `${previous}..HEAD` : 'HEAD',
    '--',
    ...(previous ? paths : [directory]),
  )
  const changelog = `${directory}/CHANGELOG.md`
  if (!git('tag', '--list', tag)) {
    const date = new Date().toISOString().slice(0, 10)
    const history = existsSync(changelog) ? readFileSync(changelog, 'utf8') : ''
    writeFileSync(
      changelog,
      `# ${version} (${date})\n\n${notes}\n\n${history}`.trimEnd() + '\n',
    )
    const manifest = `${directory}/package.json`
    writeFileSync(
      manifest,
      readFileSync(manifest, 'utf8').replace(
        `"version": "${pkg.version}"`,
        `"version": "${version}"`,
      ),
    )
    git('config', 'user.name', 'github-actions[bot]')
    git(
      'config',
      'user.email',
      '41898282+github-actions[bot]@users.noreply.github.com',
    )
    git('add', manifest, changelog)
    git('commit', '-m', `chore(release): ${tag}`)
    git('tag', tag)
    git(
      'push',
      '--atomic',
      'origin',
      'HEAD:refs/heads/main',
      `refs/tags/${tag}`,
    )
  } else if (git('rev-parse', `${tag}^`) !== process.env.GITHUB_SHA) {
    throw new Error('Tag does not belong to this release')
  }
  execFileSync(
    'gh',
    [
      'release',
      'create',
      tag,
      '--verify-tag',
      '--title',
      tag,
      '--notes',
      notes,
    ],
    { stdio: 'inherit' },
  )
}
