import { createInterface } from 'node:readline'

import { Discord } from './discord.js'
import { Group } from './group.js'
import { pick } from './phrases.js'

const MINUTE = 60_000

const applicationId = process.argv[2]
const { DISCORD_IPC_PATH, FLIBBERTIGIBBET_PATH } = process.env

let discord
let start
let phrase
let timer

function show(status) {
  phrase = pick(status, phrase)
  discord.show({ details: phrase, timestamps: { start } })
}

const group = new Group({
  path: FLIBBERTIGIBBET_PATH,
  onLead(since) {
    start = since
    discord = new Discord({ applicationId, paths: DISCORD_IPC_PATH ? [DISCORD_IPC_PATH] : undefined })
  },
  onStatus(status) {
    clearTimeout(timer)
    show(status)
    timer = status === 'working' ? setInterval(show, MINUTE / 2, 'working') : setTimeout(show, 10 * MINUTE, 'idle')
  },
})

createInterface({ input: process.stdin })
  .on('line', line => ['working', 'waiting'].includes(line) && group.show(line))
  .on('close', () => {
    clearTimeout(timer)
    group.close()
    discord?.close()
  })
