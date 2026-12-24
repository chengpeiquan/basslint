import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { releaseVersion } from './platforms.mjs'

const { GITHUB_REPOSITORY, RELEASE_TARGET, RESUME_RUN, VERSION } = process.env
assert.equal(RELEASE_TARGET, 'lint')
assert.match(RESUME_RUN, /^[1-9]\d*$/u)
const api = (suffix) =>
  JSON.parse(
    execFileSync('gh', [
      'api',
      `repos/${GITHUB_REPOSITORY}/actions/runs/${RESUME_RUN}${suffix}`,
    ]),
  )
const run = api('')
assert.equal(run.head_repository.full_name, GITHUB_REPOSITORY)
assert.equal(run.path, '.github/workflows/release.yml')
assert.equal(run.event, 'workflow_dispatch')
assert.equal(run.head_branch, 'main')
assert.equal(
  run.display_title,
  `Publish @bassist/lint ${releaseVersion(VERSION)}`,
)
assert.equal(run.conclusion, 'failure')
const { jobs } = api('/jobs')
const result = (name) => jobs.find((job) => job.name === name)?.conclusion
assert.equal(result('audit'), 'success')
assert.equal(result('publish'), 'failure')
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim()
git('merge-base', '--is-ancestor', run.head_sha, 'HEAD')
const changed = git('diff', '--name-only', run.head_sha, 'HEAD')
for (const path of changed.split('\n').filter(Boolean)) {
  assert.match(
    path,
    /^(?:\.github\/workflows\/release\.yml|scripts\/(?:check-resume|publish|registry)\.mjs|scripts\/test\/registry\.test\.mjs)$/u,
  )
}
console.log(
  `Reusing audited ${run.display_title} artifacts from ${run.html_url}`,
)
