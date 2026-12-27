import type { Child, EngineInterface, Register } from 'claude-code'

const APPLICATION_ID = '1586831385950167152'

let helper: Child | undefined

async function open($: EngineInterface) {
  const argv = ['node', `${$.plugin.root}/presence/main.js`, APPLICATION_ID]
  const { token } = await $.process.open({ argv })
  helper = token
  return token
}

async function showWorking($: EngineInterface) {
  const text = 'working\n'
  try {
    await $.process.send({ token: helper ?? (await open($)), text })
  } catch {
    await $.process.send({ token: await open($), text })
  }
}

async function showWaiting($: EngineInterface) {
  if (helper) await $.process.send({ token: helper, text: 'waiting\n' })
}

export const register: Register = on => {
  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) await showWorking($).catch(() => {})
    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined) await showWaiting($).catch(() => {})
    return next(e)
  })
}
