import assert from 'node:assert/strict'
import test from 'node:test'
import { publishInOrder } from '../registry.mjs'

void test('resumes without reuploading and waits for all platforms', async () => {
  const items = ['live', 'slow', 'fast', 'main'].map((name) => ({ name }))
  const uploads = []
  let elapsed = 0
  await publishInOrder(
    items,
    ({ name }) =>
      name === 'live' ||
      (uploads.includes(name) && (name !== 'slow' || elapsed >= 120_000)),
    ({ name }) => {
      if (name === 'main') assert.ok(elapsed >= 120_000)
      else assert.equal(elapsed, 0)
      uploads.push(name)
    },
    (ms) => {
      elapsed += ms
    },
  )
  assert.deepEqual(uploads, ['slow', 'fast', 'main'])
})

void test('a conflicting platform blocks the main package', async () => {
  await assert.rejects(
    publishInOrder(
      [{ name: 'platform' }, { name: 'main' }],
      () => {
        throw new Error('different contents')
      },
      assert.fail,
    ),
    /different contents/,
  )
})
