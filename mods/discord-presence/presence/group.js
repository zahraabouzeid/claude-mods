import { rmSync } from 'node:fs'
import { connect, createServer } from 'node:net'
import { tmpdir, userInfo } from 'node:os'
import { join } from 'node:path'
import { createInterface } from 'node:readline'

const isWindows = process.platform === 'win32'

export function groupPath() {
  const name = `discord-presence-${userInfo().username}`
  return isWindows ? `\\\\?\\pipe\\${name}` : join(tmpdir(), `${name}.sock`)
}

// Discord shows one activity per application. One helper leads and talks to Discord,
// the others tell it their status, and when it leaves, another one takes over.
export class Group {
  statuses = new Map()
  start = Date.now()
  own = 'waiting'

  constructor({ path = groupPath(), onLead, onStatus }) {
    Object.assign(this, { path, onLead, onStatus })
    this.follow()
  }

  follow() {
    if (this.isClosed) return
    const socket = connect(this.path)
    this.leader = socket
    socket.on('error', error => {
      if (error.code === 'ECONNREFUSED' && !isWindows) rmSync(this.path, { force: true })
    })
    socket.on('connect', () => socket.write(`${this.own}\n`))
    createInterface({ input: socket })
      .on('line', line => (this.start = Number(line)))
      .on('error', () => {})
    socket.on('close', () => {
      this.leader = undefined
      this.lead()
    })
  }

  lead() {
    if (this.isClosed) return
    const server = createServer(socket => {
      socket.on('error', () => {})
      socket.write(`${this.start}\n`)
      createInterface({ input: socket })
        .on('line', line => this.set(socket, line))
        .on('error', () => {})
      socket.on('close', () => {
        this.statuses.delete(socket)
        this.update()
      })
    })
    server.on('error', () => setTimeout(() => this.follow(), 50 + Math.random() * 200))
    server.listen(this.path, () => {
      this.server = server
      this.onLead(this.start)
      this.set(this, this.own)
    })
  }

  show(status) {
    this.own = status
    if (this.server) this.set(this, status)
    else this.leader?.write(`${status}\n`)
  }

  set(member, status) {
    this.statuses.set(member, status)
    this.update()
  }

  update() {
    if (this.isClosed) return
    const status = [...this.statuses.values()].includes('working') ? 'working' : 'waiting'
    if (status === this.shown) return
    this.shown = status
    this.onStatus(status)
  }

  close() {
    this.isClosed = true
    this.leader?.destroy()
    this.server?.close()
    for (const member of this.statuses.keys()) if (member !== this) member.destroy()
  }
}
