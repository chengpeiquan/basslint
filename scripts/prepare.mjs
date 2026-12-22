import { execFileSync } from 'node:child_process'
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs'
import pkg from '../packages/lint/package.json' with { type: 'json' }
import { platforms, releaseVersion } from './platforms.mjs'

const version = releaseVersion(process.env.VERSION)
const tag = `lint@${version}`
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim()
const compare = (left, right) =>
  left.localeCompare(right, 'en', { numeric: true })
const finalize = process.argv[2] === '--finalize'
const previous = `lint@${pkg.version}`
if (compare(version, pkg.version) <= 0)
  throw new Error(`Version must exceed ${pkg.version}`)
if (git('tag', '--list', tag) && !finalize)
  throw new Error(`${tag} already exists`)

if (!finalize) {
  appendFileSync(
    process.env.GITHUB_OUTPUT,
    `matrix=${JSON.stringify({ include: platforms })}\n`,
  )
} else {
  if (
    process.env.GITHUB_REF !== 'refs/heads/main' ||
    process.env.GITHUB_EVENT_NAME !== 'workflow_dispatch'
  )
    throw new Error('Expected a manual release from main')
  const notes = git(
    'log',
    '--no-merges',
    '--format=- %s (%h)',
    `${previous}..HEAD`,
  )
  const changelog = 'packages/lint/CHANGELOG.md'
  if (!git('tag', '--list', tag)) {
    const date = new Date().toISOString().slice(0, 10)
    writeFileSync(
      changelog,
      `# ${version} (${date})\n\n${notes}\n\n${readFileSync(changelog, 'utf8')}`,
    )
    const manifest = 'packages/lint/package.json'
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
