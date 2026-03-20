# MagnetDep — Claude Code Guide

## Project Overview

A minimal Node.js + TypeScript browser video streamer that accepts **user-supplied magnet links** and streams the first playable video file directly to an HTML5 `<video>` player via HTTP range requests.

**Intended use:** Stream video content the user already has rights to access.

## Stack

| Layer    | Technology                             |
|----------|----------------------------------------|
| Runtime  | Node.js (≥18)                          |
| Language | TypeScript                             |
| Server   | Express                                |
| P2P      | WebTorrent                             |
| Helpers  | mime-types, range-parser               |
| Frontend | Plain HTML5 (no framework)             |

## Project Structure

```
MagnetDep/
├── CLAUDE.md
├── package.json
├── tsconfig.json
├── src/
│   └── server.ts       # Express + WebTorrent backend
└── public/
    └── index.html      # Minimal frontend — magnet input + video player
```

## Setup & Run

```bash
npm install
npm run dev        # ts-node-dev hot reload
# or
npm run build && npm start
```

Server listens on **http://localhost:3000** by default (`PORT` env var overrides).

## API

| Method | Path               | Description                                          |
|--------|--------------------|------------------------------------------------------|
| POST   | `/stream`          | Body: `{ magnet: string }` — adds torrent, responds with `{ fileUrl }` |
| GET    | `/stream/:infoHash`| Streams video; supports HTTP `Range` header          |
| DELETE | `/stream/:infoHash`| Removes torrent from client                          |

## Key Constraints (do not remove)

- No torrent search, index scraping, or piracy-discovery features.
- No DRM bypass, credential bypass, or anonymization/evasion layers.
- No rehosting, sharing, or cataloging of third-party content.
- Only stream what the user explicitly pastes as a magnet URI.

## Development Notes

- All source lives in `src/`; compiled output goes to `dist/`.
- The WebTorrent client is a singleton — one client per server process.
- Range-request logic follows RFC 7233; `Content-Range` and `206 Partial Content` are returned for range requests.
- `mime-types` is used to detect video MIME type from the file extension.
