# ws-rugibot

A small WhatsApp bot built with `whatsapp-web.js` and Node.js. It includes a tiny command system, a reminder feature with persistence, and sensible defaults for local and server use.

## Features
- Commands: `!ping`/`!p`, `!echo <text>`, `!remindme HH:MM <text>` (alias `!rm`), `!cancel <id>`, `!reminders`.
- Reminders stored in `data/bot.db` using `sql.js` (no native builds), restored on restart, and reply to the original command message.
- Logs each command to the terminal and ignores stale messages after reboot to avoid duplicate scheduling.

## Requirements
- Node.js 18+ (Node 22 LTS recommended)
- pnpm 10+
- A Chrome/Chromium installed on the server or allow Puppeteer to download one.

## Setup
```bash
pnpm install
# If puppeteer should use system Chrome:
# export PUPPETEER_EXECUTABLE_PATH=/usr/bin/google-chrome-stable
pnpm start
```
Scan the QR shown in the terminal the first time. Session data is stored under `.wwebjs_auth/` (ignored by git).

## Security & Git Hygiene
- The repo ignores: `node_modules/`, `.env`, `.wwebjs_auth/`, `.wwebjs_cache/`, `data/`.
- Before pushing, verify nothing sensitive is tracked:
  - `git status --porcelain=v1 -uall --ignored | sed -n '1,80p'`
- Do not commit session files, QR codes, or database files.

## Running on a server
- Install Chrome/Chromium or set `PUPPETEER_EXECUTABLE_PATH`.
- Keep the process alive with a supervisor (e.g., `pm2 start pnpm -- start`). Ensure the `data/` directory persists across restarts.

## License
Your choice; add a LICENSE file if you want to open-source it.

