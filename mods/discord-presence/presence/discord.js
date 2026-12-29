import { randomUUID } from 'node:crypto'
import { connect } from 'node:net'
import { join } from 'node:path'

const HANDSHAKE = 0
const FRAME = 1
const CLOSE = 2
const PING = 3
const PONG = 4

export function encode(opcode, payload) {
  const body = Buffer.from(JSON.stringify(payload))
  const header = Buffer.alloc(8)
  header.writeUInt32LE(opcode, 0)
  header.writeUInt32LE(body.length, 4)
  return Buffer.concat([header, body])
}

export function createDecoder(onMessage) {
  let pending = Buffer.alloc(0)
  return chunk => {
    pending = Buffer.concat([pending, chunk])
    while (pending.length >= 8) {
      const end = 8 + pending.readUInt32LE(4)
      if (pending.length < end) return
      const message = { opcode: pending.readUInt32LE(0), payload: JSON.parse(pending.subarray(8, end).toString()) }
      pending = pending.subarray(end)
      onMessage(message)
    }
  }
}

export function socketPaths(platform = process.platform, env = process.env) {
  const folder = env.XDG_RUNTIME_DIR ?? env.TMPDIR ?? '/tmp'
  return Array.from({ length: 10 }, (_, i) =>
    platform === 'win32' ? `\\\\?\\pipe\\discord-ipc-${i}` : join(folder, `discord-ipc-${i}`),
  )
}

export class Discord {
  constructor({ applicationId, paths = socketPaths(), retryMs = 15_000 }) {
    Object.assign(this, { applicationId, paths, retryMs, activity: null, isReady: false, isClosed: false })
    this.open(0)
  }

  open(index) {
    if (this.isClosed) return
    if (index === this.paths.length) {
      this.retry = setTimeout(() => this.open(0), this.retryMs)
      return
    }
    const socket = connect(this.paths[index])
    let isConnected = false
    this.socket = socket
    socket.on('error', () => {})
    socket.on('connect', () => {
      isConnected = true
      socket.write(encode(HANDSHAKE, { v: 1, client_id: this.applicationId }))
    })
    socket.on(
      'data',
      createDecoder(message => this.receive(socket, message)),
    )
    socket.on('close', () => {
      this.isReady = false
      this.open(isConnected ? this.paths.length : index + 1)
    })
  }

  receive(socket, { opcode, payload }) {
    if (opcode === PING) socket.write(encode(PONG, payload))
    if (opcode === CLOSE) socket.destroy()
    if (opcode === FRAME && payload.evt === 'READY') {
      this.isReady = true
      this.send()
    }
    if (opcode === FRAME && payload.evt === 'ERROR') console.error(payload.data?.message)
  }

  show(activity) {
    this.activity = activity
    this.send()
  }

  send() {
    if (!this.isReady || !this.activity) return
    const args = { pid: process.pid, activity: this.activity }
    this.socket.write(encode(FRAME, { cmd: 'SET_ACTIVITY', args, nonce: randomUUID() }))
  }

  close() {
    this.isClosed = true
    clearTimeout(this.retry)
    this.socket?.destroy()
  }
}
