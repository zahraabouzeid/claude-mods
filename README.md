# Claude Mods

Mods for Claude Code. There are two so far, a GitHub theme and a Discord
theme for the desktop app.

## GitHub Theme

Uses GitHub's colors for the background, text, code and diffs in Claude Code
sessions. It has a light and a dark version and follows the mode set in the app.
Tested in the Claude desktop app on Windows 11.

![GitHub theme in dark mode](docs/github-theme-dark.png)

![GitHub theme in light mode](docs/github-theme-light.png)

## Discord Theme

Uses the colors of Discord's dark and light themes. Your own messages appear in
blurple boxes.

## Install

In the desktop app, click **+** next to the prompt box, then **Plugins** and
**Add marketplace**. Enter `zahraabouzeid/claude-mods` and add
`github-theme` or `discord-theme`.

From a shell:

```sh
claude plugin install github-theme --marketplace zahraabouzeid/claude-mods
claude plugin install discord-theme --marketplace zahraabouzeid/claude-mods
```

A theme shows in sessions started after the install. Only one theme can be active,
so turn one off before you use the other:

```sh
claude plugin disable github-theme
claude plugin enable discord-theme
```

## Development

The colors of each theme are in its `hooks/register.ts`. `make-colors.js` and
`make-colors.d.ts` come from Claude Code and stay unchanged.

```sh
claude plugin validate themes/github-theme
claude plugin test themes/github-theme
claude plugin validate themes/discord-theme
claude plugin test themes/discord-theme
```

## License

[MIT](LICENSE)

Not affiliated with GitHub or Anthropic.
