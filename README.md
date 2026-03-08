# `@mammals-at-work/voice-4-llms`

Small npm CLI that pulls and runs the Docker image `mammals-at-work/voice-4-llms`.

## Usage

```bash
npx @mammals-at-work/voice-4-llms run --text "a text" --cache
```

The package will:

1. Run `docker pull mammals-at-work/voice-4-llms`
2. Run `docker run --rm mammals-at-work/voice-4-llms ...args`

Everything after `run` is forwarded to the container. If you prefer, you can also use `--` explicitly:

```bash
npx @mammals-at-work/voice-4-llms run -- --text "a text" --cache
```

## Requirements

- Node.js 18+
- Docker available in `PATH`

## Local development

```bash
npm test
node ./bin/voice-4-llms.js help
```