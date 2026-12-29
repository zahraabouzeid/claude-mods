# Claude Mods

Mods for Claude Code: a GitHub theme and a Discord theme for the desktop app, and
Discord Presence, which shows on your Discord profile that you are working with
Claude Code.

## GitHub Theme

Uses GitHub's colors for the background, text, code and diffs in Claude Code
sessions. It has a light and a dark version and follows the mode set in the app.
Tested in the Claude desktop app on Windows 11.

![GitHub theme in dark mode](docs/github-theme-dark.png)

![GitHub theme in light mode](docs/github-theme-light.png)

## Discord Theme

Uses the colors of Discord's dark and light themes. Your own messages appear in
blurple boxes.

## Discord Presence

Shows an activity called Opus 5.6 on your Discord profile, with lines such as
"Flibbertigibbeting with Claude…" while Claude works and "Touching grass…"
while it waits for you. It starts with the first message in a session and stays
until the session ends. Several sessions share one activity, which shows Claude
working as long as one of them is. Project names, chat titles and file names are
never sent to Discord.

![Discord activity that reads "Opus 5.6, Gitifying with Claude…"](docs/discord-presence.png)

It needs [Node.js](https://nodejs.org) and the Discord desktop app on the same
computer. In Discord, activity sharing has to be turned on. Tested on Windows 11.

## Install

In the desktop app, click **+** next to the prompt box, then **Plugins** and
**Add marketplace**. Enter `zahraabouzeid/claude-mods` and add
`github-theme`, `discord-theme` or `discord-presence`.

From a shell:

```sh
claude plugin install github-theme --marketplace zahraabouzeid/claude-mods
claude plugin install discord-theme --marketplace zahraabouzeid/claude-mods
claude plugin install discord-presence --marketplace zahraabouzeid/claude-mods
```

A mod runs in sessions started after the install. Only one theme can be active,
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
claude plugin validate mods/discord-presence
claude plugin test mods/discord-presence
npm test --prefix mods/discord-presence/presence
```

The lines Discord Presence shows are in `presence/phrases.js`. The activity's name
and icon belong to the Discord application whose ID is in its `hooks/register.ts`.

## License

[MIT](LICENSE), except for the icon of Discord Presence. It shows Clawd, the Claude Code
mascot, which belongs to Anthropic.

Not affiliated with GitHub, Discord or Anthropic.
