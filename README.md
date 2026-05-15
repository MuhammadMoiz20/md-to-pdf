# Markdown → PDF

A simple, self-hosted web tool that turns raw Markdown into a clean, beautifully formatted PDF. Comes with a split-pane HTML frontend (editor + live preview) and a tiny HTTP API for programmatic use.

## Features

- Split editor with live HTML preview
- One-click PDF download with print-tuned styles
- Syntax-highlighted code blocks (highlight.js)
- GFM-style tables, blockquotes, lists
- Local draft autosave
- `Cmd/Ctrl + Enter` keyboard shortcut to export

## Quick start

```bash
npm install
npm start
```

Then open <http://localhost:3000>.

> The first install downloads a bundled Chromium for Puppeteer (~170 MB). This only happens once.

## HTTP API

### `POST /api/render`

Renders Markdown to a PDF binary.

**JSON body:**
```json
{ "markdown": "# Hello", "title": "My Doc" }
```

**Or raw markdown:**
```bash
curl -X POST http://localhost:3000/api/render \
  -H "Content-Type: text/markdown" \
  --data-binary @notes.md \
  -o notes.pdf
```

Response: `application/pdf`.

### `POST /api/preview`

Returns rendered HTML (used by the frontend for live preview).

### `GET /healthz`

Health check.

## Configuration

| Env var | Default | Description |
|---------|---------|-------------|
| `PORT`  | `3000`  | HTTP port   |

## Project layout

```
server.js        Express server + PDF endpoint
render.js        Markdown → styled HTML pipeline
public/          Static frontend (HTML / CSS / JS)
```

## License

MIT
