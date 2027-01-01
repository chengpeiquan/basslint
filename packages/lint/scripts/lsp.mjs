import { spawn } from 'node:child_process'
import { once, EventEmitter } from 'node:events'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const require = createRequire(import.meta.url)
export const executable = (name) => {
  const manifest = require.resolve(`${name}/package.json`)
  return join(dirname(manifest), require(manifest).bin[name])
}

export const startServer = async (tool, cwd) => {
  const child = spawn(process.execPath, [executable(tool), '--lsp'], {
    cwd,
    stdio: ['pipe', 'pipe', 'inherit'],
  })
  const messages = new EventEmitter()
  let buffer = Buffer.alloc(0)
  let id = 0
  child.stdout.on('data', (chunk) => {
    buffer = Buffer.concat([buffer, chunk])
    while (buffer.length) {
      const header = buffer.indexOf('\r\n\r\n')
      if (header < 0) return
      const length = Number(
        buffer.toString('ascii', 0, header).match(/Content-Length: (\d+)/iu)[1],
      )
      const end = header + 4 + length
      if (end > buffer.length) return
      const message = JSON.parse(buffer.toString('utf8', header + 4, end))
      buffer = buffer.subarray(end)
      messages.emit(message.method ?? String(message.id), message)
    }
  })
  const send = (method, params, requestId) => {
    const data = JSON.stringify({
      jsonrpc: '2.0',
      method,
      params,
      id: requestId,
    })
    child.stdin.write(
      `Content-Length: ${Buffer.byteLength(data)}\r\n\r\n${data}`,
    )
  }
  const receive = async (name) => {
    const [message] = await once(messages, name, {
      signal: AbortSignal.timeout(10000),
    })
    if (message.error) throw new Error(JSON.stringify(message.error))
    return message
  }
  const request = async (method, params) => {
    const pending = receive(String(++id))
    send(method, params, id)
    return (await pending).result
  }
  const rootUri = pathToFileURL(cwd).href
  try {
    const { serverInfo } = await request('initialize', {
      processId: process.pid,
      rootUri,
      workspaceFolders: [{ uri: rootUri, name: 'bench' }],
      capabilities: {},
    })
    send('initialized', {})
    return {
      serverInfo,
      send,
      request,
      close: () => child.kill(),
      diagnostics: async (version) => {
        const { params } = await receive('textDocument/publishDiagnostics')
        if (params.version !== version)
          throw new Error(
            `Unexpected version ${params.version}, expected ${version}`,
          )
        return params.diagnostics
      },
    }
  } catch (error) {
    child.kill()
    throw error
  }
}

export const applyEdits = (text, edits) => {
  const offsets = [0]
  for (const match of text.matchAll(/\n/gu)) offsets.push(match.index + 1)
  const offset = ({ line, character }) => offsets[line] + character
  const sorted = edits.toSorted(
    (left, right) => offset(right.range.start) - offset(left.range.start),
  )
  for (const { range, newText } of sorted) {
    text =
      text.slice(0, offset(range.start)) +
      newText +
      text.slice(offset(range.end))
  }
  return text
}
