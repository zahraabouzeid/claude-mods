import type { On } from 'claude-code'
import { expect, test } from 'claude-code/testing'

const turn = { text: 'hi', turnId: '1' }
const complete = { turnId: '1', answer: 'hello', reason: 'answer', durationMs: 1, isAborted: false } as const

function record(on: On) {
  const calls = { opened: [] as string[][], sent: [] as string[], fails: false }
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  on('process.open', (_, e) => {
    calls.opened.push([...e.argv])
    calls.fails = false
    return { value: { pid: 1 } }
  })
  on('process.send', (_, e) => {
    if (calls.fails) return { deny: 'exited' }
    calls.sent.push(e.text)
    return { value: undefined }
  })
  return calls
}

test('one helper hears when a turn starts and ends', async ($, on) => {
  const calls = record(on)
  await $.turn.start(turn)
  await $.turn.complete(complete)
  await $.turn.start(turn)

  expect(calls.opened.length).toBe(1)
  expect(calls.opened[0]?.[1]?.endsWith('/presence/main.js')).toBe(true)
  expect(calls.sent).toEqual(['working\n', 'waiting\n', 'working\n'])
})

test('a subagent does not change the status', async ($, on) => {
  const calls = record(on)
  await $.turn.start({ ...turn, agentId: 'a' })
  await $.turn.complete({ ...complete, agentId: 'a' })

  expect(calls.opened).toEqual([])
})

test('a helper that left is started again on the next turn', async ($, on) => {
  const calls = record(on)
  await $.turn.start(turn)
  calls.fails = true
  await $.turn.start(turn)

  expect(calls.opened.length).toBe(2)
  expect(calls.sent).toEqual(['working\n', 'working\n'])
})
