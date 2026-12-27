import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

export const { theme, problems } = makeColors({
  id: 'discord',
  label: 'Discord',
  light: {
    roles: { accent: '#5865f2', danger: '#da373c', success: '#248046', warning: '#b5760b', pro: '#c2378a' },
    gray: {
      anchors: {
        'surface-0': '#f3f3f4',
        'surface-1': '#fbfbfb',
        'surface-2': '#ffffff',
        'text-primary': '#28282d',
        'text-secondary': '#595a63',
        'text-muted': '#6c6d76',
      },
    },
    git: {
      added: '#01713a',
      removed: '#b92733',
      modified: '#945300',
      merged: '#525fe0',
      closed: '#b92733',
      conflicting: '#b8510d',
      draft: '#6c6d76',
    },
  },
  dark: {
    roles: { accent: '#5865f2', danger: '#f23f43', success: '#23a559', warning: '#f0b232', pro: '#eb459e' },
    gray: {
      anchors: {
        'surface-0': '#121214',
        'surface-1': '#1a1a1e',
        'surface-2': '#222327',
        'surface-3': '#2c2d32',
        'text-primary': '#efeff1',
        'text-secondary': '#abacb2',
        'text-muted': '#96979e',
      },
    },
    git: {
      added: '#7ecb94',
      removed: '#ffa09b',
      modified: '#fcb529',
      merged: '#94a8ff',
      closed: '#ffa09b',
      conflicting: '#ffa35c',
      draft: '#abacb2',
    },
  },
})

export const LOOK: ThemeSetArgs = {
  colors: theme,
  style: {
    UserMessage: { backgroundColor: '#5865f2', color: '#ffffff', radius: 8 },
  },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.theme.set(LOOK)
    return next(e)
  })
}
