import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

export const { theme, problems } = makeColors({
  id: 'github',
  label: 'GitHub',
  light: {
    roles: { accent: '#0969da', danger: '#cf222e', success: '#1a7f37', warning: '#9a6700', pro: '#8250df' },
    gray: {
      anchors: {
        'surface-0': '#f6f8fa',
        'surface-1': '#ffffff',
        'surface-2': '#ffffff',
        'text-primary': '#1f2328',
        'text-secondary': '#424a53',
        'text-muted': '#59636e',
      },
    },
    git: {
      added: '#1a7f37',
      removed: '#cf222e',
      modified: '#9a6700',
      merged: '#8250df',
      closed: '#cf222e',
      conflicting: '#bc4c00',
      draft: '#59636e',
    },
  },
  dark: {
    roles: { accent: '#4493f8', danger: '#f85149', success: '#3fb950', warning: '#d29922', pro: '#ab7df8' },
    gray: {
      anchors: {
        'surface-0': '#010409',
        'surface-1': '#0d1117',
        'surface-2': '#151b23',
        'surface-3': '#212830',
        'text-primary': '#f0f6fc',
        'text-secondary': '#c9d1d9',
        'text-muted': '#9198a1',
      },
    },
    git: {
      added: '#56d364',
      removed: '#ff7b72',
      modified: '#e3b341',
      merged: '#d2a8ff',
      closed: '#ff7b72',
      conflicting: '#ffa657',
      draft: '#b1bac4',
    },
  },
  codeTheme: { light: 'github-light', dark: 'github-dark' },
})

export const LOOK: ThemeSetArgs = {
  colors: theme,
  style: {
    UserMessage: { backgroundColor: 'surface-2', borderColor: 'border', borderWidth: 1, radius: 6 },
  },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.theme.set(LOOK)
    return next(e)
  })
}
