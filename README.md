# Polli Pocket Museum

[![Made with pollinations.ai](https://raw.githubusercontent.com/pollinations/pollinations/main/packages/ui/src/brand/badge-made-with.svg)](https://pollinations.ai/?ref=badge)

An [Agent Skills](https://agentskills.io) skill that turns any subject into an interactive, offline mini-museum using Pollinations text and image models.

Built for [Pollinations Quest #20020](https://github.com/pollinations/pollinations/issues/20020).

![Museum of Impossible Weather](screenshot.png)

## What it makes

- Three to six original exhibit images generated with Pollinations.
- Short curator labels and useful image descriptions.
- A responsive, keyboard-friendly gallery in one generated `index.html`.
- A portable folder that stays usable offline after generation.

The included example, **The Museum of Impossible Weather**, is in `examples/impossible-weather/`.

## Install as a skill

Copy or link this repository into the skills directory used by Codex, Claude Code, Cursor, or another Agent Skills-compatible client. The entrypoint is [`SKILL.md`](SKILL.md).

The skill requires Node.js 20+ and the Pollinations CLI:

```bash
npm install -g @pollinations/cli
polli auth login
```

The agent handles generation and runs the zero-dependency builder:

```bash
node scripts/build-museum.mjs path/to/museum.json path/to/index.html
```

## Verify

```bash
npm test
npm run build:example
```

## Privacy

Only the prompts used to curate labels and create exhibit images are sent to Pollinations. The generated museum contains local assets and does not make network requests when opened.

## License

MIT
