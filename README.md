# Claude Mods

Mods for Claude Code. There is one so far, a GitHub theme for the desktop app.

## GitHub Theme

Uses GitHub's colors for the background, text, code and diffs in Claude Code
sessions. It has a light and a dark version and follows the mode set in the app.
Tested in the Claude desktop app on Windows 11.

![GitHub theme in dark mode](docs/github-theme-dark.png)

![GitHub theme in light mode](docs/github-theme-light.png)

## Install

In the desktop app, click **+** next to the prompt box, then **Plugins** and
**Add marketplace**. Enter `zahraabouzeid/claude-mods` and add
`github-theme`.

From a shell:

```sh
claude plugin install github-theme --marketplace zahraabouzeid/claude-mods
```

The theme shows in sessions started after the install. To turn it off or on again:

```sh
claude plugin disable github-theme
claude plugin enable github-theme
```

## Development

The colors are in `themes/github-theme/hooks/register.ts`. `make-colors.js` and
`make-colors.d.ts` come from Claude Code and stay unchanged.

```sh
claude plugin validate themes/github-theme
claude plugin test themes/github-theme
```

## License

[MIT](LICENSE)

Not affiliated with GitHub or Anthropic.
