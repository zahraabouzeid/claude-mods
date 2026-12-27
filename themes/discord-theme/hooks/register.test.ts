import { expect, test } from 'claude-code/testing'

import { checkColors } from './make-colors.js'
import { LOOK, problems } from './register'

test('every color has a valid name', async () => {
  expect(checkColors(LOOK.colors).filter(line => !problems.includes(line))).toEqual([])
})

test('the desktop app paints the theme', async () => {
  expect(problems.filter(line => line.startsWith("Desktop won't paint"))).toEqual([])
})

test('the theme covers light and dark mode', async () => {
  expect(Object.keys(LOOK.colors?.inputs ?? {}).sort()).toEqual(['dark', 'light'])
})
