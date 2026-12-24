import { setTimeout as delay } from 'node:timers/promises'

export const publishInOrder = async (
  archives,
  visible,
  upload,
  wait = delay,
) => {
  const publishGroup = async (items) => {
    const pending = new Set()
    for (const item of items) {
      if (await visible(item)) {
        console.log(`Skipping identical ${item.name}`)
        continue
      }
      await upload(item)
      pending.add(item)
    }
    const deadline = Date.now() + 10 * 60_000
    while (pending.size) {
      for (const item of pending) {
        if (await visible(item)) pending.delete(item)
      }
      if (!pending.size) break
      const names = [...pending].map((item) => item.name).join(', ')
      if (Date.now() >= deadline)
        throw new Error(`Timed out waiting for ${names}`)
      console.log(`Waiting for npm to process ${names}`)
      await wait(15_000)
    }
  }
  await publishGroup(archives.slice(0, -1))
  await publishGroup(archives.slice(-1))
}
