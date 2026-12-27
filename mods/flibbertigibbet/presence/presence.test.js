import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { createDecoder, encode } from './discord.js'
import { PHRASES, pick } from './phrases.js'

const main = fileURLToPath(new URL('./main.js', import.meta.url))

test('messages survive being split into single bytes', () => {
  const received = []
  const decode = createDecoder(message => received.push(message))
  const bytes = Buffer.concat([encode(1, { text: 'Fossilizing…' }), encode(3, { ok: true })])
  for (const byte of bytes) decode(Buffer.from([byte]))

  assert.deepEqual(received, [
    { opcode: 1, payload: { text: 'Fossilizing…' } },
    { opcode: 3, payload: { ok: true } },
  ])
})

test('a phrase never follows itself', () => {
  for (const [status, phrases] of Object.entries(PHRASES)) {
    for (const previous of phrases) {
      for (const random of [0, 0.5, 0.999]) {
        assert.notEqual(
          pick(status, previous, () => random),
          previous,
        )
      }
    }
  }
})

const socketPath = name => (process.platform === 'win32' ? `\\\\?\\pipe\\${name}` : join(tmpdir(), name))

async function fakeDiscord(t) {
  const path = socketPath(`discord-${randomUUID()}`)
  const group = socketPath(`group-${randomUUID()}`)
  const messages = []
  let wake = () => {}
  const server = createServer(socket => {
    socket.on('error', () => {})
    socket.on(
      'data',
      createDecoder(message => {
        messages.push(message)
        if (message.opcode === 0) socket.write(encode(1, { evt: 'READY' }))
        wake()
      }),
    )
  }).listen(path)
  t.after(() => server.close())
  await once(server, 'listening')

  return {
    async next() {
      while (messages.length === 0) await new Promise(resolve => (wake = resolve))
      return messages.shift()
    },
    async activity(status) {
      const { args } = (await this.next()).payload
      assert.ok(PHRASES[status].includes(args.activity.details), `${args.activity.details} is not ${status}`)
      return args
    },
    start() {
      const env = { ...process.env, DISCORD_IPC_PATH: path, FLIBBERTIGIBBET_PATH: group }
      const child = spawn(process.execPath, [main, '123'], { env, stdio: ['pipe', 'inherit', 'inherit'] })
      t.after(() => child.kill())
      return child
    },
  }
}

const handshake = { opcode: 0, payload: { v: 1, client_id: '123' } }

test('a helper shows each status and leaves when its input ends', { timeout: 10_000 }, async t => {
  const discord = await fakeDiscord(t)
  const child = discord.start()
  assert.deepEqual(await discord.next(), handshake)
  const first = await discord.activity('waiting')
  assert.equal(first.pid, child.pid)

  child.stdin.write('working\n')
  await discord.activity('working')
  child.stdin.write('nonsense\nwaiting\n')
  const last = await discord.activity('waiting')
  assert.deepEqual(last.activity.timestamps, first.activity.timestamps)

  child.stdin.end()
  assert.deepEqual(await once(child, 'exit'), [0, null])
})

test('sessions share one activity, and another takes over when the first ends', { timeout: 10_000 }, async t => {
  const discord = await fakeDiscord(t)
  const first = discord.start()
  assert.deepEqual(await discord.next(), handshake)
  const { activity } = await discord.activity('waiting')

  const second = discord.start()
  second.stdin.write('working\n')
  assert.equal((await discord.activity('working')).pid, first.pid)

  first.kill()
  assert.deepEqual(await discord.next(), handshake)
  const taken = await discord.activity('working')
  assert.equal(taken.pid, second.pid)
  assert.deepEqual(taken.activity.timestamps, activity.timestamps)

  const third = discord.start()
  third.stdin.write('working\n')
  second.stdin.write('waiting\n')
  third.stdin.write('waiting\n')
  await discord.activity('waiting')
})
